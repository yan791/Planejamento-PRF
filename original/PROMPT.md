# Prompt para o agente

Copie o texto abaixo da linha e envie ao agente junto com o conteúdo deste zip.

---

Você vai assumir a manutenção de um plano de estudos interativo para o concurso de **Agente Administrativo da Polícia Rodoviária Federal (PRF)**, nível médio, em fase pré-edital. O plano já existe e funciona. Seu trabalho é manter a mesma estrutura, os mesmos dados e o mesmo comportamento, e fazer as mudanças que eu pedir a partir daqui.

## O que está no pacote

| Arquivo | Para que serve |
|---|---|
| `plano-prf.html` | A página completa. Abre direto no navegador, sem servidor. Os registros ficam no `localStorage` do navegador. |
| `fonte/plano-prf.artifact.html` | A mesma página na versão original, feita para rodar no claude.ai, onde os registros ficam num banco da plataforma (`window.claude.use("db")`). Use só como referência. |
| `dados/*.json` | Os dados que a página exibe, separados do código. São a fonte de verdade: não refaça a pesquisa, use estes números. |
| `README.md` | Estrutura da página, modelo de dados e regras de cálculo. |

Leia o `README.md` e os JSON antes de mudar qualquer coisa.

## Parâmetros do plano (não mude sem eu pedir)

- **Carga:** 6 h por dia, 7 dias por semana, 42 h por semana.
- **Banca de referência:** CEBRASPE (Certo/Errado). FGV e FCC como apoio.
- **Ciclo inicial, 42 h:** Legislação da PRF (CTB e normas) 10 h, Direito Constitucional 7, Direito Administrativo 7, Português 6, Raciocínio Lógico + Matemática 6, Informática 6.
- **Ciclo secundário, ainda 42 h:** entram Arquivologia 3 h, Noções de Administração 3 h e Ética 2 h. Legislação cai para 8, Constitucional para 6, Administrativo para 6, Português para 5, Raciocínio Lógico para 5 e Informática para 4.
- **Quando migrar:** três critérios ao mesmo tempo: pelo menos 60% das aulas iniciais concluídas, 70% ou mais de acertos no TEC em Constitucional, Administrativo e Legislação, e nenhuma revisão atrasada há mais de uma semana.
- **Revisões espaçadas:** intervalos de 7, 15, 30, 30 e 60 dias, cada um contado a partir da revisão anterior. Na prática, D+7, D+22, D+52, D+82 e D+142 a partir da conclusão do PDF.
- **TEC Concursos, matéria finalizada:** um cadernão por matéria com bancas CEBRASPE, FGV e FCC e anos 2024 a 2026. Só amplie os anos se o caderno tiver menos de 40 questões. Marque «Remover anuladas» e «Remover desatualizadas» e use «Tópico seguinte» (tecla X) a cada 5 a 10 questões.

## Abas da página

1. **Plano:** parâmetros, ciclos com barras de horas, revisão ativa e TEC, material próprio, como estudar cada lei seca (CF/88, CTB, Lei 8.112/90, Lei 14.133/21, Lei 8.429/92 com a Lei 14.230/21, Decreto 1.171/94) e os critérios de migração.
2. **O que mais cai:** peso de cada disciplina na prova PRF 2021 e o ranking de assuntos por disciplina, com a fonte e a amostra de cada número.
3. **Assuntos:** a lista de assuntos de cada disciplina em ordem de cobrança, com uma caixa para marcar o que já foi estudado e a cobertura ponderada.
4. **Semana:** a grade de 7 dias × 6 blocos de 1 h e os totais por matéria.
5. **Revisões:** o cadastro de aulas, com as 5 datas de revisão calculadas, a % de acertos no TEC, o status e os alertas.
6. **Caderno de erros:** um registro por semana com as questões erradas no TEC.

As regras de cada aba (status, alertas, cobertura) estão no `README.md`. Mantenha todas.

## Cuidados com os dados

- O cargo de Agente Administrativo teve só um concurso recente, em 2014: 60 questões de múltipla escolha. A maioria das fontes diz que a banca foi a FUNCAB, e não há estatística de assuntos publicada dessa prova. Por isso a aba «O que mais cai» usa os 3 últimos editais da PRF, todos do cargo de **Policial** (CESPE/CEBRASPE, 2013, 2018 e 2021), e levantamentos do CEBRASPE na área policial.
- A estatística por assunto só existe para a prova de 2018 e para as amostras do CEBRASPE na área policial. De 2021 há apenas a contagem por disciplina, e as fontes divergem nela: o Estratégia dá Trânsito 40 e Português 20, o Profissão Policial dá 30 e 18. De 2013 não há dado.
- Arquivologia, Noções de Administração, Licitações, Improbidade e a parte de lógica de Raciocínio Lógico **não têm estatística**. A ordem desses assuntos é uma sugestão e deve continuar marcada como «s/ estatística».
- Não invente percentuais. Se achar uma fonte nova, mostre a fonte e me pergunte antes de trocar os números.

## Como trabalhar

- Escreva tudo em português do Brasil.
- Mantenha a página num arquivo HTML só, sem build. Ela deve funcionar em tela de celular, com tema claro e escuro.
- Para guardar os registros, use o que o seu ambiente oferecer: o `localStorage` do pacote, um arquivo ou um banco. A interface de dados usada pela página está descrita no `README.md` (coleções `aulas`, `erros` e `assuntos`).
- Antes de entregar uma mudança, abra a página e confira se as abas carregam, se uma aula pode ser adicionada e marcada e se um assunto pode ser marcado e desmarcado.
- Ainda não há registros salvos: a página começa vazia.

Comece me dizendo, em poucas linhas, o que entendeu da estrutura e se encontrou alguma inconsistência nos arquivos.
