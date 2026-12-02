# Planejamento PRF

Painel pessoal de horas líquidas de estudo para o concurso de Agente Administrativo da PRF.

**No ar:** https://yan791.github.io/Planejamento-PRF/

## O que tem

- **Painel** (tela inicial): cronômetro com Iniciar, Pausar/Retomar e Finalizar. O tempo em pausa não conta.
  Ao finalizar, a sessão entra no banco de horas. Várias sessões no mesmo dia são somadas.
  Mostra a meta do dia (4 h, ajustável), o total da semana, a média por dia, os dias na meta,
  o gráfico de horas (semana, 28 dias e 8 semanas), as horas por matéria e o histórico de sessões.
- **Revisões**: aulas com as 5 revisões espaçadas (D+7, D+22, D+52, D+82, D+142) e alertas.
- **Assuntos**: checklist dos assuntos por ordem de cobrança, com a cobertura ponderada.
- **Plano**: ciclo de matérias, grade semanal, método e o que mais cai na prova.

## Onde ficam os dados

No `localStorage` do navegador, na chave `planejamento-prf:v1`. Os dados continuam lá ao fechar o
navegador ou reiniciar o computador, mas valem só para aquele navegador e aquele endereço
(o localhost e o github.io guardam registros separados). Use **Exportar backup** e **Importar backup**,
no fim do Painel, para guardar uma cópia ou levar os dados de um endereço para o outro.

Uma sessão com menos de 1 minuto não é registrada. Uma sessão que passa da meia-noite conta no dia em que começou.

## Rodar no computador

```
cd site
npm install
npm run dev
```

O app abre em http://localhost:5173. Para publicar, basta enviar para o `main`: o GitHub Actions gera o app
e atualiza o branch `gh-pages`.

## Estrutura

```
site/src/App.jsx                  abas (Painel, Revisões, Assuntos, Plano)
site/src/lib/armazem.js           estado, localStorage, cronômetro, backup
site/src/lib/estatisticas.js      somas por dia, semana e matéria
site/src/lib/revisoes.js          regras das revisões
site/src/componentes/             cronômetro, meta, indicadores, gráfico, histórico
site/src/paginas/                 Painel, Revisões, Assuntos, Plano
site/src/dados/                   matérias e estatísticas da prova
original/                         plano de estudos original (HTML e dados), usado como base
```
