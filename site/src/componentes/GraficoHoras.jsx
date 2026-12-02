import { useLayoutEffect, useRef, useState } from 'react'
import { DIAS_SEMANA, DISC, nomeDisc, ORDEM } from '../dados/disciplinas.js'
import { diaCurto, fmtDiaMes, fmtDur, fmtHorasNum, somarDias } from '../lib/datas.js'

const MODOS = [
  { id: 'semana', nome: 'Esta semana' },
  { id: '28d', nome: '28 dias' },
  { id: 'semanas', nome: '8 semanas' },
]

const ALTURA = 230
// margem direita guarda o rótulo da meta, fora das barras
const M = { topo: 22, dir: 62, base: 26, esq: 34 }

function montarSerie(modo, r) {
  if (modo === 'semana') {
    return {
      meta: r.metaMs,
      itens: r.semana.map((d, i) => ({
        chave: d.chave,
        ms: d.ms,
        eixo: DIAS_SEMANA[i],
        titulo: `${DIAS_SEMANA[i]}, ${fmtDiaMes(d.data)}`,
        futuro: d.futuro,
        destaque: d.chave === r.chaveHoje,
      })),
    }
  }
  if (modo === '28d') {
    return {
      meta: r.metaMs,
      itens: r.ultimos28.map((d, i) => ({
        chave: d.chave,
        ms: d.ms,
        eixo: i === 27 ? 'Hoje' : d.data.getDay() === 1 ? fmtDiaMes(d.data) : '',
        titulo: `${diaCurto(d.data)}, ${fmtDiaMes(d.data)}`,
        destaque: i === 27,
      })),
    }
  }
  return {
    meta: r.metaSemanaMs,
    itens: r.semanas.map((s, i) => ({
      chave: s.chave,
      ms: s.ms,
      eixo: i === 7 ? 'Atual' : fmtDiaMes(s.data),
      titulo: `Semana de ${fmtDiaMes(s.data)} a ${fmtDiaMes(somarDias(s.data, 6))}`,
      destaque: i === 7,
    })),
  }
}

function passoEixo(maxH) {
  for (const p of [0.5, 1, 2, 4, 5, 10, 20, 40]) if (maxH / p <= 5) return p
  return 50
}

function caminhoBarra(x, y, w, h) {
  const r = Math.min(4, w / 2, h)
  const b = y + h
  return `M${x},${b}L${x},${y + r}Q${x},${y} ${x + r},${y}L${x + w - r},${y}Q${x + w},${y} ${x + w},${y + r}L${x + w},${b}Z`
}

