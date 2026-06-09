export type TipoRendaFixa =
  | 'Tesouro Selic'
  | 'Tesouro IPCA+'
  | 'Tesouro Prefixado'
  | 'CDB'
  | 'RDB'
  | 'LCI'
  | 'LCA'
  | 'Debênture'
  | 'CRI'
  | 'CRA'

export type Indexador = 'CDI' | 'IPCA' | 'SELIC' | 'Prefixado' | 'IGPM' | 'Outro'

export type StatusLancamento = 'Ativo' | 'Vencido' | 'Resgatado'

export interface LancamentoRendaFixa {
  id: string
  tipo: TipoRendaFixa
  emissor: string
  corretora: string
  dataAplicacao: string
  dataVencimento: string
  valorAplicado: number
  indexador: Indexador
  percentualIndexador?: number  // ex: 110 para 110% do CDI
  taxaAdicional?: number        // ex: 5.5 para IPCA + 5,5%
  status: StatusLancamento
  observacoes?: string
  criadoEm: string
}

export const TIPOS_RENDA_FIXA: TipoRendaFixa[] = [
  'Tesouro Selic',
  'Tesouro IPCA+',
  'Tesouro Prefixado',
  'CDB',
  'RDB',
  'LCI',
  'LCA',
  'Debênture',
  'CRI',
  'CRA',
]

export const INDEXADORES: Indexador[] = ['CDI', 'IPCA', 'SELIC', 'Prefixado', 'IGPM', 'Outro']

export const CORRETORAS = [
  'XP Investimentos',
  'BTG Pactual',
  'Rico',
  'Clear',
  'Nubank',
  'Inter',
  'Itaú',
  'Bradesco',
  'Safra',
  'Órama',
  'Warren',
  'Genial',
  'Outra',
]
