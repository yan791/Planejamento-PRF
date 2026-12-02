import { useState } from 'react'
import { definirMeta } from '../lib/armazem.js'
import { fmtDur, fmtHorasNum } from '../lib/datas.js'

export default function MetaDoDia({ hojeMs, metaMs, metaMin }) {
  const [editando, setEditando] = useState(false)
  const [valor, setValor] = useState(String(metaMin / 60))
  const frac = metaMs ? Math.min(1, hojeMs / metaMs) : 0
  const batida = hojeMs >= metaMs
  const falta = Math.max(0, metaMs - hojeMs)
  const R = 54
  const C = 2 * Math.PI * R

  function salvar(e) {
    e.preventDefault()
    const h = Number(String(valor).replace(',', '.'))
    if (Number.isFinite(h) && h > 0 && h <= 16) {
      definirMeta(Math.round(h * 60))
      setEditando(false)
    }
  }

  return (
    <div className={`panel meta-dia${batida ? ' batida' : ''}`}>
      <div className="crono-cab">
        <span className="eyebrow-sec">Meta de hoje</span>
        {batida ? <span className="chip ok">✓ Meta batida</span> : <span className="chip neutral">{Math.round(frac * 100)}%</span>}
      </div>
      <div className="meta-corpo">
        <svg className="anel" viewBox="0 0 140 140" role="img" aria-label={`${fmtDur(hojeMs)} de ${fmtDur(metaMs)} hoje`}>
          <circle cx="70" cy="70" r={R} className="anel-trilho" />
          <circle
            cx="70"
            cy="70"
            r={R}
            className="anel-valor"
            strokeDasharray={C}
            strokeDashoffset={C * (1 - frac)}
            transform="rotate(-90 70 70)"
          />
          <text x="70" y="68" textAnchor="middle" className="anel-num">
            {fmtDur(hojeMs)}
          </text>
          <text x="70" y="90" textAnchor="middle" className="anel-sub">
            de {fmtHorasNum(metaMin / 60)} h
          </text>
        </svg>
        <div className="meta-texto">
          {batida ? (
            <p>
              <b>Meta cumprida.</b>
              {hojeMs - metaMs >= 60000 && <> Você passou {fmtDur(hojeMs - metaMs)} da meta.</>}
            </p>
          ) : (
            <p>
              Faltam <b>{fmtDur(falta)}</b> para a meta de hoje.
            </p>
          )}
          {!editando ? (
            <button
              type="button"
              className="ghost"
              onClick={() => {
                setValor(fmtHorasNum(metaMin / 60))
                setEditando(true)
              }}
            >
              Meta: {fmtHorasNum(metaMin / 60)} h/dia · alterar
            </button>
          ) : (
            <form className="meta-form" onSubmit={salvar}>
              <label className="f">
                Horas por dia
                <input inputMode="decimal" value={valor} onChange={(e) => setValor(e.target.value)} autoFocus aria-describedby="metaDica" />
              </label>
              <button type="submit" className="primary">
                Salvar
              </button>
              <button type="button" className="ghost" onClick={() => setEditando(false)}>
                Cancelar
              </button>
              <span id="metaDica" className="note">
                Ex.: 4 ou 4,5
              </span>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
