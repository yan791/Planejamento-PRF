import { useState } from 'react'
import CHECKLIST from '../dados/checklist-assuntos.json'
import { marcarAssunto } from '../lib/armazem.js'
import { fmtBR, lerDia } from '../lib/datas.js'

// id de cada assunto: <disciplina>--<nome sem acento, minúsculo, com hífens>, igual ao plano original.
function slug(s) {
  return String(s)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60)
}

const CK = CHECKLIST.disciplinas.map((d) => ({
  k: d.chave,
  n: d.disciplina,
  itens: d.assuntos.map((a) => ({ n: a.assunto, p: a.pct, selo: a.selo || null, id: `${d.chave}--${slug(a.assunto)}` })),
}))

const fmtPct = (p) => (p === 0.9 ? '<1%' : `${(Math.round(p * 10) / 10).toString().replace('.', ',')}%`)

export default function Assuntos({ marcados }) {
  const [filtro, setFiltro] = useState('')
  const [esconder, setEsconder] = useState(false)

  let tot = 0
  let ok = 0
  let somaCob = 0
  let nCob = 0
  const blocos = CK.map((d) => {
    let feitos = 0
    let pTot = 0
    let pFeito = 0
    for (const it of d.itens) {
      const f = !!marcados[it.id]
      if (f) feitos++
      if (it.p != null) {
        pTot += it.p
        if (f) pFeito += it.p
      }
    }
    tot += d.itens.length
    ok += feitos
    const cob = pTot ? (pFeito / pTot) * 100 : null
    if (cob != null) {
      somaCob += cob
      nCob++
    }
    return { ...d, feitos, cob }
  })

  return (
    <section className="view">
      <div className="block">
        <h2>Assuntos por ordem de cobrança</h2>
        <p className="muted">
          Do que mais cai para o que menos cai. Marque o assunto quando terminar a teoria. A barra verde mostra quanto do
          que costuma cair você já cobriu. Assuntos sem estatística ficam no fim e contam só na quantidade.
        </p>
      </div>

      <div className="summary">
        <div className="stat compacto">
          <b>
            {ok} / {tot}
          </b>
          <span>Assuntos concluídos</span>
        </div>
        <div className="stat compacto soon">
          <b>{nCob ? Math.round(somaCob / nCob) : 0}%</b>
          <span>Cobertura média</span>
        </div>
        <div className="stat compacto">
          <b>{tot - ok}</b>
          <span>Faltam</span>
        </div>
      </div>

      <div className="ck-tools">
        <label className="f" style={{ flex: '0 1 260px' }}>
          Disciplina
          <select value={filtro} onChange={(e) => setFiltro(e.target.value)}>
            <option value="">Todas</option>
            {CK.map((d) => (
              <option key={d.k} value={d.k}>
                {d.n}
              </option>
            ))}
          </select>
        </label>
        <label className="chk">
          <input type="checkbox" checked={esconder} onChange={(e) => setEsconder(e.target.checked)} /> Esconder assuntos concluídos
        </label>
      </div>

      <div className="ck-wrap">
        {blocos
          .filter((d) => !filtro || d.k === filtro)
          .map((d) => {
            let rank = 0
            const itens = d.itens.map((it) => {
              if (it.p != null) rank++
              return { ...it, rank: it.p != null ? rank : null, feito: marcados[it.id] }
            })
            const visiveis = itens.filter((it) => !(esconder && it.feito))
            const larg = d.cob != null ? d.cob : d.itens.length ? (d.feitos / d.itens.length) * 100 : 0
            return (
              <div className="panel" key={d.k}>
                <div className="ck-head">
                  <h3>{d.n}</h3>
                  <span>
                    {d.feitos} de {d.itens.length} assuntos
                    {d.cob != null ? ` · cobre ${Math.round(d.cob)}% do que cai` : ' · sem estatística'}
                  </span>
                </div>
                <div className="ck-prog">
                  <div style={{ width: `${larg}%` }} />
                </div>
                {visiveis.length ? (
                  <ul className="ck-list">
                    {visiveis.map((it) => {
                      const dt = it.feito ? lerDia(it.feito) : null
                      return (
                        <li key={it.id}>
                          <label className={`ck-item${it.feito ? ' done' : ''}`}>
                            <input type="checkbox" checked={!!it.feito} onChange={(e) => marcarAssunto(it.id, e.target.checked)} />
                            <span className="rk">{it.rank ? `${it.rank}º` : '–'}</span>
                            <span className="nm">{it.n}</span>
                            {it.p != null ? (
                              <span className="pc">{fmtPct(it.p)}</span>
                            ) : (
                              <span className={`chip${it.selo === 'Prioridade PRF' ? '' : ' neutral'}`}>{it.selo || 's/ estatística'}</span>
                            )}
                          </label>
                          {dt && <span className="ck-when">Concluído em {fmtBR(dt)}</span>}
                        </li>
                      )
                    })}
                  </ul>
                ) : (
                  <p className="note" style={{ margin: '6px 0 0' }}>
                    Todos os assuntos desta disciplina estão concluídos.
                  </p>
                )}
              </div>
            )
          })}
      </div>
    </section>
  )
}
