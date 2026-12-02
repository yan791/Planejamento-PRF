// Contas do banco de horas. A sessão em andamento entra ao vivo no dia em que começou.
import { useEffect, useState } from 'react'
import { chaveDia, hoje, inicioSemana, somarDias } from './datas.js'
import { estaRodando, liquidoDe } from './armazem.js'

// Fase do cronômetro: o relógio bate quando o tempo líquido vira um segundo inteiro.
export function faseDe(ativa) {
  if (!ativa) return 0
  const segs = ativa.segmentos
  const fechados = segs.slice(0, -1).reduce((t, s) => t + (s.fim - s.ini), 0)
  return segs[segs.length - 1].ini - fechados
}

// Relógio da tela: bate a cada segundo líquido enquanto o cronômetro roda.
export function useAgora(rodando, fase = 0) {
  const [agora, setAgora] = useState(() => Date.now())
  useEffect(() => {
    setAgora(Date.now())
    if (!rodando) return undefined
    let id = 0
    const espera = () => 1000 - ((((Date.now() - fase) % 1000) + 1000) % 1000) + 5
    const bater = () => {
      setAgora(Date.now())
      id = setTimeout(bater, espera())
    }
    id = setTimeout(bater, espera())
    const aoVoltar = () => document.visibilityState === 'visible' && setAgora(Date.now())
    document.addEventListener('visibilitychange', aoVoltar)
    return () => {
      clearTimeout(id)
      document.removeEventListener('visibilitychange', aoVoltar)
    }
  }, [rodando, fase])
  return agora
}

// Mapa dia → ms líquidos, somando todas as sessões do dia (e a que está em andamento).
export function totaisPorDia(sessoes, ativa, agora) {
  const mapa = new Map()
  for (const s of sessoes) mapa.set(s.dia, (mapa.get(s.dia) || 0) + s.liquidoMs)
  if (ativa) {
    const dia = chaveDia(ativa.inicio)
    mapa.set(dia, (mapa.get(dia) || 0) + liquidoDe(ativa, agora))
  }
  return mapa
}

export function resumo(estado, agora) {
  const { sessoes, ativa, config } = estado
  const metaMs = config.metaMin * 60000
  const totais = totaisPorDia(sessoes, ativa, agora)
  const hj = hoje()
  const chaveHoje = chaveDia(hj)
  const seg = inicioSemana(hj)

  const semana = Array.from({ length: 7 }, (_, i) => {
    const d = somarDias(seg, i)
    const chave = chaveDia(d)
    return { data: d, chave, ms: totais.get(chave) || 0, futuro: d > hj }
  })
  const decorridos = semana.filter((d) => !d.futuro)
  const totalSemana = semana.reduce((t, d) => t + d.ms, 0)

  const ultimos28 = Array.from({ length: 28 }, (_, i) => {
    const d = somarDias(hj, i - 27)
    const chave = chaveDia(d)
    return { data: d, chave, ms: totais.get(chave) || 0 }
  })

  const semanas = Array.from({ length: 8 }, (_, i) => {
    const ini = somarDias(seg, (i - 7) * 7)
    let ms = 0
    for (let k = 0; k < 7; k++) ms += totais.get(chaveDia(somarDias(ini, k))) || 0
    return { data: ini, chave: chaveDia(ini), ms }
  })

  const porMateria = new Map()
  const chavesSemana = new Set(semana.map((d) => d.chave))
  for (const s of sessoes) if (chavesSemana.has(s.dia)) porMateria.set(s.disc, (porMateria.get(s.disc) || 0) + s.liquidoMs)
  if (ativa && chavesSemana.has(chaveDia(ativa.inicio))) {
    porMateria.set(ativa.disc, (porMateria.get(ativa.disc) || 0) + liquidoDe(ativa, agora))
  }

  const totalGeral = [...totais.values()].reduce((t, v) => t + v, 0)

  return {
    metaMs,
    hojeMs: totais.get(chaveHoje) || 0,
    chaveHoje,
    semana,
    totalSemana,
    metaSemanaMs: metaMs * 7,
    diasDecorridos: decorridos.length,
    mediaSemana: decorridos.length ? totalSemana / decorridos.length : 0,
    diasNaMeta: decorridos.filter((d) => d.ms >= metaMs).length,
    ultimos28,
    semanas,
    porMateria,
    totalGeral,
    rodando: estaRodando(ativa),
  }
}
