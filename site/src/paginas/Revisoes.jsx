import { useState } from 'react'
import { DISC, nomeDisc, ORDEM, ROTULOS_REV } from '../dados/disciplinas.js'
import { adicionarAula, editarAula, excluirAula } from '../lib/armazem.js'
import { chaveDia, diasAte, fmtBR, lerDia, somarDias } from '../lib/datas.js'
import { chaveUrgencia, revInfo } from '../lib/revisoes.js'
import BotaoConfirmar from '../componentes/BotaoConfirmar.jsx'

function SeloStatus({ info }) {
  if (info.andamento) return <span className="chip warn">Em andamento</span>
  if (!info.proxima) return <span className="chip ok">Concluída</span>
  const n = info.proxima
  if (n.st === 'late') return <span className="chip bad">Atrasada · Rev {n.i + 1}</span>
  if (n.st === 'today') return <span className="chip">Hoje · Rev {n.i + 1}</span>
  if (n.st === 'soon') {
    const k = diasAte(n.due)
    return <span className="chip soon">Em {k} {k === 1 ? 'dia' : 'dias'} · Rev {n.i + 1}</span>
  }
  return <span className="chip neutral">Em dia · {fmtBR(n.due)}</span>
}

export default function Revisoes({ aulas }) {
  const [disc, setDisc] = useState('leg')
  const [assunto, setAssunto] = useState('')
  const [real, setReal] = useState(() => chaveDia(new Date()))
  const [concl, setConcl] = useState('')
  const [filtro, setFiltro] = useState('')
  const [ordem, setOrdem] = useState('urg')
  const [status, setStatus] = useState('')

  let lista = aulas
    .filter((a) => !filtro || a.disc === filtro)
    .sort((x, y) => String(y.conclusao || y.realizacao || '').localeCompare(String(x.conclusao || x.realizacao || '')))
  if (ordem === 'urg') {
    lista = lista.sort((x, y) => {
      const a = chaveUrgencia(x)
      const b = chaveUrgencia(y)
      return a[0] - b[0] || a[1] - b[1]
    })
  }

  const cont = { atrasadas: 0, hoje: 0, breve: 0, andamento: 0, concluidas: 0 }
  for (const a of aulas) {
    const i = revInfo(a)
    if (i.andamento) cont.andamento++
    else if (!i.proxima) cont.concluidas++
    else if (i.proxima.st === 'late') cont.atrasadas++
    else if (i.proxima.st === 'today') cont.hoje++
    else if (i.proxima.st === 'soon') cont.breve++
  }

  function adicionar(e) {
    e.preventDefault()
    const as = assunto.trim()
    if (!as || !lerDia(real)) return
    adicionarAula({ disc, assunto: as, realizacao: real, conclusao: concl || null, revs: [null, null, null, null, null], pct: null })
    setAssunto('')
    setConcl('')
    setStatus(
      concl
        ? `Aula adicionada. Primeira revisão em ${fmtBR(somarDias(lerDia(concl), 7))}.`
        : 'Aula adicionada como «Em andamento». Preencha a conclusão na tabela quando terminar o PDF.',
    )
  }

  function marcarRev(a, i, feita) {
    const revs = Array.isArray(a.revs) ? a.revs.slice() : []
    while (revs.length < 5) revs.push(null)
    revs[i] = feita ? chaveDia(new Date()) : null
    editarAula(a.id, { revs })
  }

  return (
    <section className="view">
      <div className="block">
        <h2>Controle de PDFs e revisões</h2>
        <p className="muted">
          Registre a aula no dia em que estudar. Ao terminar o PDF, preencha a conclusão: as 5 revisões são calculadas
          sozinhas (D+7, D+22, D+52, D+82, D+142). Cada revisão é uma bateria de 30 a 45 min de questões do assunto.
        </p>
      </div>

      <div className="summary">
        {[
          ['Aulas registradas', aulas.length, ''],
          ['Em andamento', cont.andamento, ''],
          ['Atrasadas', cont.atrasadas, 'late'],
          ['Para hoje', cont.hoje, 'today'],
          ['Próximos 3 dias', cont.breve, 'soon'],
          ['Ciclos completos', cont.concluidas, ''],
        ].map(([n, v, c]) => (
          <div className={`stat compacto ${c}`} key={n}>
            <b>{v}</b>
            <span>{n}</span>
          </div>
        ))}
      </div>

      <div className="panel">
        <form className="row" onSubmit={adicionar}>
          <label className="f">
            Disciplina
            <select value={disc} onChange={(e) => setDisc(e.target.value)}>
              {ORDEM.map((k) => (
                <option key={k} value={k}>
                  {DISC[k].n}
                </option>
              ))}
            </select>
          </label>
          <label className="f" style={{ flex: '2 1 220px' }}>
            Aula / assunto
            <input value={assunto} onChange={(e) => setAssunto(e.target.value)} required maxLength={120} placeholder="Ex.: Aula 03 · Direitos e garantias fundamentais" />
          </label>
          <label className="f" style={{ flex: '0 1 170px' }}>
            Data realização
            <input type="date" value={real} onChange={(e) => setReal(e.target.value)} required />
          </label>
          <label className="f" style={{ flex: '0 1 170px' }}>
            Conclusão do PDF
            <input type="date" value={concl} onChange={(e) => setConcl(e.target.value)} />
          </label>
          <button className="primary" type="submit">
            Adicionar aula
          </button>
        </form>
        <p className="note" style={{ margin: '8px 0 0' }}>
          Deixe «Conclusão do PDF» em branco se ainda não terminou o assunto.
        </p>
        <div className="status-line">{status}</div>
      </div>

      <div className="toolbar">
        <div className="row">
          <label className="f" style={{ flex: '0 1 240px' }}>
            Filtrar
            <select value={filtro} onChange={(e) => setFiltro(e.target.value)}>
              <option value="">Todas as disciplinas</option>
              {ORDEM.map((k) => (
                <option key={k} value={k}>
                  {DISC[k].n}
                </option>
              ))}
            </select>
          </label>
          <label className="f" style={{ flex: '0 1 240px' }}>
            Ordenar
            <select value={ordem} onChange={(e) => setOrdem(e.target.value)}>
              <option value="urg">Urgência</option>
              <option value="data">Data (mais recentes)</option>
            </select>
          </label>
        </div>
        <span className="note">
          {lista.length} {lista.length === 1 ? 'aula' : 'aulas'}
        </span>
      </div>

      <div className="scroll">
        <table>
          <thead>
            <tr>
              <th>Disciplina</th>
              <th>Aula / assunto</th>
              <th>Realização</th>
              <th>Conclusão</th>
              {ROTULOS_REV.map((r, i) => (
                <th key={i}>
                  Rev {i + 1} · {r}
                </th>
              ))}
              <th>% TEC</th>
              <th>Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {!lista.length && (
              <tr>
                <td colSpan={12} className="empty">
                  {filtro ? 'Nenhuma aula desta disciplina ainda.' : 'Nenhuma aula ainda. Adicione a primeira no formulário acima.'}
                </td>
              </tr>
            )}
            {lista.map((a) => {
              const info = revInfo(a)
              return (
                <tr key={a.id}>
                  <td>
                    <span className="chip neutral">{nomeDisc(a.disc)}</span>
                  </td>
                  <td>{a.assunto}</td>
                  <td>
                    <input
                      type="date"
                      className="dt"
                      aria-label="Data de realização"
                      value={a.realizacao || ''}
                      onChange={(e) => e.target.value && editarAula(a.id, { realizacao: e.target.value })}
                    />
                  </td>
                  <td>
                    <input
                      type="date"
                      className="dt"
                      aria-label="Conclusão do PDF"
                      value={a.conclusao || ''}
                      onChange={(e) => {
                        const v = e.target.value || null
                        editarAula(a.id, { conclusao: v })
                        if (v) setStatus(`Conclusão salva. Primeira revisão em ${fmtBR(somarDias(lerDia(v), 7))}.`)
                      }}
                    />
                  </td>
                  {info.lista.map((r, i) => (
                    <td key={i}>
                      <label className={`rev ${r.st}`}>
                        <input
                          type="checkbox"
                          aria-label={`Rev ${i + 1} feita`}
                          checked={r.feita}
                          disabled={!r.due}
                          onChange={(e) => marcarRev(a, i, e.target.checked)}
                        />
                        <span>{r.due ? fmtBR(r.due) : '–'}</span>
                      </label>
                    </td>
                  ))}
                  <td>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      className="pct"
                      aria-label="% de acertos no TEC"
                      defaultValue={a.pct ?? ''}
                      onBlur={(e) => {
                        const v = e.target.value
                        const n = v === '' ? null : Math.max(0, Math.min(100, Math.round(+v)))
                        if (n !== a.pct) editarAula(a.id, { pct: n })
                      }}
                    />
                  </td>
                  <td>
                    <SeloStatus info={info} />
                  </td>
                  <td>
                    <BotaoConfirmar onConfirmar={() => excluirAula(a.id)} />
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </section>
  )
}
