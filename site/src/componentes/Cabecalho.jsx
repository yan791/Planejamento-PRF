import { dataPorExtenso, hoje } from '../lib/datas.js'
import { pendencias } from '../lib/revisoes.js'

export default function Cabecalho({ aba, estado, rodando }) {
  const p = pendencias(estado.aulas)
  const pend = p.atrasadas.length + p.hoje.length
  const abas = [
    { id: 'painel', nome: 'Painel' },
    { id: 'revisoes', nome: 'Revisões' },
    { id: 'assuntos', nome: 'Assuntos' },
    { id: 'plano', nome: 'Plano' },
  ]
  return (
    <>
      <header className="top">
        <div className="wrap">
          <div className="top-linha">
            <div>
              <div className="eyebrow">Agente Administrativo PRF · pré-edital</div>
              <h1>Planejamento PRF</h1>
            </div>
            <p className="top-data">{dataPorExtenso(hoje())}</p>
          </div>
          <nav className="tabs" aria-label="Seções">
            {abas.map((a) => (
              <a key={a.id} href={`#${a.id}`} aria-current={aba === a.id ? 'page' : undefined}>
                {a.nome}
                {a.id === 'painel' && estado.ativa && (
                  <span className={`ponto-ao-vivo${rodando ? '' : ' pausado'}`} aria-label={rodando ? 'cronômetro rodando' : 'cronômetro pausado'} />
                )}
                {a.id === 'revisoes' && pend > 0 && (
                  <span className={`badge${p.atrasadas.length ? ' late' : ''}`} aria-label={`${pend} ${pend === 1 ? 'revisão pendente' : 'revisões pendentes'}`}>
                    {pend}
                  </span>
                )}
              </a>
            ))}
          </nav>
        </div>
      </header>
      <div className={`stripe${rodando ? ' andando' : ''}`} aria-hidden="true" />
    </>
  )
}
