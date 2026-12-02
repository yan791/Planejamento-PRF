// Estado do app guardado no localStorage do navegador, numa chave só.
// Tudo o que muda passa por atualizar(): grava, avisa a tela e as outras abas abertas.
import { useSyncExternalStore } from 'react'
import { chaveDia } from './datas.js'

export const CHAVE = 'planejamento-prf:v1'
export const MIN_SESSAO_MS = 60 * 1000 // sessões com menos de 1 min não entram no banco de horas

function vazio() {
  return {
    versao: 1,
    config: { metaMin: 240, ultimaDisc: '' },
    // sessão em andamento: { inicio, disc, segmentos: [{ ini, fim|null }] }
    ativa: null,
    // sessões finalizadas: { id, dia, inicio, fim, liquidoMs, pausaMs, disc, origem }
    sessoes: [],
    // aulas e revisões (aba Revisões)
    aulas: [],
    // assuntos marcados (aba Assuntos): { [id]: 'AAAA-MM-DD' }
    assuntos: {},
  }
}

const ehObj = (o) => o && typeof o === 'object' && !Array.isArray(o)
const ehNum = (n) => typeof n === 'number' && Number.isFinite(n)

export function normalizar(bruto) {
  const base = vazio()
  if (!ehObj(bruto)) return base
  const cfg = ehObj(bruto.config) ? bruto.config : {}
  base.config.metaMin = ehNum(cfg.metaMin) && cfg.metaMin > 0 ? cfg.metaMin : 240
  base.config.ultimaDisc = typeof cfg.ultimaDisc === 'string' ? cfg.ultimaDisc : ''
  if (ehObj(bruto.ativa) && ehNum(bruto.ativa.inicio) && Array.isArray(bruto.ativa.segmentos) && bruto.ativa.segmentos.length) {
    base.ativa = {
      inicio: bruto.ativa.inicio,
      disc: typeof bruto.ativa.disc === 'string' ? bruto.ativa.disc : '',
      segmentos: bruto.ativa.segmentos
        .filter((s) => ehObj(s) && ehNum(s.ini))
        .map((s) => ({ ini: s.ini, fim: ehNum(s.fim) ? s.fim : null })),
    }
    if (!base.ativa.segmentos.length) base.ativa = null
  }
  if (Array.isArray(bruto.sessoes)) {
    base.sessoes = bruto.sessoes.filter(
      (s) => ehObj(s) && typeof s.id === 'string' && ehNum(s.inicio) && ehNum(s.liquidoMs) && s.liquidoMs > 0,
    ).map((s) => ({
      id: s.id,
      dia: typeof s.dia === 'string' ? s.dia : chaveDia(s.inicio),
      inicio: s.inicio,
      fim: ehNum(s.fim) ? s.fim : s.inicio + s.liquidoMs,
      liquidoMs: s.liquidoMs,
      pausaMs: ehNum(s.pausaMs) ? s.pausaMs : 0,
      disc: typeof s.disc === 'string' ? s.disc : '',
      origem: s.origem === 'manual' ? 'manual' : 'cronometro',
    }))
  }
  if (Array.isArray(bruto.aulas)) base.aulas = bruto.aulas.filter((a) => ehObj(a) && typeof a.id === 'string')
  if (ehObj(bruto.assuntos)) base.assuntos = { ...bruto.assuntos }
  return base
}

function carregar() {
  try {
    const txt = localStorage.getItem(CHAVE)
    return txt ? normalizar(JSON.parse(txt)) : vazio()
  } catch {
    return vazio()
  }
}

let estado = carregar()
let erroGravar = null
const ouvintes = new Set()
const avisar = () => ouvintes.forEach((f) => f())

function gravar() {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(estado))
    erroGravar = null
  } catch (e) {
    erroGravar = e
  }
}

export function atualizar(fn) {
  const novo = fn(estado)
  if (!novo || novo === estado) return
  estado = novo
  gravar()
  avisar()
}

// Outra aba gravou: recarrega para as duas mostrarem o mesmo cronômetro.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === CHAVE) {
      estado = carregar()
      avisar()
    }
  })
}

function assinar(f) {
  ouvintes.add(f)
  return () => ouvintes.delete(f)
}

export function useEstado() {
  return useSyncExternalStore(assinar, () => estado)
}

export function lerEstado() {
  return estado
}

export function falhaAoGravar() {
  return erroGravar
}

export function novoId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
}

// Pede ao navegador para não apagar os dados quando faltar espaço (Chrome aceita sem perguntar).
export function pedirArmazenamentoPersistente() {
  try {
    navigator.storage?.persist?.()
  } catch {
    /* sem suporte: segue com o localStorage comum */
  }
}

/* ---------------- Cronômetro ---------------- */

export function liquidoDe(ativa, agora) {
  if (!ativa) return 0
  return ativa.segmentos.reduce((t, s) => t + ((s.fim ?? agora) - s.ini), 0)
}

