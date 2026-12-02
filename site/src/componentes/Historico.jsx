import { useState } from 'react'
import { DISC, nomeDisc } from '../dados/disciplinas.js'
import { estaRodando, excluirSessao, liquidoDe } from '../lib/armazem.js'
import { chaveDia, fmtDur, fmtHora, rotuloDia } from '../lib/datas.js'
import BotaoConfirmar from './BotaoConfirmar.jsx'
import SessaoManual from './SessaoManual.jsx'

const DIAS_POR_PAGINA = 7

export default function Historico({ estado, agora, metaMs, totalGeral }) {
  const { sessoes, ativa } = estado
  const [mostrar, setMostrar] = useState(DIAS_POR_PAGINA)
  const [abrirManual, setAbrirManual] = useState(false)

  // Agrupa por dia: cada sessão aparece sozinha e o dia mostra a soma.
  const grupos = new Map()
  for (const s of sessoes) {
    if (!grupos.has(s.dia)) grupos.set(s.dia, [])
    grupos.get(s.dia).push(s)
  }
  const diaAtiva = ativa ? chaveDia(ativa.inicio) : null
  if (diaAtiva && !grupos.has(diaAtiva)) grupos.set(diaAtiva, [])
  const dias = [...grupos.keys()].sort((a, b) => b.localeCompare(a))
  const visiveis = dias.slice(0, mostrar)
  const nSessoes = sessoes.length

  return (
    <div className="panel historico">
      <div className="grafico-cab">
        <div>
          <h2>Histórico de sessões</h2>
          <p className="note">
            {nSessoes
              ? `${nSessoes} ${nSessoes === 1 ? 'sessão registrada' : 'sessões registradas'} · ${fmtDur(totalGeral)} no total`
              : 'Cada sessão finalizada entra aqui. As sessões do mesmo dia são somadas.'}
          </p>
        </div>
        <button type="button" className="ghost" aria-expanded={abrirManual} onClick={() => setAbrirManual((v) => !v)}>
          {abrirManual ? 'Fechar' : '+ Registrar sessão manual'}
        </button>
      </div>

      {abrirManual && <SessaoManual ultimaDisc={estado.config.ultimaDisc} aoSalvar={() => setAbrirManual(false)} />}

      {!dias.length && <p className="empty">Nenhuma sessão ainda. Clique em «Iniciar» no cronômetro para começar.</p>}

      <div className="dias">
        {visiveis.map((dia) => {
          const lista = grupos.get(dia).slice().sort((a, b) => a.inicio - b.inicio)
          const vivo = dia === diaAtiva ? liquidoDe(ativa, agora) : 0
          const total = lista.reduce((t, s) => t + s.liquidoMs, 0) + vivo
          const bateu = total >= metaMs
          return (
            <div className="dia" key={dia}>
              <div className="dia-cab">
                <h3>{rotuloDia(dia)}</h3>
                <span className="dia-total">{fmtDur(total)}</span>
                {bateu ? (
                  <span className="chip ok">✓ Meta</span>
                ) : (
                  <span className="chip neutral">faltaram {fmtDur(metaMs - total)}</span>
                )}
              </div>
              <ul className="sessoes">
                {lista.map((s, i) => (
                  <li key={s.id}>
                    <span className="s-num">{i + 1}ª</span>
                    <span className="s-hora">
                      {fmtHora(s.inicio)}–{fmtHora(s.fim)}
                    </span>
                    <span className="s-disc">
                      <i className={`amostra ${DISC[s.disc]?.c ?? 'c-sem'}`} aria-hidden="true" />
                      {nomeDisc(s.disc)}
                      {s.origem === 'manual' && <span className="chip neutral mini">manual</span>}
                    </span>
                    <span className="s-liq">{fmtDur(s.liquidoMs)}</span>
                    <span className="s-pausa">{s.pausaMs >= 60000 ? `pausas ${fmtDur(s.pausaMs)}` : ''}</span>
                    <BotaoConfirmar onConfirmar={() => excluirSessao(s.id)} aria-label={`Excluir sessão das ${fmtHora(s.inicio)}`} />
                  </li>
                ))}
                {dia === diaAtiva && (
                  <li className="em-andamento">
                    <span className="s-num">{lista.length + 1}ª</span>
                    <span className="s-hora">{fmtHora(ativa.inicio)}–agora</span>
                    <span className="s-disc">
                      <i className={`amostra ${DISC[ativa.disc]?.c ?? 'c-sem'}`} aria-hidden="true" />
                      {nomeDisc(ativa.disc)}
                      <span className={`chip mini ${estaRodando(ativa) ? 'ok' : 'warn'}`}>
                        {estaRodando(ativa) ? 'em andamento' : 'pausada'}
                      </span>
                    </span>
                    <span className="s-liq">{fmtDur(vivo)}</span>
                    <span className="s-pausa" />
                    <span />
                  </li>
                )}
              </ul>
            </div>
          )
        })}
      </div>

      {dias.length > mostrar && (
        <button type="button" className="ghost mais" onClick={() => setMostrar((m) => m + DIAS_POR_PAGINA)}>
          Mostrar dias anteriores ({dias.length - mostrar})
        </button>
      )}
    </div>
  )
}
