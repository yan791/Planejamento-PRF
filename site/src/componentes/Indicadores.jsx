import { fmtDur, fmtHorasNum } from '../lib/datas.js'

export default function Indicadores({ r }) {
  const fracSemana = r.metaSemanaMs ? Math.min(1, r.totalSemana / r.metaSemanaMs) : 0
  const metaH = r.metaMs / 3600000
  return (
    <div className="indicadores">
      <div className="stat">
        <span>Hoje</span>
        <b>{fmtDur(r.hojeMs)}</b>
        <small>de {fmtHorasNum(metaH)} h de meta</small>
      </div>
      <div className="stat">
        <span>Semana (seg–dom)</span>
        <b>{fmtDur(r.totalSemana)}</b>
        <small>de {fmtHorasNum(metaH * 7)} h · {Math.round(fracSemana * 100)}%</small>
        <div className="medidor" aria-hidden="true">
          <div style={{ width: `${fracSemana * 100}%` }} />
        </div>
      </div>
      <div className="stat">
        <span>Média por dia</span>
        <b>{fmtDur(r.mediaSemana)}</b>
        <small>
          nesta semana ({r.diasDecorridos} {r.diasDecorridos === 1 ? 'dia' : 'dias'})
        </small>
      </div>
      <div className="stat">
        <span>Dias na meta</span>
        <b>
          {r.diasNaMeta} de {r.diasDecorridos}
        </b>
        <small>nesta semana</small>
      </div>
    </div>
  )
}