export default function GraficoHoras({ r }) {
  const [modo, setModo] = useState('semana')
  const [ativo, setAtivo] = useState(null)
  const caixa = useRef(null)
  const [largura, setLargura] = useState(640)

  useLayoutEffect(() => {
    const el = caixa.current
    if (!el) return undefined
    const ro = new ResizeObserver(([e]) => setLargura(Math.max(260, Math.floor(e.contentRect.width))))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const { itens, meta } = montarSerie(modo, r)
  const maxMs = Math.max(meta, ...itens.map((i) => i.ms))
  const passo = passoEixo((maxMs * 1.08) / 3600000)
  const topoH = Math.max(passo, Math.ceil(((maxMs * 1.08) / 3600000) / passo) * passo)
  const larguraPlot = largura - M.esq - M.dir
  const alturaPlot = ALTURA - M.topo - M.base
  const banda = larguraPlot / itens.length
  const larguraBarra = Math.min(24, Math.max(4, banda - 2 - banda * 0.3))
  const y = (ms) => M.topo + alturaPlot - (ms / 3600000 / topoH) * alturaPlot
  const ticks = []
  for (let v = 0; v <= topoH + 1e-9; v += passo) ticks.push(v)
  const yMeta = y(meta)
  const temDados = itens.some((i) => i.ms > 0)
  const atual = ativo != null ? itens[ativo] : null

  const materias = [...r.porMateria.entries()]
    .filter(([, ms]) => ms >= 60000)
    .sort((a, b) => (a[0] === '' ? 1 : b[0] === '' ? -1 : ORDEM.indexOf(a[0]) - ORDEM.indexOf(b[0])))
  const maxMat = Math.max(1, ...materias.map(([, ms]) => ms))

  return (
    <div className="panel grafico">
      <div className="grafico-cab">
        <div>
          <h2>Horas líquidas por {modo === 'semanas' ? 'semana' : 'dia'}</h2>
          <p className="note">
            Barra cheia quando a meta foi cumprida. Linha tracejada: meta de {fmtHorasNum(meta / 3600000)} h
            {modo === 'semanas' ? ' por semana' : ' por dia'}.
          </p>
        </div>
        <div className="segmentado" role="group" aria-label="Período do gráfico">
          {MODOS.map((m) => (
            <button key={m.id} type="button" aria-pressed={modo === m.id} onClick={() => { setModo(m.id); setAtivo(null) }}>
              {m.nome}
            </button>
          ))}
        </div>
      </div>

      <div className="grafico-area" ref={caixa}>
        <svg width={largura} height={ALTURA} role="img" aria-label={`Gráfico de horas líquidas, ${MODOS.find((m) => m.id === modo).nome}`}>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={M.esq} x2={largura - M.dir} y1={y(t * 3600000)} y2={y(t * 3600000)} className="grade" />
              <text x={M.esq - 8} y={y(t * 3600000) + 4} textAnchor="end" className="eixo">
                {fmtHorasNum(t)}h
              </text>
            </g>
          ))}

          {itens.map((it, i) => {
            const cx = M.esq + i * banda + banda / 2
            const h = Math.max(0, y(0) - y(it.ms))
            const bateu = it.ms >= meta && meta > 0
            return (
              <g key={it.chave} className={`coluna${ativo === i ? ' ativa' : ''}${it.futuro ? ' futuro' : ''}`}>
                {it.ms > 0 && h >= 1 && (
                  <path d={caminhoBarra(cx - larguraBarra / 2, y(it.ms), larguraBarra, h)} className={bateu ? 'barra cheia' : 'barra'} />
                )}
                {it.eixo && (
                  <text x={cx} y={ALTURA - 8} textAnchor="middle" className={`eixo${it.destaque ? ' forte' : ''}`}>
                    {it.eixo}
                  </text>
                )}
                {it.destaque && it.ms >= 60000 && (
                  <text x={cx} y={Math.max(12, y(it.ms) - 6)} textAnchor="middle" className="rotulo-valor">
                    {fmtDur(it.ms)}
                  </text>
                )}
                <rect
                  x={M.esq + i * banda}
                  y={M.topo}
                  width={banda}
                  height={alturaPlot}
                  className="alvo"
                  tabIndex={0}
                  aria-label={`${it.titulo}: ${fmtDur(it.ms)}`}
                  onPointerEnter={() => setAtivo(i)}
                  onPointerLeave={() => setAtivo(null)}
                  onFocus={() => setAtivo(i)}
                  onBlur={() => setAtivo(null)}
                />
              </g>
            )
          })}

          <line x1={M.esq} x2={largura - M.dir} y1={yMeta} y2={yMeta} className="linha-meta" />
          <text x={largura - M.dir + 8} y={yMeta + 4} className="rotulo-meta">
            Meta {fmtHorasNum(meta / 3600000)}h
          </text>
          <line x1={M.esq} x2={largura - M.dir} y1={y(0)} y2={y(0)} className="base" />
        </svg>

        {atual && (
          <div
            className="dica"
            style={{
              left: Math.min(Math.max(M.esq + ativo * banda + banda / 2, 70), largura - 70),
              top: Math.max(0, y(Math.max(atual.ms, 0)) - 64),
            }}
            role="presentation"
          >
            <b>{fmtDur(atual.ms)}</b>
            <span>{atual.titulo}</span>
            <span className={atual.ms >= meta ? 'ok' : ''}>
              {atual.futuro ? 'ainda não chegou' : atual.ms >= meta ? 'meta cumprida' : `faltaram ${fmtDur(meta - atual.ms)}`}
            </span>
          </div>
        )}

        {!temDados && <p className="grafico-vazio">Nenhuma hora registrada neste período ainda.</p>}
      </div>

      <details className="tabela-grafico">
        <summary>Ver em tabela</summary>
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th>{modo === 'semanas' ? 'Semana' : 'Dia'}</th>
                <th>Horas líquidas</th>
                <th>Meta</th>
              </tr>
            </thead>
            <tbody>
              {itens.map((it) => (
                <tr key={it.chave}>
                  <td>{it.titulo}</td>
                  <td className="num">{fmtDur(it.ms)}</td>
                  <td>{it.futuro ? '–' : it.ms >= meta ? 'Cumprida' : `Faltaram ${fmtDur(meta - it.ms)}`}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>

      {materias.length > 0 && (
        <div className="por-materia">
          <h3>Por matéria nesta semana</h3>
          <div className="mbars">
            {materias.map(([k, ms]) => (
              <div className="mbar" key={k || 'sem'}>
                <span className="lbl">
                  <i className={`amostra ${DISC[k]?.c ?? 'c-sem'}`} aria-hidden="true" />
                  {nomeDisc(k)}
                </span>
                <div className="track">
                  <div className={`fill ${DISC[k]?.c ?? 'c-sem'}`} style={{ width: `${(ms / maxMat) * 100}%` }} />
                </div>
                <span className="v">{fmtDur(ms)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
