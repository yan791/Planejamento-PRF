// Datas no fuso do navegador. Um "dia" é sempre a chave AAAA-MM-DD local.

const pad = (n) => String(n).padStart(2, '0')

export function chaveDia(d) {
  const x = d instanceof Date ? d : new Date(d)
  return `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`
}

export function lerDia(s) {
  const p = String(s || '').split('-')
  if (p.length !== 3) return null
  const d = new Date(+p[0], +p[1] - 1, +p[2])
  return Number.isNaN(+d) ? null : d
}

export function hoje() {
  const t = new Date()
  return new Date(t.getFullYear(), t.getMonth(), t.getDate())
}

export function somarDias(d, n) {
  const x = new Date(d)
  x.setDate(x.getDate() + n)
  return x
}

export function diasAte(d) {
  return Math.round((d - hoje()) / 86400000)
}

// Semana de segunda a domingo, como a grade do plano.
export function inicioSemana(d) {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate())
  const dow = (x.getDay() + 6) % 7 // 0 = segunda
  return somarDias(x, -dow)
}

export function fmtBR(d) {
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${String(d.getFullYear()).slice(2)}`
}

export function fmtDiaMes(d) {
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}`
}

export function fmtHora(ms) {
  const d = new Date(ms)
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`
}

const SEMANA_CURTA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']
export function diaCurto(d) {
  return SEMANA_CURTA[d.getDay()]
}

export function rotuloDia(chave) {
  const d = lerDia(chave)
  if (!d) return chave
  const delta = diasAte(d)
  if (delta === 0) return 'Hoje'
  if (delta === -1) return 'Ontem'
  return `${diaCurto(d)}, ${fmtDiaMes(d)}`
}

export function dataPorExtenso(d) {
  return d.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })
}

// Duração para leitura: "2h 05min", "45min", "0min".
export function fmtDur(ms) {
  const min = Math.floor(Math.max(0, ms) / 60000)
  const h = Math.floor(min / 60)
  const m = min % 60
  if (!h) return `${m}min`
  return `${h}h ${pad(m)}min`
}

// Duração curta para pausas: "40s", "5min", "1h 02min".
export function fmtCurto(ms) {
  return ms < 60000 ? `${Math.floor(Math.max(0, ms) / 1000)}s` : fmtDur(ms)
}

// Relógio do cronômetro: "01:23:45".
export function fmtRelogio(ms) {
  const s = Math.floor(Math.max(0, ms) / 1000)
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`
}

// Horas decimais com vírgula: 4 → "4", 2.5 → "2,5".
export function fmtHorasNum(h) {
  return (Math.round(h * 10) / 10).toString().replace('.', ',')
}
