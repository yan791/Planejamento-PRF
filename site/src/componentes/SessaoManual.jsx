import { useState } from 'react'
import { DISC, ORDEM } from '../dados/disciplinas.js'
import { adicionarSessaoManual } from '../lib/armazem.js'
import { chaveDia, fmtDur, lerDia } from '../lib/datas.js'

// Para quando estudou sem o cronômetro: informa o dia, a hora de início e o tempo líquido.
export default function SessaoManual({ ultimaDisc, aoSalvar }) {
  const [dia, setDia] = useState(() => chaveDia(new Date()))
  const [hora, setHora] = useState('08:00')
  const [h, setH] = useState('2')
  const [m, setM] = useState('0')
  const [disc, setDisc] = useState(ultimaDisc || '')
  const [erro, setErro] = useState('')

  function salvar(e) {
    e.preventDefault()
    const d = lerDia(dia)
    const [hh, mm] = hora.split(':').map(Number)
    const liquidoMs = (Number(h) || 0) * 3600000 + (Number(m) || 0) * 60000
    if (!d || !Number.isFinite(hh) || !Number.isFinite(mm)) return setErro('Confira a data e a hora de início.')
    if (liquidoMs < 60000) return setErro('Informe pelo menos 1 minuto de estudo.')
    if (liquidoMs > 16 * 3600000) return setErro('Uma sessão pode ter no máximo 16 h.')
    d.setHours(hh, mm, 0, 0)
    if (+d > Date.now()) return setErro('A sessão não pode começar no futuro.')
    adicionarSessaoManual({ inicio: +d, liquidoMs, disc })
    setErro('')
    aoSalvar?.(fmtDur(liquidoMs))
  }

  return (
    <form className="row manual" onSubmit={salvar}>
      <label className="f" style={{ flex: '0 1 160px' }}>
        Dia
        <input type="date" value={dia} max={chaveDia(new Date())} onChange={(e) => setDia(e.target.value)} required />
      </label>
      <label className="f" style={{ flex: '0 1 110px' }}>
        Início
        <input type="time" value={hora} onChange={(e) => setHora(e.target.value)} required />
      </label>
      <label className="f" style={{ flex: '0 1 90px' }}>
        Horas
        <input type="number" min="0" max="16" value={h} onChange={(e) => setH(e.target.value)} />
      </label>
      <label className="f" style={{ flex: '0 1 90px' }}>
        Minutos
        <input type="number" min="0" max="59" value={m} onChange={(e) => setM(e.target.value)} />
      </label>
      <label className="f" style={{ flex: '1 1 200px' }}>
        Matéria
        <select value={disc} onChange={(e) => setDisc(e.target.value)}>
          <option value="">Sem matéria definida</option>
          {ORDEM.map((k) => (
            <option key={k} value={k}>
              {DISC[k].n}
            </option>
          ))}
        </select>
      </label>
      <button type="submit" className="primary">
        Registrar
      </button>
      <p className={`status-line${erro ? ' err' : ''}`} style={{ flexBasis: '100%', margin: 0 }}>
        {erro || 'Horas e minutos são o tempo líquido, já sem as pausas.'}
      </p>
    </form>
  )
}
