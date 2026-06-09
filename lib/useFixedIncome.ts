import { useState, useEffect, useCallback } from 'react'
import { LancamentoRendaFixa } from '../types/fixedIncome'

const STORAGE_KEY = 'renda-fixa-lancamentos'

export function useFixedIncome() {
  const [lancamentos, setLancamentos] = useState<LancamentoRendaFixa[]>([])
  const [carregando, setCarregando] = useState(true)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) setLancamentos(JSON.parse(raw))
    } catch {
      // ignore parse errors
    }
    setCarregando(false)
  }, [])

  const salvar = useCallback((lista: LancamentoRendaFixa[]) => {
    setLancamentos(lista)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lista))
  }, [])

  const adicionar = useCallback(
    (lancamento: Omit<LancamentoRendaFixa, 'id' | 'criadoEm'>) => {
      const novo: LancamentoRendaFixa = {
        ...lancamento,
        id: crypto.randomUUID(),
        criadoEm: new Date().toISOString(),
      }
      salvar([...lancamentos, novo])
      return novo
    },
    [lancamentos, salvar]
  )

  const adicionarVarios = useCallback(
    (novos: Omit<LancamentoRendaFixa, 'id' | 'criadoEm'>[]) => {
      const criados = novos.map((l) => ({
        ...l,
        id: crypto.randomUUID(),
        criadoEm: new Date().toISOString(),
      }))
      salvar([...lancamentos, ...criados])
      return criados
    },
    [lancamentos, salvar]
  )

  const atualizar = useCallback(
    (id: string, dados: Partial<Omit<LancamentoRendaFixa, 'id' | 'criadoEm'>>) => {
      salvar(lancamentos.map((l) => (l.id === id ? { ...l, ...dados } : l)))
    },
    [lancamentos, salvar]
  )

  const remover = useCallback(
    (id: string) => {
      salvar(lancamentos.filter((l) => l.id !== id))
    },
    [lancamentos, salvar]
  )

  const totalAplicado = lancamentos
    .filter((l) => l.status === 'Ativo')
    .reduce((acc, l) => acc + l.valorAplicado, 0)

  const totalGeral = lancamentos.reduce((acc, l) => acc + l.valorAplicado, 0)

  return { lancamentos, carregando, adicionar, adicionarVarios, atualizar, remover, totalAplicado, totalGeral }
}
