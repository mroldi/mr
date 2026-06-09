import { LancamentoRendaFixa, TipoRendaFixa, Indexador, StatusLancamento } from '../types/fixedIncome'

function parseMoeda(valor: string): number {
  if (!valor) return 0
  // Remove R$, pontos de milhar, troca vírgula por ponto
  return parseFloat(valor.replace(/R\$\s?/g, '').replace(/\./g, '').replace(',', '.')) || 0
}

function parseData(valor: string): string {
  if (!valor) return ''
  // dd/mm/yyyy → yyyy-mm-dd
  const partes = valor.trim().split('/')
  if (partes.length === 3) {
    const [d, m, a] = partes
    return `${a.length === 2 ? '20' + a : a}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`
  }
  // Se já estiver em yyyy-mm-dd ou ISO, retorna como está
  return valor.trim()
}

function detectarTipo(nome: string): TipoRendaFixa {
  const n = nome.toUpperCase()
  if (n.includes('TESOURO SELIC') || n.includes('LFT')) return 'Tesouro Selic'
  if (n.includes('TESOURO IPCA') || n.includes('NTN-B')) return 'Tesouro IPCA+'
  if (n.includes('TESOURO PREFIXADO') || n.includes('LTN') || n.includes('NTN-F')) return 'Tesouro Prefixado'
  if (n.includes('LCI')) return 'LCI'
  if (n.includes('LCA')) return 'LCA'
  if (n.includes('CRI')) return 'CRI'
  if (n.includes('CRA')) return 'CRA'
  if (n.includes('DEBENTURE') || n.includes('DEBÊNTURE')) return 'Debênture'
  if (n.includes('RDB')) return 'RDB'
  if (n.includes('CDB')) return 'CDB'
  return 'CDB'
}

function detectarIndexador(texto: string): { indexador: Indexador; percentual?: number; adicional?: number } {
  const t = texto.toUpperCase()

  const matchCDI = t.match(/(\d+[,.]?\d*)\s*%?\s*DO\s*CDI|CDI\s*[+\-]?\s*(\d+[,.]?\d*)%?|(\d+[,.]?\d*)\s*%?\s*CDI/)
  if (matchCDI) {
    const pct = parseFloat((matchCDI[1] || matchCDI[3] || '100').replace(',', '.'))
    return { indexador: 'CDI', percentual: pct || 100 }
  }

  const matchIPCA = t.match(/IPCA\s*[+]\s*(\d+[,.]?\d*)/)
  if (matchIPCA) {
    return { indexador: 'IPCA', adicional: parseFloat(matchIPCA[1].replace(',', '.')) }
  }
  if (t.includes('IPCA')) return { indexador: 'IPCA' }

  if (t.includes('SELIC')) return { indexador: 'SELIC' }
  if (t.includes('IGPM') || t.includes('IGP-M')) return { indexador: 'IGPM' }

  const matchPre = t.match(/(\d+[,.]?\d*)\s*%\s*A\.A|PREFIXADO/)
  if (matchPre) {
    return { indexador: 'Prefixado', adicional: parseFloat((matchPre[1] || '0').replace(',', '.')) }
  }

  return { indexador: 'CDI', percentual: 100 }
}

// Normaliza cabeçalhos para chaves simples
function normalizarHeader(h: string): string {
  return h
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_|_$/g, '')
}

export function parseTradeMapCSV(
  conteudo: string
): { lancamentos: Omit<LancamentoRendaFixa, 'id' | 'criadoEm'>[]; erros: string[] } {
  const erros: string[] = []
  const lancamentos: Omit<LancamentoRendaFixa, 'id' | 'criadoEm'>[] = []

  // Detecta separador (vírgula ou ponto e vírgula)
  const primeiralinha = conteudo.split('\n')[0]
  const separador = primeiralinha.includes(';') ? ';' : ','

  const linhas = conteudo
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)

  if (linhas.length < 2) {
    erros.push('Arquivo vazio ou sem dados.')
    return { lancamentos, erros }
  }

  const cabecalhos = linhas[0].split(separador).map(normalizarHeader)

  const idx = (nomes: string[]): number => {
    for (const n of nomes) {
      const i = cabecalhos.findIndex((c) => c.includes(n))
      if (i >= 0) return i
    }
    return -1
  }

  // Mapeamento flexível de colunas
  const colProduto = idx(['produto', 'titulo', 'ativo', 'nome', 'descricao'])
  const colTipo = idx(['tipo'])
  const colEmissor = idx(['emissor', 'banco', 'instituicao', 'emitente'])
  const colCorretora = idx(['corretora', 'custodiante', 'instituicao_financeira'])
  const colDataAplicacao = idx(['data_aplicacao', 'data_compra', 'data_operacao', 'data_aquisicao'])
  const colDataVencimento = idx(['data_vencimento', 'vencimento'])
  const colValorAplicado = idx(['valor_aplicado', 'valor_investido', 'valor_bruto', 'preco_pago', 'valor'])
  const colRentabilidade = idx(['rentabilidade', 'indexador', 'taxa', 'rendimento'])
  const colStatus = idx(['status', 'situacao'])

  for (let i = 1; i < linhas.length; i++) {
    const cols = linhas[i].split(separador)
    if (cols.every((c) => !c.trim())) continue

    try {
      const get = (i: number) => (i >= 0 ? (cols[i] || '').trim().replace(/^"|"$/g, '') : '')

      const nomeProduto = get(colProduto)
      const tipoCol = get(colTipo)
      const rentabilidadeTexto = get(colRentabilidade)

      const tipo: TipoRendaFixa = tipoCol ? detectarTipo(tipoCol) : detectarTipo(nomeProduto)
      const { indexador, percentual, adicional } = detectarIndexador(rentabilidadeTexto || nomeProduto)

      const statusRaw = get(colStatus).toUpperCase()
      let status: StatusLancamento = 'Ativo'
      if (statusRaw.includes('VENCID')) status = 'Vencido'
      else if (statusRaw.includes('RESGAT')) status = 'Resgatado'

      const lancamento: Omit<LancamentoRendaFixa, 'id' | 'criadoEm'> = {
        tipo,
        emissor: get(colEmissor) || nomeProduto || 'Desconhecido',
        corretora: get(colCorretora) || 'Outra',
        dataAplicacao: parseData(get(colDataAplicacao)),
        dataVencimento: parseData(get(colDataVencimento)),
        valorAplicado: parseMoeda(get(colValorAplicado)),
        indexador,
        percentualIndexador: percentual,
        taxaAdicional: adicional,
        status,
        observacoes: nomeProduto,
      }

      if (!lancamento.valorAplicado) {
        erros.push(`Linha ${i + 1}: valor aplicado não encontrado ou zero.`)
        continue
      }

      lancamentos.push(lancamento)
    } catch (e) {
      erros.push(`Linha ${i + 1}: erro ao processar — ${e}`)
    }
  }

  return { lancamentos, erros }
}
