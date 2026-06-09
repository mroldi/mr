import { useState, useRef } from 'react'
import { LancamentoRendaFixa } from '../types/fixedIncome'
import { parseTradeMapCSV } from '../lib/tradeMapParser'
import styles from '../styles/RendaFixa.module.css'

interface Props {
  onImportar: (lancamentos: Omit<LancamentoRendaFixa, 'id' | 'criadoEm'>[]) => void
  onCancelar: () => void
}

export default function ImportTradeMap({ onImportar, onCancelar }: Props) {
  const [preview, setPreview] = useState<Omit<LancamentoRendaFixa, 'id' | 'criadoEm'>[]>([])
  const [erros, setErros] = useState<string[]>([])
  const [nomeArquivo, setNomeArquivo] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  function handleArquivo(e: React.ChangeEvent<HTMLInputElement>) {
    const arquivo = e.target.files?.[0]
    if (!arquivo) return
    setNomeArquivo(arquivo.name)

    const reader = new FileReader()
    reader.onload = (ev) => {
      const conteudo = ev.target?.result as string
      const resultado = parseTradeMapCSV(conteudo)
      setPreview(resultado.lancamentos)
      setErros(resultado.erros)
    }
    reader.readAsText(arquivo, 'UTF-8')
  }

  const formatarMoeda = (v: number) =>
    v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

  const formatarData = (d: string) => {
    if (!d) return '—'
    const [a, m, dia] = d.split('-')
    return `${dia}/${m}/${a}`
  }

  return (
    <div className={styles.importContainer}>
      <h3>Importar do Trade Map</h3>
      <p className={styles.importInstrucoes}>
        Exporte sua carteira de renda fixa do Trade Map em formato CSV e selecione o arquivo abaixo.
        <br />
        <span className={styles.dica}>
          No Trade Map: Carteira → Renda Fixa → Exportar → CSV
        </span>
      </p>

      <div
        className={styles.dropZone}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault()
          const arquivo = e.dataTransfer.files?.[0]
          if (arquivo && inputRef.current) {
            const dt = new DataTransfer()
            dt.items.add(arquivo)
            inputRef.current.files = dt.files
            handleArquivo({ target: inputRef.current } as any)
          }
        }}
      >
        <span className={styles.dropIcon}>📂</span>
        <span>{nomeArquivo || 'Clique ou arraste o arquivo CSV aqui'}</span>
        <input
          ref={inputRef}
          type="file"
          accept=".csv,.txt"
          onChange={handleArquivo}
          style={{ display: 'none' }}
        />
      </div>

      {erros.length > 0 && (
        <div className={styles.avisos}>
          <strong>Avisos:</strong>
          <ul>
            {erros.map((e, i) => <li key={i}>{e}</li>)}
          </ul>
        </div>
      )}

      {preview.length > 0 && (
        <>
          <p className={styles.previewInfo}>
            {preview.length} lançamento(s) encontrado(s) para importar:
          </p>
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Tipo</th>
                  <th>Emissor</th>
                  <th>Vencimento</th>
                  <th>Valor Aplicado</th>
                  <th>Indexador</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {preview.map((l, i) => (
                  <tr key={i}>
                    <td>{l.tipo}</td>
                    <td>{l.emissor}</td>
                    <td>{formatarData(l.dataVencimento)}</td>
                    <td>{formatarMoeda(l.valorAplicado)}</td>
                    <td>
                      {l.indexador}
                      {l.percentualIndexador ? ` ${l.percentualIndexador}%` : ''}
                      {l.taxaAdicional ? ` + ${l.taxaAdicional}%` : ''}
                    </td>
                    <td>
                      <span className={`${styles.badge} ${styles['badge' + l.status]}`}>
                        {l.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className={styles.formActions}>
            <button className={styles.btnSecundario} onClick={onCancelar}>
              Cancelar
            </button>
            <button className={styles.btnPrimario} onClick={() => onImportar(preview)}>
              Importar {preview.length} lançamento(s)
            </button>
          </div>
        </>
      )}

      {preview.length === 0 && nomeArquivo && erros.length === 0 && (
        <p className={styles.erro}>Nenhum lançamento válido encontrado no arquivo.</p>
      )}

      {!nomeArquivo && (
        <div className={styles.formActions}>
          <button className={styles.btnSecundario} onClick={onCancelar}>
            Cancelar
          </button>
        </div>
      )}
    </div>
  )
}
