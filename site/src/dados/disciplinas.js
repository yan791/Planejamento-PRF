// Matérias do plano (copiadas de original/dados/disciplinas.json e grade-semanal.json).
// h = horas/semana no ciclo inicial; h2 = horas/semana depois de migrar para o ciclo secundário.
export const DISC = {
  leg: { n: 'Legislação da PRF', s: 'CTB + normas', c: 'c-leg', h: 10, h2: 8 },
  dc: { n: 'Direito Constitucional', s: 'CF/88', c: 'c-dc', h: 7, h2: 6 },
  da: { n: 'Direito Administrativo', s: '8.112 · 14.133 · 8.429', c: 'c-da', h: 7, h2: 6 },
  pt: { n: 'Português', s: 'interpretação + gramática', c: 'c-pt', h: 6, h2: 5 },
  rl: { n: 'Raciocínio Lógico + Mat.', s: 'lógica + básica', c: 'c-rl', h: 6, h2: 5 },
  in: { n: 'Informática', s: 'questões', c: 'c-in', h: 6, h2: 4 },
  arq: { n: 'Arquivologia', s: '', c: 'c-arq', h: 0, h2: 3 },
  adm: { n: 'Noções de Administração', s: '', c: 'c-adm', h: 0, h2: 3 },
  et: { n: 'Ética no Serviço Público', s: '', c: 'c-et', h: 0, h2: 2 },
}

export const ORDEM = ['leg', 'dc', 'da', 'pt', 'rl', 'in', 'arq', 'adm', 'et']
export const INICIAIS = ['leg', 'dc', 'da', 'pt', 'rl', 'in']

export const DIAS_SEMANA = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom']

// Grade de referência do plano original: 7 dias × 6 blocos de 1 h.
export const GRADE = [
  ['leg', 'pt', 'dc', 'rl', 'da', 'in'],
  ['leg', 'rl', 'da', 'pt', 'dc', 'leg'],
  ['dc', 'in', 'leg', 'pt', 'da', 'rl'],
  ['leg', 'in', 'dc', 'rl', 'da', 'leg'],
  ['da', 'pt', 'leg', 'in', 'dc', 'rl'],
  ['leg', 'dc', 'pt', 'da', 'leg', 'in'],
  ['rl', 'in', 'da', 'dc', 'leg', 'pt'],
]

// Revisões espaçadas: dias depois da conclusão do PDF (intervalos 7, 15, 30, 30 e 60).
export const OFFS = [7, 22, 52, 82, 142]
export const ROTULOS_REV = ['7d', '15d', '30d', '30d', '60d']

export function nomeDisc(k) {
  return DISC[k]?.n ?? 'Sem matéria'
}
