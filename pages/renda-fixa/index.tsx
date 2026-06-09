import { useState, useMemo } from 'react'
import Head from 'next/head'
import Link from 'next/link'
import { useFixedIncome } from '../../lib/useFixedIncome'
import { LancamentoRendaFixa, TIPOS_RENDA_FIXA } from '../../types/fixedIncome'
import FixedIncomeForm from '../../components/FixedIncomeForm'
import ImportTradeMap from '../../components/ImportTradeMap'
import styles from '../../styles/RendaFixa.module.css'

type Modal = 'none' | 'novo' | 'editar' | 'importar'

const formatMoeda = (v: number) =>
  v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

const formatData = (d: string) => {
  if (!d) return '—'
  const [a, m, dia] = d.split('-')
  return `${dia}/${m}/${a}`
}

const taxaLabel = (l: LancamentoRendaFixa) => {
  if (l.indexador === 'CDI' || l.indexador === 'SELIC') {
    return `${l.percentualIndexador ?? 100}% ${l.indexador}`
  }
  if (l.indexador === 'Prefixado') {
    return `${l.taxaAdicional ?? '—'}% a.a.`
  }
  return `${l.indexador}${l.taxaAdicional ? ` + ${l.taxaAdicional}%` : ''}`
}

export default function RendaFixa() {
  const { lancamentos, carregando, adicionar, adicionarVarios, atualizar, remover, totalAplicado, totalGeral } = useFixedIncome()
  const [modal, setModal] = useState<Modal>('none')
  const [editando, setEditando] = useState<LancamentoRendaFixa | null>(null)
  const [busca, setBusca] = useState('')
  const [filtroTipo, setFiltroTipo] = useState('')
  const [filtroStatus, setFiltroStatus] = useState('')

  const ativos = lancamentos.filter((l) => l.status === 'Ativo').length
  const vencendo = useMemo(() => {
    const hoje = new Date()
    const em30 = new Date(hoje)
    em30.setDate(hoje.getDate() + 30)
    return lancamentos.filter(
      (l) => l.status === 'Ativo' && l.dataVencimento && new Date(l.dataVencimento) <= em30
    ).length
  }, [lancamentos])

  const filtrados = useMemo(() => {
    const q = busca.toLowerCase()
    return lancamentos.filter((l) => {
      if (filtroTipo && l.tipo !== filtroTipo) return false
      if (filtroStatus && l.status !== filtroStatus) return false
      if (q && !l.emissor.toLowerCase().includes(q) && !l.tipo.toLowerCase().includes(q) && !l.corretora.toLowerCase().includes(q)) return false
      return true
    })
  }, [lancamentos, busca, filtroTipo, filtroStatus])

  function handleEditar(l: LancamentoRendaFixa) {
    setEditando(l)
    setModal('editar')
  }

  function handleSalvarNovo(dados: Omit<LancamentoRendaFixa, 'id' | 'criadoEm'>) {
    adicionar(dados)
    setModal('none')
  }

  function handleSalvarEdicao(dados: Omit<LancamentoRendaFixa, 'id' | 'criadoEm'>) {
    if (editando) atualizar(editando.id, dados)
    setModal('none')
    setEditando(null)
  }

  function handleImportar(novos: Omit<LancamentoRendaFixa, 'id' | 'criadoEm'>[]) {
    adicionarVarios(novos)
    setModal('none')
  }

  if (carregando) {
    return <div className={styles.container}><p>Carregando...</p></div>
  }

  return (
    <>
      <Head>
        <title>Renda Fixa — Trade Map</title>
      </Head>

      <div className={styles.container}>
        <div className={styles.header}>
          <h1 className={styles.headerTitle}>Renda Fixa</h1>
          <div className={styles.headerActions}>
            <button className={styles.btnOutline} onClick={() => setModal('importar')}>
              Importar CSV
            </button>
            <button className={styles.btnPrimario} onClick={() => setModal('novo')}>
              + Novo Lançamento
            </button>
          </div>
        </div>

        {/* Cards de resumo */}
        <div className={styles.cards}>
          <div className={styles.card}>
            <div className={styles.cardLabel}>Total Aplicado (Ativos)</div>
            <div className={`${styles.cardValor} ${styles.verde}`}>{formatMoeda(totalAplicado)}</div>
          </div>
          <div className={styles.card}>
            <div className={styles.cardLabel}>Total Geral</div>
            <div className={`${styles.cardValor} ${styles.azul}`}>{formatMoeda(totalGeral)}</div>
          </div>
          <div className={styles.card}>
            <div className={styles.cardLabel}>Lançamentos Ativos</div>
            <div className={styles.cardValor}>{ativos}</div>
          </div>
          <div className={styles.card}>
            <div className={styles.cardLabel}>Vencendo em 30 dias</div>
            <div className={`${styles.cardValor} ${vencendo > 0 ? '' : ''}`}>{vencendo}</div>
          </div>
        </div>

        {/* Filtros */}
        <div className={styles.filtros}>
          <input
            type="text"
            placeholder="Buscar emissor, tipo..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            style={{ minWidth: 200 }}
          />
          <select value={filtroTipo} onChange={(e) => setFiltroTipo(e.target.value)}>
            <option value="">Todos os tipos</option>
            {TIPOS_RENDA_FIXA.map((t) => <option key={t}>{t}</option>)}
          </select>
          <select value={filtroStatus} onChange={(e) => setFiltroStatus(e.target.value)}>
            <option value="">Todos os status</option>
            <option>Ativo</option>
            <option>Vencido</option>
            <option>Resgatado</option>
          </select>
        </div>

        {/* Tabela */}
        {filtrados.length === 0 ? (
          <div className={styles.vazio}>
            <p style={{ fontSize: '2rem' }}>📋</p>
            <p>{lancamentos.length === 0 ? 'Nenhum lançamento ainda.' : 'Nenhum resultado para os filtros.'}</p>
            {lancamentos.length === 0 && (
              <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
                <button className={styles.btnOutline} onClick={() => setModal('importar')}>
                  Importar CSV do Trade Map
                </button>
                <button className={styles.btnPrimario} onClick={() => setModal('novo')}>
                  Lançar manualmente
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Tipo</th>
                  <th>Emissor</th>
                  <th>Corretora</th>
                  <th>Aplicação</th>
                  <th>Vencimento</th>
                  <th>Valor Aplicado</th>
                  <th>Taxa</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filtrados.map((l) => (
                  <tr key={l.id}>
                    <td><span className={styles.tipoTag}>{l.tipo}</span></td>
                    <td style={{ fontWeight: 500 }}>{l.emissor}</td>
                    <td>{l.corretora}</td>
                    <td>{formatData(l.dataAplicacao)}</td>
                    <td>{formatData(l.dataVencimento)}</td>
                    <td style={{ fontWeight: 600 }}>{formatMoeda(l.valorAplicado)}</td>
                    <td>{taxaLabel(l)}</td>
                    <td>
                      <span className={`${styles.badge} ${styles['badge' + l.status]}`}>
                        {l.status}
                      </span>
                    </td>
                    <td>
                      <div className={styles.acoes}>
                        <button
                          className={styles.btnAcao}
                          onClick={() => handleEditar(l)}
                          title="Editar"
                        >
                          ✏️
                        </button>
                        <button
                          className={`${styles.btnAcao} ${styles.remover}`}
                          onClick={() => {
                            if (confirm(`Remover lançamento de ${l.emissor}?`)) remover(l.id)
                          }}
                          title="Remover"
                        >
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Novo */}
      {modal === 'novo' && (
        <div className={styles.formOverlay} onClick={(e) => { if (e.target === e.currentTarget) setModal('none') }}>
          <div className={styles.formCard}>
            <h2>Novo Lançamento</h2>
            <FixedIncomeForm
              onSalvar={handleSalvarNovo}
              onCancelar={() => setModal('none')}
            />
          </div>
        </div>
      )}

      {/* Modal Editar */}
      {modal === 'editar' && editando && (
        <div className={styles.formOverlay} onClick={(e) => { if (e.target === e.currentTarget) { setModal('none'); setEditando(null) } }}>
          <div className={styles.formCard}>
            <h2>Editar Lançamento</h2>
            <FixedIncomeForm
              inicial={editando}
              onSalvar={handleSalvarEdicao}
              onCancelar={() => { setModal('none'); setEditando(null) }}
            />
          </div>
        </div>
      )}

      {/* Modal Importar */}
      {modal === 'importar' && (
        <div className={styles.formOverlay} onClick={(e) => { if (e.target === e.currentTarget) setModal('none') }}>
          <div className={styles.formCard} style={{ maxWidth: 760 }}>
            <ImportTradeMap
              onImportar={handleImportar}
              onCancelar={() => setModal('none')}
            />
          </div>
        </div>
      )}
    </>
  )
}
