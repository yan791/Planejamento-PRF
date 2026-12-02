import { resumo } from '../lib/estatisticas.js'
import Cronometro from '../componentes/Cronometro.jsx'
import MetaDoDia from '../componentes/MetaDoDia.jsx'
import Indicadores from '../componentes/Indicadores.jsx'
import GraficoHoras from '../componentes/GraficoHoras.jsx'
import Historico from '../componentes/Historico.jsx'
import Backup from '../componentes/Backup.jsx'

export default function Painel({ estado, agora }) {
  const r = resumo(estado, agora)
  return (
    <section className="view painel">
      <div className="painel-topo">
        <Cronometro estado={estado} agora={agora} />
        <MetaDoDia hojeMs={r.hojeMs} metaMs={r.metaMs} metaMin={estado.config.metaMin} />
      </div>
      <Indicadores r={r} />
      <GraficoHoras r={r} />
      <Historico estado={estado} agora={agora} metaMs={r.metaMs} totalGeral={r.totalGeral} />
      <Backup estado={estado} />
    </section>
  )
}
