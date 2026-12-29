import { config } from "../config";
import {
  read,
  save,
  record,
  historyLog,
  today,
  activity,
} from "../studio/storage";
import { offset, weekOf, roundToday } from "../studio/rhythm";

const bank = [
  [
    "Muitos leem o mesmo produto. Quem evita consultas repetidas?",
    "Cache",
    "Fila",
    "Worker",
    "O cache reaproveita uma resposta recente.",
  ],
  [
    "Mil pedidos chegam juntos. Onde esperar por processamento?",
    "Fila",
    "Token",
    "Índice",
    "A fila guarda trabalho para os consumidores.",
  ],
  [
    "Quem retira tarefas da fila e executa em segundo plano?",
    "Worker",
    "Cache",
    "DNS",
    "O worker processa as tarefas fora da requisição.",
  ],
  [
    "Três servidores livres. Quem distribui o tráfego?",
    "Balanceador",
    "Banco",
    "Token",
    "O balanceador reparte requisições entre instâncias.",
  ],
  [
    "Onde gravar pedidos para sobreviver a um reinício?",
    "Banco",
    "Cache",
    "Gateway",
    "O banco persistente mantém os pedidos gravados.",
  ],
  [
    "Como acelerar buscas por e-mail sem varrer a tabela?",
    "Índice",
    "Fila",
    "Worker",
    "Um índice ajuda a encontrar a linha diretamente.",
  ],
  [
    "Imagens pesadas e usuários distantes. Quem entrega perto deles?",
    "CDN",
    "Banco",
    "Timeout",
    "A CDN mantém cópias em pontos próximos.",
  ],
  [
    "Uma API travou. Quem limita o tempo de espera?",
    "Timeout",
    "Token",
    "Cache",
    "O timeout encerra a espera ao atingir o limite.",
  ],
  [
    "Quem traduz um domínio para um endereço IP?",
    "DNS",
    "Fila",
    "Worker",
    "O DNS resolve nomes de domínio.",
  ],
  [
    "Quem recebe chamadas e as encaminha para vários serviços?",
    "Gateway",
    "Banco",
    "Índice",
    "O gateway é a porta de entrada das APIs.",
  ],
  [
    "Como representar uma sessão em uma chamada autenticada?",
    "Token",
    "Fila",
    "CDN",
    "O servidor valida o token antes de aceitar a chamada.",
  ],
  [
    "Como acompanhar a latência p95 de uma API?",
    "Métricas",
    "Cache",
    "DNS",
    "O p95 mostra o tempo que cobre 95% das medições.",
  ],
  [
    "Como avisar vários serviços de que a compra foi paga?",
    "Eventos",
    "Índice",
    "Timeout",
    "Cada interessado pode assinar o evento de pagamento.",
  ],
  [
    "Como aliviar leituras no banco principal usando outra cópia?",
    "Réplica",
    "Gateway",
    "Token",
    "Uma réplica de leitura recebe cópias dos dados.",
  ],
  [
    "Qual interface o app chama para consultar o saldo?",
    "API",
    "Worker",
    "Índice",
    "A API expõe operações ao aplicativo.",
  ],
  [
    "Em qual serviço validar o cancelamento da compra?",
    "Pedidos",
    "CDN",
    "DNS",
    "O serviço de pedidos conhece as regras de cancelamento.",
  ],
  [
    "Como salvar o carrinho mesmo depois que o cache expirar?",
    "Banco",
    "Gateway",
    "Métricas",
    "Dados duráveis precisam de armazenamento persistente.",
  ],
  [
    "O frete oscila. O checkout deve esperar no máximo 2 s. O que usar?",
    "Timeout",
    "Índice",
    "Réplica",
    "Um prazo evita que a chamada espere indefinidamente.",
  ],
  [
    "Onde guardar o resultado de um cálculo por 30 segundos?",
    "Cache",
    "DNS",
    "Balanceador",
    "Configure a validade do cache para 30 segundos.",
  ],
  [
    "Que componente pode acumular tarefas enquanto o consumidor para?",
    "Fila",
    "Timeout",
    "Índice",
    "A fila retém mensagens até o processamento.",
  ],
  [
    "Quem pode gerar PDFs sem prender a tela do usuário?",
    "Worker",
    "Token",
    "CDN",
    "Um worker gera o arquivo em segundo plano.",
  ],
  [
    "Como descobrir quantas respostas falham por minuto?",
    "Métricas",
    "Réplica",
    "Índice",
    "Conte as falhas por intervalo de tempo.",
  ],
  [
    "Como achar um pedido pelo código sem ler todas as linhas?",
    "Índice",
    "DNS",
    "Token",
    "Um índice no código reduz a busca.",
  ],
  [
    "Um servidor caiu. Quem desvia tráfego para os saudáveis?",
    "Balanceador",
    "Fila",
    "Banco",
    "O balanceador usa verificações de saúde.",
  ],
  [
    "Quem distribui segmentos de vídeo em várias regiões?",
    "CDN",
    "Worker",
    "Índice",
    "Uma CDN aproxima o conteúdo dos espectadores.",
  ],
  [
    "Qual componente pode centralizar limites de chamadas por cliente?",
    "Gateway",
    "DNS",
    "Réplica",
    "Um gateway pode aplicar limites antes do serviço.",
  ],
  [
    "O emissor não conhece os assinantes. Como anunciar uma mudança?",
    "Eventos",
    "Token",
    "Timeout",
    "Um evento descreve algo que aconteceu.",
  ],
  [
    "Uma cópia atrasada exibe o saldo antigo. Qual é ela?",
    "Réplica",
    "API",
    "Fila",
    "A replicação assíncrona pode atrasar as leituras.",
  ],
  [
    "O domínio mudou de IP. Onde atualizar o registro A?",
    "DNS",
    "Worker",
    "CDN",
    "O registro A associa o nome a um endereço IPv4.",
  ],
  [
    "Qual credencial costuma seguir no cabeçalho Bearer?",
    "Token",
    "Índice",
    "Cache",
    "O token de acesso acompanha a chamada.",
  ],
];
type Card = { label: string; choices: string[]; answer: number; why: string };
export type GameDay = {
  day: string;
  cards: Card[];
  answers: number[];
  index: number;
  done: boolean;
};
type Due = Record<string, { due: string; level: number }>;
export function dailyState(day: string): GameDay {
  const state = read<GameDay | null>("mini", null);
  if (state?.day === day) return state;
  const previous = roundToday(day);
  const old = previous?.answers ?? [];
  const cards: Card[] = [];
  for (const q of previous?.questions.slice(0, old.length) ?? [])
    cards.push({
      label: q.a + " · " + q.b,
      choices: ["Não combinam", "Combinam"],
      answer: Number(q.match),
      why: q.why,
    });
  const due = read<Due>("mini-due", {});
  const seed = Date.parse(day) / 86400000;
  const rotate = bank.map((_, i) => bank[(seed * 7 + i) % bank.length]);
  const ready = rotate
    .filter((q) => due[q[0]]?.due <= day)
    .sort((a, b) => due[a[0]].due.localeCompare(due[b[0]].due));
  const fresh = rotate.filter((q) => !due[q[0]]);
  const later = rotate
    .filter((q) => due[q[0]]?.due > day)
    .sort((a, b) => due[a[0]].due.localeCompare(due[b[0]].due));
  const order = [...ready.slice(0, 2), ...fresh, ...ready.slice(2), ...later];
  for (const [label, correct, b, c, why] of order) {
    if (cards.length >= config.roundSize) break;
    const choices = [b, c];
    const answer = Math.floor(Math.random() * 3);
    choices.splice(answer, 0, correct);
    cards.push({ label, choices, answer, why });
  }
  const done =
    !!previous?.finished ||
    historyLog().some((r) => r.id === "sprint" && r.date === day);
  return {
    day,
    cards,
    answers: old.map(Number),
    index: Math.min(old.length, 2),
    done,
  };
}
export function persist(state: GameDay) {
  if (today() !== state.day) return;
  const saved = read<GameDay | null>("mini", null);
  if (
    saved?.day === state.day &&
    (saved.done || state.answers.length < saved.answers.length)
  )
    return;
  save("mini", state);
  if (!state.done) return;
  const due = read<Due>("mini-due", {});
  let score = 0;
  state.cards.forEach((q, i) => {
    const right = q.answer === state.answers[i];
    if (right) score++;
    const level = right
      ? Math.min((due[q.label]?.level ?? 0) + 1, config.intervals.length - 1)
      : 0;
    due[q.label] = { due: offset(state.day, config.intervals[level]), level };
  });
  save("mini-due", due);
  if (!historyLog().some((r) => r.id === "sprint" && r.date === state.day))
    record({
      date: state.day,
      id: "sprint",
      title: "Desafio diário",
      score,
      total: config.roundSize,
      seconds: 0,
    });
}
export function rhythm(day: string) {
  const days = new Set([
    ...activity(),
    ...historyLog()
      .filter((r) => r.id === "sprint")
      .map((r) => r.date),
  ]);
  let length = 0;
  let current = days.has(day) ? day : offset(day, -1);
  while (days.has(current)) {
    length++;
    current = offset(current, -1);
  }
  return { length, days, week: weekOf(day) };
}
