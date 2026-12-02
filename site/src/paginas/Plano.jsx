import { useState } from 'react'
import { DIAS_SEMANA, DISC, GRADE, INICIAIS, ORDEM } from '../dados/disciplinas.js'
import INCIDENCIA from '../dados/incidencia-por-assunto.json'
import PESO from '../dados/peso-prova-prf-2021.json'
import { fmtHorasNum } from '../lib/datas.js'

const PARTES = [
  { id: 'ciclo', nome: 'Ciclo' },
  { id: 'semana', nome: 'Semana' },
  { id: 'metodo', nome: 'Método' },
  { id: 'cai', nome: 'O que mais cai' },
]

export default function Plano({ metaMin }) {
  const [parte, setParte] = useState('ciclo')
  return (
    <section className="view">
      <div className="toolbar">
        <h2 style={{ margin: 0 }}>Plano de estudos</h2>
        <div className="segmentado" role="group" aria-label="Parte do plano">
          {PARTES.map((p) => (
            <button key={p.id} type="button" aria-pressed={parte === p.id} onClick={() => setParte(p.id)}>
              {p.nome}
            </button>
          ))}
        </div>
      </div>
      {parte === 'ciclo' && <Ciclo metaMin={metaMin} />}
      {parte === 'semana' && <Semana metaMin={metaMin} />}
      {parte === 'metodo' && <Metodo />}
      {parte === 'cai' && <OQueMaisCai />}
    </section>
  )
}

function Barras({ chave, lista, sec }) {
  return (
    <div className="bars">
      {lista.map((k) => (
        <div className="bar" key={k}>
          <span>{DISC[k].n}</span>
          <div className="track">
            <div className={`fill${sec && DISC[k].h === 0 ? ' sec' : ''}`} style={{ width: `${(DISC[k][chave] / 10) * 100}%` }} />
          </div>
          <span className="h">{DISC[k][chave]} h</span>
        </div>
      ))}
    </div>
  )
}

function Ciclo({ metaMin }) {
  return (
    <>
      <dl className="facts">
        <div>
          <dt>Cargo</dt>
          <dd>Agente Administrativo PRF</dd>
        </div>
        <div>
          <dt>Sua meta</dt>
          <dd>{fmtHorasNum(metaMin / 60)} h líquidas/dia</dd>
        </div>
        <div>
          <dt>Banca principal</dt>
          <dd>CEBRASPE (Certo/Errado)</dd>
        </div>
        <div>
          <dt>Apoio</dt>
          <dd>FGV e FCC</dd>
        </div>
      </dl>
      <div className="grid2">
        <div className="panel">
          <h3>
            Ciclo inicial <span className="chip">6 matérias</span>
          </h3>
          <p className="muted">Matérias de maior peso e extensão. Começam no dia 1.</p>
          <Barras chave="h" lista={INICIAIS} />
        </div>
        <div className="panel">
          <h3>
            Ciclo secundário <span className="chip neutral">entra depois</span>
          </h3>
          <p className="muted">Entram Arquivologia, Noções de Administração e Ética quando os critérios abaixo forem atingidos.</p>
          <Barras chave="h2" lista={ORDEM} sec />
        </div>
      </div>
      <p className="note">As horas por matéria são as do plano original, montado para 42 h por semana. Use as proporções como guia para a sua meta.</p>
      <div className="panel">
        <h3>Quando migrar para o ciclo secundário</h3>
        <p>Migre quando os três critérios valerem ao mesmo tempo. Na prática, entre a 8ª e a 10ª semana.</p>
        <ul className="clean">
          <li>
            <b>Teoria:</b> pelo menos 60% das aulas das 6 matérias iniciais concluídas (aba Revisões).
          </li>
          <li>
            <b>Desempenho:</b> 70% ou mais de acertos no TEC em Direito Constitucional, Administrativo e Legislação da PRF.
          </li>
          <li>
            <b>Revisões em dia:</b> nenhuma revisão atrasada há mais de uma semana.
          </li>
        </ul>
        <p style={{ marginTop: 10 }}>
          Ao migrar, tire horas primeiro das matérias em que você já acerta mais. Arquivologia e Noções de Administração rendem
          rápido com questões; Ética é curta e pode ir direto para lei seca + caderno.
        </p>
      </div>
    </>
  )
}