export function estaRodando(ativa) {
  return !!ativa && ativa.segmentos[ativa.segmentos.length - 1].fim === null
}

export function iniciar(disc) {
  const agora = Date.now()
  atualizar((e) =>
    e.ativa ? e : { ...e, ativa: { inicio: agora, disc: disc || '', segmentos: [{ ini: agora, fim: null }] } },
  )
}

export function pausar() {
  const agora = Date.now()
  atualizar((e) => {
    if (!estaRodando(e.ativa)) return e
    const segs = e.ativa.segmentos.slice()
    segs[segs.length - 1] = { ...segs[segs.length - 1], fim: agora }
    return { ...e, ativa: { ...e.ativa, segmentos: segs } }
  })
}

export function retomar() {
  const agora = Date.now()
  atualizar((e) => {
    if (!e.ativa || estaRodando(e.ativa)) return e
    return { ...e, ativa: { ...e.ativa, segmentos: [...e.ativa.segmentos, { ini: agora, fim: null }] } }
  })
}

// Encerra a sessão e grava só o tempo líquido. Devolve a sessão gravada, ou null se foi curta demais.
export function finalizar() {
  const agora = Date.now()
  let gravada = null
  atualizar((e) => {
    if (!e.ativa) return e
    const segs = e.ativa.segmentos.map((s) => (s.fim === null ? { ...s, fim: agora } : s))
    const liquidoMs = segs.reduce((t, s) => t + (s.fim - s.ini), 0)
    const fim = segs[segs.length - 1].fim
    if (liquidoMs < MIN_SESSAO_MS) return { ...e, ativa: null }
    gravada = {
      id: novoId(),
      dia: chaveDia(e.ativa.inicio),
      inicio: e.ativa.inicio,
      fim,
      liquidoMs,
      pausaMs: Math.max(0, fim - e.ativa.inicio - liquidoMs),
      disc: e.ativa.disc,
      origem: 'cronometro',
    }
    return { ...e, ativa: null, sessoes: [...e.sessoes, gravada] }
  })
  if (gravada) pedirArmazenamentoPersistente()
  return gravada
}

export function descartar() {
  atualizar((e) => (e.ativa ? { ...e, ativa: null } : e))
}

export function mudarDiscAtiva(disc) {
  atualizar((e) => ({
    ...e,
    config: { ...e.config, ultimaDisc: disc },
    ativa: e.ativa ? { ...e.ativa, disc } : null,
  }))
}

/* ---------------- Banco de horas ---------------- */

export function adicionarSessaoManual({ inicio, liquidoMs, disc }) {
  const s = {
    id: novoId(),
    dia: chaveDia(inicio),
    inicio,
    fim: inicio + liquidoMs,
    liquidoMs,
    pausaMs: 0,
    disc: disc || '',
    origem: 'manual',
  }
  atualizar((e) => ({ ...e, sessoes: [...e.sessoes, s] }))
  pedirArmazenamentoPersistente()
  return s
}

export function excluirSessao(id) {
  atualizar((e) => ({ ...e, sessoes: e.sessoes.filter((s) => s.id !== id) }))
}

export function definirMeta(metaMin) {
  if (!ehNum(metaMin) || metaMin <= 0) return
  atualizar((e) => ({ ...e, config: { ...e.config, metaMin } }))
}

/* ---------------- Revisões e assuntos ---------------- */

export function adicionarAula(aula) {
  atualizar((e) => ({ ...e, aulas: [...e.aulas, { ...aula, id: novoId(), criado: new Date().toISOString() }] }))
}

export function editarAula(id, campos) {
  atualizar((e) => ({ ...e, aulas: e.aulas.map((a) => (a.id === id ? { ...a, ...campos } : a)) }))
}

export function excluirAula(id) {
  atualizar((e) => ({ ...e, aulas: e.aulas.filter((a) => a.id !== id) }))
}

export function marcarAssunto(id, feito) {
  atualizar((e) => {
    const assuntos = { ...e.assuntos }
    if (feito) assuntos[id] = chaveDia(new Date())
    else delete assuntos[id]
    return { ...e, assuntos }
  })
}

/* ---------------- Backup ---------------- */

export function exportarBackup() {
  const blob = new Blob([JSON.stringify({ ...estado, exportadoEm: new Date().toISOString() }, null, 2)], {
    type: 'application/json',
  })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `planejamento-prf-backup-${chaveDia(new Date())}.json`
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

// Lê um backup e devolve o estado normalizado (sem aplicar). Lança erro se não for um backup válido.
export function lerBackup(texto) {
  const bruto = JSON.parse(texto)
  if (!ehObj(bruto) || bruto.versao !== 1 || !Array.isArray(bruto.sessoes)) {
    throw new Error('Este arquivo não é um backup do Planejamento PRF.')
  }
  return normalizar(bruto)
}

export function aplicarBackup(novo) {
  atualizar(() => normalizar(novo))
}
