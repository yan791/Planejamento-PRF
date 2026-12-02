// Regras das revisões espaçadas, as mesmas do plano original (ver original/README.md).
import { OFFS } from '../dados/disciplinas.js'
import { diasAte, lerDia, somarDias } from './datas.js'

export function revInfo(aula) {
  const base = lerDia(aula.conclusao)
  const revs = Array.isArray(aula.revs) ? aula.revs : []
  if (!base) return { lista: OFFS.map(() => ({ due: null, feita: false, st: '' })), proxima: null, andamento: true }
  let proxima = null
  const lista = OFFS.map((off, i) => {
    const due = somarDias(base, off)
    const feita = !!revs[i]
    let st = ''
    if (feita) st = 'done'
    else {
      const dd = diasAte(due)
      if (dd < 0) st = 'late'
      else if (dd === 0) st = 'today'
      else if (dd <= 3) st = 'soon'
    }
    if (!feita && !proxima) proxima = { i, due, st }
    return { due, feita, st }
  })
  return { lista, proxima, andamento: false }
}

// Ordem por urgência: atrasadas (mais antiga primeiro), hoje, próximos 3 dias, em dia, em andamento, concluídas.
export function chaveUrgencia(aula) {
  const i = revInfo(aula)
  if (i.andamento) return [4, 0]
  if (!i.proxima) return [5, 0]
  const s = i.proxima.st
  return [s === 'late' ? 0 : s === 'today' ? 1 : s === 'soon' ? 2 : 3, +i.proxima.due]
}

export function pendencias(aulas) {
  const atrasadas = []
  const hojeL = []
  const breve = []
  for (const a of aulas) {
    const i = revInfo(a)
    if (!i.proxima) continue
    const it = { aula: a, prox: i.proxima }
    if (i.proxima.st === 'late') atrasadas.push(it)
    else if (i.proxima.st === 'today') hojeL.push(it)
    else if (i.proxima.st === 'soon') breve.push(it)
  }
  return { atrasadas, hoje: hojeL, breve }
}
