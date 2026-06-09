import { useState, FormEvent } from 'react'
import { LancamentoRendaFixa, TIPOS_RENDA_FIXA, INDEXADORES, CORRETORAS, TipoRendaFixa, Indexador } from '../types/fixedIncome'
import styles from '../styles/RendaFixa.module.css'

type FormData = Omit<LancamentoRendaFixa, 'id' | 'criadoEm'>

interface Props {
  inicial?: Partial<FormData>
  onSalvar: (dados: FormData) => void
  onCancelar: () => void
}

const FORM_VAZIO: FormData = {
  tipo: 'CDB',
  emissor: '',
  corretora: '',
  dataAplicacao: '',
  dataVencimento: '',
  valorAplicado: 0,
  indexador: 'CDI',
  percentualIndexador: 100,
  taxaAdicional: undefined,
  status: 'Ativo',
  observacoes: '',
}

export default function FixedIncomeForm({ inicial, onSalvar, onCancelar }: Props) {
  const [form, setForm] = useState<FormData>({ ...FORM_VAZIO, ...inicial })
  const [erro, setErro] = useState('')

  const set = <K extends keyof FormData>(campo: K, valor: FormData[K]) =>
    setForm((f) => ({ ...f, [campo]: valor }))

  const usaPercentual = form.indexador === 'CDI' || form.indexador === 'SELIC'
  const usaAdicional = form.indexador === 'IPCA' || form.indexador === 'IGPM' || form.indexador === 'Prefixado'

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!form.emissor.trim()) return setErro('Informe o emissor.')
    if (!form.dataAplicacao) return setErro('Informe a data de aplicação.')
    if (!form.dataVencimento) return setErro('Informe a data de vencimento.')
    if (!form.valorAplicado || form.valorAplicado <= 0) return setErro('Informe um valor aplicado válido.')
    if (!form.corretora) return setErro('Informe a corretora.')
    setErro('')
    onSalvar(form)
  }

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <div className={styles.formGrid}>
        <div className={styles.formGroup}>
          <label>Tipo *</label>
          <select value={form.tipo} onChange={(e) => set('tipo', e.target.value as TipoRendaFixa)}>
            {TIPOS_RENDA_FIXA.map((t) => <option key={t}>{t}</option>)}
          </select>
        </div>

        <div className={styles.formGroup}>
          <label>Emissor / Banco *</label>
          <input
            type="text"
            value={form.emissor}
            onChange={(e) => set('emissor', e.target.value)}
            placeholder="Ex: Banco do Brasil, Tesouro Nacional"
          />
        </div>

        <div className={styles.formGroup}>
          <label>Corretora *</label>
          <select value={form.corretora} onChange={(e) => set('corretora', e.target.value)}>
            <option value="">Selecione</option>
            {CORRETORAS.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>

        <div className={styles.formGroup}>
          <label>Indexador *</label>
          <select value={form.indexador} onChange={(e) => set('indexador', e.target.value as Indexador)}>
            {INDEXADORES.map((i) => <option key={i}>{i}</option>)}
          </select>
        </div>

        {usaPercentual && (
          <div className={styles.formGroup}>
            <label>% do {form.indexador}</label>
            <input
              type="number"
              step="0.01"
              value={form.percentualIndexador ?? 100}
              onChange={(e) => set('percentualIndexador', parseFloat(e.target.value))}
              placeholder="Ex: 110"
            />
          </div>
        )}

        {usaAdicional && (
          <div className={styles.formGroup}>
            <label>
              {form.indexador === 'Prefixado' ? 'Taxa % a.a.' : `${form.indexador} + % a.a.`}
            </label>
            <input
              type="number"
              step="0.01"
              value={form.taxaAdicional ?? ''}
              onChange={(e) => set('taxaAdicional', e.target.value ? parseFloat(e.target.value) : undefined)}
              placeholder="Ex: 5.50"
            />
          </div>
        )}

        <div className={styles.formGroup}>
          <label>Data de Aplicação *</label>
          <input
            type="date"
            value={form.dataAplicacao}
            onChange={(e) => set('dataAplicacao', e.target.value)}
          />
        </div>

        <div className={styles.formGroup}>
          <label>Data de Vencimento *</label>
          <input
            type="date"
            value={form.dataVencimento}
            onChange={(e) => set('dataVencimento', e.target.value)}
          />
        </div>

        <div className={styles.formGroup}>
          <label>Valor Aplicado (R$) *</label>
          <input
            type="number"
            step="0.01"
            min="0"
            value={form.valorAplicado || ''}
            onChange={(e) => set('valorAplicado', parseFloat(e.target.value) || 0)}
            placeholder="0,00"
          />
        </div>

        <div className={styles.formGroup}>
          <label>Status</label>
          <select value={form.status} onChange={(e) => set('status', e.target.value as FormData['status'])}>
            <option>Ativo</option>
            <option>Vencido</option>
            <option>Resgatado</option>
          </select>
        </div>

        <div className={`${styles.formGroup} ${styles.fullWidth}`}>
          <label>Observações</label>
          <textarea
            value={form.observacoes || ''}
            onChange={(e) => set('observacoes', e.target.value)}
            rows={2}
            placeholder="Informações adicionais (opcional)"
          />
        </div>
      </div>

      {erro && <p className={styles.erro}>{erro}</p>}

      <div className={styles.formActions}>
        <button type="button" className={styles.btnSecundario} onClick={onCancelar}>
          Cancelar
        </button>
        <button type="submit" className={styles.btnPrimario}>
          Salvar
        </button>
      </div>
    </form>
  )
}
