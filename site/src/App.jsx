import { useEffect, useState } from 'react'
import { estaRodando, liquidoDe, useEstado } from './lib/armazem.js'
import { faseDe, useAgora } from './lib/estatisticas.js'
import { fmtRelogio } from './lib/datas.js'
import Cabecalho from './componentes/Cabecalho.jsx'
import AlertaRevisoes from './componentes/AlertaRevisoes.jsx'
import Painel from './paginas/Painel.jsx'
import Revisoes from './paginas/Revisoes.jsx'
import Assuntos from './paginas/Assuntos.jsx'
import Plano from './paginas/Plano.jsx'

const ABAS = ['painel', 'revisoes', 'assuntos', 'plano']

function abaDoEndereco() {
  const h = (window.location.hash || '').slice(1)
  return ABAS.includes(h) ? h : 'painel'
}

export default function App() {
  const estado = useEstado()
  const [aba, setAba] = useState(abaDoEndereco)
  const rodando = estaRodando(estado.ativa)
  const agora = useAgora(rodando, rodando ? faseDe(estado.ativa) : 0)

  useEffect(() => {
    const aoMudar = () => {
      setAba(abaDoEndereco())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', aoMudar)
    return () => window.removeEventListener('hashchange', aoMudar)
  }, [])

  // Título da aba do navegador mostra o cronômetro, para acompanhar de outra janela.
  useEffect(() => {
    if (!estado.ativa) document.title = 'Planejamento PRF'
    else document.title = `${rodando ? '▶' : '❚❚'} ${fmtRelogio(liquidoDe(estado.ativa, agora))} · Planejamento PRF`
  }, [estado.ativa, rodando, agora])

  return (
    <>
      <Cabecalho aba={aba} estado={estado} rodando={rodando} />
      <main>
        <div className="wrap">
          <AlertaRevisoes aulas={estado.aulas} aba={aba} />
          {aba === 'painel' && <Painel estado={estado} agora={agora} />}
          {aba === 'revisoes' && <Revisoes aulas={estado.aulas} />}
          {aba === 'assuntos' && <Assuntos marcados={estado.assuntos} />}
          {aba === 'plano' && <Plano metaMin={estado.config.metaMin} />}
        </div>
      </main>
    </>
  )
}
