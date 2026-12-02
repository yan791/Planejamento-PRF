import { useEffect, useState } from 'react'
import { DISC, ORDEM } from '../dados/disciplinas.js'
import {
  descartar,
  estaRodando,
  finalizar,
  iniciar,
  liquidoDe,
  MIN_SESSAO_MS,
  mudarDiscAtiva,
  pausar,
  retomar,
} from '../lib/armazem.js'
import { fmtCurto, fmtDur, fmtHora, fmtRelogio } from '../lib/datas.js'
import BotaoConfirmar from './BotaoConfirmar.jsx'

export default function Cronometro({ estado, agora }) {
  const { ativa, config } = estado
  const rodando = estaRodando(ativa)
  const liquido = liquidoDe(ativa, agora)
  const pausaMs = ativa ? Math.max(0, (rodando ? agora : ativa.segmentos.at(-1).fim) - ativa.inicio - liquido) : 0
  const pausadoDesde = ativa && !rodando ? ativa.segmentos.at(-1).fim : null
  const disc = ativa ? ativa.disc : config.ultimaDisc
  const [aviso, setAviso] = useState(null)

  useEffect(() => {
    if (!aviso) return undefined
    const id = setTimeout(() => setAviso(null), 6000)
    return () => clearTimeout(id)
  }, [aviso])

  const status = !ativa ? 'pronto' : rodando ? 'rodando' : 'pausado'

  function aoFinalizar() {
    const s = finalizar()
    if (s) setAviso({ tipo: 'ok', texto: `Sessão registrada: ${fmtDur(s.liquidoMs)} líquidos no banco de horas.` })
    else setAviso({ tipo: 'neutro', texto: `Sessão com menos de ${MIN_SESSAO_MS / 60000} min não foi registrada.` })
  }

  return (
    <div className={`panel cronometro ${status}`}>
      <div className="crono-faixa" aria-hidden="true" />
      <div className="crono-cab">
        <span className="eyebrow-sec">Sessão atual</span>
        {status === 'pronto' && <span className="chip neutral">Pronto</span>}
        {status === 'rodando' && <span className="chip ok"><i className="ponto" aria-hidden="true" />Estudando</span>}
        {status === 'pausado' && <span className="chip warn">Pausado</span>}
      </div>

      <div className="crono-relogio" role="timer" aria-live="off" aria-label={`Tempo líquido ${fmtDur(liquido)}`}>
        {fmtRelogio(liquido)}
      </div>

      <p className="crono-info">
        {!ativa && 'Conta só o tempo estudado. O tempo em pausa fica de fora.'}
        {ativa && (
          <>
            Iniciada às <b>{fmtHora(ativa.inicio)}</b>
            {pausaMs >= 1000 && <> · {fmtCurto(pausaMs)} em pausa</>}
            {pausadoDesde && <> · pausada às {fmtHora(pausadoDesde)}</>}
          </>
        )}
      </p>

      <label className="f crono-disc">
        Matéria
        <select value={disc} onChange={(e) => mudarDiscAtiva(e.target.value)}>
          <option value="">Sem matéria definida</option>
          {ORDEM.map((k) => (
            <option key={k} value={k}>
              {DISC[k].n}
            </option>
          ))}
        </select>
      </label>

      <div className="crono-botoes">
        {!ativa && (
          <button type="button" className="primary grande" onClick={() => iniciar(disc)}>
            <IconePlay /> Iniciar
          </button>
        )}
        {ativa && rodando && (
          <button type="button" className="grande" onClick={pausar}>
            <IconePausa /> Pausar
          </button>
        )}
        {ativa && !rodando && (
          <button type="button" className="primary grande" onClick={retomar}>
            <IconePlay /> Retomar
          </button>
        )}
        {ativa && (
          <button type="button" className="grande finalizar" onClick={aoFinalizar}>
            <IconeParar /> Finalizar
          </button>
        )}
      </div>

      <div className="crono-rodape">
        <div className={`status-line${aviso?.tipo === 'ok' ? ' ok' : ''}`} role="status">
          {aviso?.texto}
        </div>
        {ativa && (
          <BotaoConfirmar rotulo="Descartar sessão" confirmar="Confirmar descarte" onConfirmar={descartar} title="Apaga esta sessão sem registrar" />
        )}
      </div>
    </div>
  )
}

const IconePlay = () => (
  <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
    <path d="M4 2.5v11l9-5.5z" fill="currentColor" />
  </svg>
)
const IconePausa = () => (
  <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
    <rect x="3.5" y="2.5" width="3" height="11" rx="1" fill="currentColor" />
    <rect x="9.5" y="2.5" width="3" height="11" rx="1" fill="currentColor" />
  </svg>
)
const IconeParar = () => (
  <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
    <rect x="3" y="3" width="10" height="10" rx="2" fill="currentColor" />
  </svg>
)
