import { nomeDisc } from '../dados/disciplinas.js'
import { fmtBR } from '../lib/datas.js'
import { pendencias } from '../lib/revisoes.js'

// Faixa de aviso: revisões atrasadas, de hoje e dos próximos 3 dias. Aparece em todas as abas.
export default function AlertaRevisoes({ aulas, aba }) {
  const { atrasadas, hoje, breve } = pendencias(aulas)
  if (!atrasadas.length && !hoje.length && !breve.length) return null
  const partes = []
  if (atrasadas.length) partes.push(`${atrasadas.length} ${atrasadas.length === 1 ? 'atrasada' : 'atrasadas'}`)
  if (hoje.length) partes.push(`${hoje.length} para hoje`)
  if (breve.length) partes.push(`${breve.length} nos próximos 3 dias`)
  const mostrar = [...atrasadas, ...hoje].sort((x, y) => x.prox.due - y.prox.due)
  const max = 6
  return (
    <div className={`alert${atrasadas.length ? ' late' : hoje.length ? ' today' : ''}`} role="status">
      <h3>Revisões: {partes.join(' · ')}</h3>
      {mostrar.length > 0 && (
        <ul>
          {mostrar.slice(0, max).map((it) => (
            <li key={it.aula.id}>
              <b>{nomeDisc(it.aula.disc)}</b> · {it.aula.assunto} · Rev {it.prox.i + 1} (
              {it.prox.st === 'late' ? `venceu ${fmtBR(it.prox.due)}` : 'hoje'})
            </li>
          ))}
          {mostrar.length > max && <li className="meta">e mais {mostrar.length - max}</li>}
        </ul>
      )}
      {aba !== 'revisoes' && (
        <div className="meta">
          <a href="#revisoes">Abrir revisões</a>
        </div>
      )}
    </div>
  )
}
