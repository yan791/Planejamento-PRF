# Plano de Estudos · Agente Administrativo PRF

Página única em HTML com o plano de estudos, a grade semanal, as estatísticas de cobrança e três registros interativos: aulas com revisões, caderno de erros e checklist de assuntos.

## Como abrir

Abra `plano-prf.html` no navegador. Não precisa de servidor nem de instalação; só as fontes vêm do Google Fonts e, sem internet, a página usa as fontes do sistema.

Os registros ficam no `localStorage` do navegador, na chave `plano-prf-db`. Eles valem só para aquele navegador e aquele computador. Limpar os dados do site apaga os registros.

## Arquivos

```
plano-prf.html                    página pronta para uso local
fonte/plano-prf.artifact.html     versão original do claude.ai (referência)
dados/disciplinas.json            9 disciplinas, horas nos dois ciclos e cores
dados/grade-semanal.json          7 dias × 6 blocos de 1 h
dados/revisoes.json               intervalos das revisões e janela do alerta
dados/peso-prova-prf-2021.json    itens por disciplina na prova PRF 2021
dados/incidencia-por-assunto.json ranking de assuntos por disciplina, com fontes
dados/checklist-assuntos.json     ordem final da aba Assuntos
PROMPT.md                         instrução para o agente que vai manter o plano
```

Os dados também estão embutidos no script da página: `DISC`, `WEEK`, `OFFS`, `P21`, `D` e `CK_DEF`. Os JSON são uma cópia extraída desses objetos. Ao mudar um número, mude nos dois lugares.

## Diferença entre as duas versões do HTML

As duas têm o mesmo conteúdo. A versão `fonte/` chama `window.claude.use("db")`, que só existe no claude.ai. A versão da raiz traz antes um script curto que cria esse mesmo `window.claude.use("db")` gravando no `localStorage`. Para trocar o armazenamento, basta reescrever esse script mantendo a interface abaixo.

## Interface de dados

```
db.collection(nome).add(objeto)            → Promise<ref>   cria com id gerado
db.collection(nome).doc(id).set(objeto)    → Promise        substitui
db.collection(nome).doc(id).update(campos) → Promise        mescla; falha se não existir
db.collection(nome).doc(id).delete()       → Promise
db.collection(nome).onSnapshot(fn)         → cancelar()     fn({docs:[{id, data()}], metadata:{fromCache:false}})
```

### Coleção `aulas`

| Campo | Tipo | Significado |
|---|---|---|
| `disc` | texto | chave da disciplina (`leg`, `dc`, `da`, `pt`, `rl`, `in`, `arq`, `adm`, `et`) |
| `assunto` | texto | nome da aula ou assunto |
| `realizacao` | `AAAA-MM-DD` | último dia em que estudou o assunto (obrigatório) |
| `conclusao` | `AAAA-MM-DD` ou `null` | conclusão do PDF; `null` = em andamento |
| `revs` | lista de 5 | data em que cada revisão foi feita, ou `null` |
| `pct` | número ou `null` | % de acertos no TEC |
| `criado` | ISO 8601 | data de criação |

### Coleção `erros`

`semana` (`AAAA-MM-DD`), `disc`, `qtd` (questões erradas), `pct` (% ao refazer ou `null`), `caderno` (nome no TEC), `obs` (a pegadinha), `criado`.

### Coleção `assuntos`

O id do documento é `<chave da disciplina>--<nome do assunto em minúsculas, sem acento, com hífens>`, limitado a 60 caracteres depois do `--`. O documento só existe quando o assunto está marcado: `{feito: true, data: "AAAA-MM-DD"}`. Desmarcar apaga o documento. Mudar o nome de um assunto muda o id e perde a marcação.

## Regras de cálculo

**Datas de revisão.** Revisão *n* = conclusão + `[7, 22, 52, 82, 142][n]` dias. Sem conclusão, não há datas e as caixas ficam desativadas.

**Status de uma aula**, olhando a primeira revisão ainda não feita:

| Situação | Selo |
|---|---|
| sem conclusão | Em andamento (laranja) |
| todas as revisões feitas | Concluída (verde) |
| venceu antes de hoje | Atrasada · Rev n (vermelho) |
| vence hoje | Hoje · Rev n (âmbar) |
| vence em 1 a 3 dias | Em N dias · Rev n (azul) |
| vence depois | Em dia · dd/mm (neutro) |

**Alertas.** O número na aba Revisões conta as atrasadas e as de hoje: fica vermelho se houver atrasada e âmbar se houver só as de hoje. A faixa no topo aparece em todas as abas quando há revisão atrasada, de hoje ou dos próximos 3 dias. Ela lista até 6 itens, das atrasadas para as de hoje, e tem a cor do caso mais grave.

**Ordenação por urgência.** Atrasadas (a mais antiga primeiro), depois as de hoje, as dos próximos 3 dias, as em dia (por data), as em andamento e por fim as concluídas.

**Cobertura na aba Assuntos.** Soma dos % dos assuntos marcados dividida pela soma dos % de todos os assuntos com estatística da disciplina. Assuntos sem estatística contam só na quantidade. A «cobertura média» é a média simples das disciplinas que têm estatística.

## Fontes dos números

- Estratégia Concursos, *E-book de Análise das Matérias: PRF* (jan/2021): rankings de assunto do CEBRASPE na área policial.
  https://gratis.estrategiaconcursos.com.br/wp-content/uploads/2021/01/E-book_PRF_Analise_Materias.pdf
- Estratégia Concursos, *Guia de Estudos PRF para iniciantes* (out/2023): itens por disciplina em 2021.
  https://gratis.estrategiaconcursos.com.br/wp-content/uploads/2023/09/Guia-de-Estudos-PRF-para-INICIANTES-1.pdf
- Nova Concursos, análise da prova PRF 2018: https://www.novaconcursos.com.br/portal/noticias/concurso-prf-analise-prova/
- Estratégia Concursos, estatística de cobrança PRF (2018): https://www.estrategiaconcursos.com.br/blog/estatistica-de-cobranca-para-prf/
- Profissão Policial, o que mais cai na PRF (contagem de 2021 diferente): https://profissaopolicial.com.br/o-que-mais-cai-na-prova-da-prf/
- Gran Cursos e Folha Qconcursos, PRF Administrativo (2014, 60 questões, FUNCAB):
  https://blog.grancursosonline.com.br/concurso-prf-administrativo/ ·
  https://folha.qconcursos.com/n/concurso-prf-administrativo-ministra-fala-sobre-edital-em-2027

Levantamento feito em 01/12/2026. Naquela data não havia edital publicado para o cargo administrativo.