function Semana({ metaMin }) {
  const tot = {}
  GRADE.forEach((dia) => dia.forEach((k) => (tot[k] = (tot[k] || 0) + 1)))
  return (
    <>
      <p className="muted">
        Grade de referência do plano: 6 blocos de 1 h por dia, alternando leitura densa (Direito, Legislação) com matéria de
        exercício (Português, RLM, Informática). Com a meta de {fmtHorasNum(metaMin / 60)} h, siga a ordem dos blocos até
        completar o tempo do dia. Faça 10 min de pausa entre blocos.
      </p>
      <div className="scroll">
        <table className="week">
          <thead>
            <tr>
              <th>Dia</th>
              {[1, 2, 3, 4, 5, 6].map((b) => (
                <th key={b}>Bloco {b}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {GRADE.map((dia, i) => (
              <tr key={i}>
                <td>{DIAS_SEMANA[i]}</td>
                {dia.map((k, j) => (
                  <td key={j}>
                    <span className={`s ${DISC[k].c}`}>
                      {DISC[k].n.replace(' + Mat.', '').replace('Direito ', 'D. ')}
                      <small>{DISC[k].s}</small>
                    </span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              <th>Matéria</th>
              <th>Horas na grade</th>
            </tr>
          </thead>
          <tbody>
            {INICIAIS.map((k) => (
              <tr key={k}>
                <td>{DISC[k].n}</td>
                <td className="num">{tot[k]} h</td>
              </tr>
            ))}
            <tr>
              <td>
                <b>Total</b>
              </td>
              <td className="num">42 h</td>
            </tr>
          </tbody>
        </table>
      </div>
    </>
  )
}

function Metodo() {
  return (
    <>
      <div className="grid2">
        <div className="panel">
          <h3>A. Matérias em fase de leitura</h3>
          <ul className="clean">
            <li>Registre a aula na aba Revisões no dia em que estudar. Ao terminar o PDF ou vídeo, preencha a conclusão.</li>
            <li>Intervalos: 7, 15, 30, 30 e 60 dias, cada um contado a partir da revisão anterior.</li>
            <li>Cada revisão é uma bateria de 30 a 45 min: questões do PDF ou caderno do TEC filtrado pelo assunto.</li>
            <li>As revisões do dia saem do primeiro bloco da própria matéria. Se passar de 2 baterias, use o bloco de Legislação.</li>
          </ul>
        </div>
        <div className="panel">
          <h3>B. Matérias finalizadas: cadernões no TEC</h3>
          <ul className="clean">
            <li>Um caderno por matéria com todo o edital. Bancas: CEBRASPE, FGV e FCC.</li>
            <li>Anos 2024 a 2026. Só amplie se o caderno tiver menos de 40 questões.</li>
            <li>Marque «Remover anuladas» e «Remover desatualizadas».</li>
            <li>
              Use «Tópico seguinte» (tecla <span className="mono">X</span>) a cada 5 a 10 questões.
            </li>
            <li>No domingo, gere no TEC o caderno com os erros da semana e refaça.</li>
          </ul>
        </div>
        <div className="panel">
          <h3>C. Material «ouro» (Word ou Anki)</h3>
          <ul className="clean">
            <li>Alimentado só por questões: nada de copiar o PDF.</li>
            <li>Pegadinhas de lei seca: a palavra trocada, o prazo alterado, a exceção esquecida.</li>
            <li>Jurisprudência e súmulas que a banca citou.</li>
            <li>Prints de questões erradas ou acertadas com dúvida, com uma linha dizendo por quê.</li>
          </ul>
        </div>
      </div>
      <div className="panel">
        <h3>Lei seca: como estudar</h3>
        <p>
          No CEBRASPE a pegadinha quase sempre está numa palavra da lei. Leia o texto legal antes e depois das questões e grife
          palavras de alcance: <i>sempre, nunca, exclusivamente, privativamente, poderá, deverá, salvo, independentemente</i>.
          Prazos e quóruns vão para uma tabela própria no material ouro.
        </p>
        {[
          ['CF/88', 'Arts. 1º a 17 (princípios, direitos e garantias, nacionalidade, políticos), 37 a 41 (Administração Pública e servidores) e art. 144, §2º (PRF). Leia os incisos do art. 5º em voz alta, em blocos de 10.'],
          ['CTB · Lei 9.503/97', 'Prioridade da Legislação da PRF. Comece por competências (arts. 20 e 21), normas de circulação, infrações e penalidades, medidas administrativas e crimes de trânsito. Monte tabela de infração × gravidade × medida.'],
          ['Lei 8.112/90', 'Provimento, vacância, direitos e vantagens, regime disciplinar e PAD. Prazos do PAD e penalidades por infração são cobrança certa.'],
          ['Lei 14.133/21', 'Princípios, agentes de contratação, modalidades, critérios de julgamento, contratação direta (dispensa × inexigibilidade) e valores atualizados por decreto.'],
          ['Lei 8.429/92', 'Estude já com a redação da Lei 14.230/21: exigência de dolo, tipos de ato (enriquecimento, dano ao erário, princípios), sanções e prescrição. Descarte questões anteriores a 2021 que contrariem a reforma.'],
          ['Ética', 'Decreto 1.171/94 (Código de Ética do Servidor Civil) e regras de conduta. Entra no ciclo secundário; leitura integral e questões.'],
        ].map(([t, txt]) => (
          <div className="law" key={t}>
            <b>{t}</b>
            <span>{txt}</span>
          </div>
        ))}
      </div>
    </>
  )
}

function OQueMaisCai() {
  const fmt = (p) => (p === 0.9 ? '<1%' : `${p.toFixed(p % 1 ? 2 : 0).replace('.', ',')}%`)
  return (
    <>
      <p>
        O cargo de Agente Administrativo teve só um concurso recente, em 2014 (60 questões, banca FUNCAB segundo a maioria das
        fontes), sem estatística de assuntos publicada. Por isso os números abaixo vêm das provas de Policial Rodoviário Federal
        (CESPE/CEBRASPE, 2013, 2018 e 2021) e do histórico do CEBRASPE na área policial. Só entram as disciplinas do plano.
      </p>

      <div className="block">
        <h3>Peso de cada disciplina na prova PRF 2021 (120 itens Certo/Errado)</h3>
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th>Disciplina</th>
                <th>Itens</th>
                <th>% da prova</th>
                <th>No seu plano</th>
              </tr>
            </thead>
            <tbody>
              {PESO.itens.map((r) => (
                <tr key={r.disciplina} className={r.no_plano ? 'mine' : 'other'}>
                  <td>{r.disciplina}</td>
                  <td className="num">{r.itens}</td>
                  <td className="num">{((r.itens / 120) * 100).toFixed(1).replace('.', ',')}%</td>
                  <td>{r.no_plano ? 'Sim' : 'Não'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="note">
          Fonte: Guia de Estudos PRF, Estratégia Concursos (out/2023). O Profissão Policial dá outros números para 2021 (Trânsito
          30, Português 18); as duas fontes concordam na ordem das primeiras.
        </p>
      </div>

      <p className="muted">
        A barra mostra a fatia do assunto dentro da disciplina; os 3 mais cobrados aparecem em barra escura. «Missão PRF» marca
        o tema que a fonte considera prioritário por ser ligado ao trabalho do órgão.
      </p>
      <div className="grid2">
        {INCIDENCIA.disciplinas.map((d) => {
          const max = Math.max(...d.assuntos.map((a) => a.pct)) || 1
          return (
            <div className="panel" key={d.disciplina}>
              <h3>
                {d.disciplina}
                <span className="q">{d.amostra}</span>
              </h3>
              <div className="ibars">
                {d.assuntos.map((a, i) => (
                  <div className={`ibar${i < 3 ? ' top' : ''}`} key={a.assunto}>
                    <span className="lbl">
                      {a.assunto}
                      {a.missao_prf && <em>Missão PRF</em>}
                    </span>
                    <div className="track">
                      <div className="fill" style={{ width: `${(a.pct / max) * 100}%` }} />
                    </div>
                    <span className="v">{fmt(a.pct)}</span>
                  </div>
                ))}
              </div>
              {d.observacao && <p className="src">{d.observacao}</p>}
              <div className="prf">
                <b>Na prova PRF 2018: </b>
                {d.prova_2018}
              </div>
            </div>
          )
        })}
      </div>

      <div className="panel">
        <h3>Arquivologia e Noções de Administração</h3>
        <p>
          Essas matérias não caem na prova de Policial e não há estatística da prova administrativa de 2014. Siga o edital
          inteiro e use os cadernos do TEC para descobrir o padrão da banca escolhida.
        </p>
        <p className="muted" style={{ margin: 0 }}>
          Sugestão sem base estatística: em Arquivologia, comece por gestão de documentos, teoria das três idades, classificação e
          tabela de temporalidade e protocolo. Em Administração, por funções administrativas, gestão de pessoas e gestão de
          materiais.
        </p>
      </div>

      <div className="panel sources">
        <h3>Fontes</h3>
        <ul className="clean">
          <li>
            Estratégia Concursos, <i>E-book de Análise das Matérias: PRF</i> (jan/2021).{' '}
            <a href="https://gratis.estrategiaconcursos.com.br/wp-content/uploads/2021/01/E-book_PRF_Analise_Materias.pdf" target="_blank" rel="noreferrer">PDF</a>
          </li>
          <li>
            Estratégia Concursos, <i>Guia de Estudos PRF para iniciantes</i> (out/2023).{' '}
            <a href="https://gratis.estrategiaconcursos.com.br/wp-content/uploads/2023/09/Guia-de-Estudos-PRF-para-INICIANTES-1.pdf" target="_blank" rel="noreferrer">PDF</a>
          </li>
          <li>
            Nova Concursos, análise da prova PRF 2018.{' '}
            <a href="https://www.novaconcursos.com.br/portal/noticias/concurso-prf-analise-prova/" target="_blank" rel="noreferrer">Página</a>
          </li>
          <li>
            Estratégia Concursos, estatística de cobrança para PRF (2018).{' '}
            <a href="https://www.estrategiaconcursos.com.br/blog/estatistica-de-cobranca-para-prf/" target="_blank" rel="noreferrer">Página</a>
          </li>
          <li>
            Profissão Policial, o que mais cai na prova da PRF.{' '}
            <a href="https://profissaopolicial.com.br/o-que-mais-cai-na-prova-da-prf/" target="_blank" rel="noreferrer">Página</a>
          </li>
          <li>
            Gran Cursos e Folha Qconcursos, PRF Administrativo (2014).{' '}
            <a href="https://blog.grancursosonline.com.br/concurso-prf-administrativo/" target="_blank" rel="noreferrer">Gran</a> ·{' '}
            <a href="https://folha.qconcursos.com/n/concurso-prf-administrativo-ministra-fala-sobre-edital-em-2027" target="_blank" rel="noreferrer">Folha Qconcursos</a>
          </li>
        </ul>
        <p className="note">Levantamento de 01/12/2026, sem edital publicado para o cargo administrativo.</p>
      </div>
    </>
  )
}
