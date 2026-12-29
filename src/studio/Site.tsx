import { historyLog } from "./storage";
import { roundToday } from "./rhythm";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock3,
  Menu,
  Plus,
  X,
  Layers3,
  Mail,
  Copy,
  Play,
  PanelsTopLeft,
  ChartNoAxesCombined,
  BookOpen,
} from "lucide-react";
import { useRef, useState } from "react";
import { cases } from "./cases";
import { Stack } from "./Stack";

export function Brand() {
  return (
    <a className="ap-brand" href="#inicio">
      <Layers3 size={32} strokeWidth={2.6} />
      ArchPull
    </a>
  );
}
const offers = [
  {
    name: "Gratuito",
    price: "0",
    period: "para sempre",
    features: [
      "6 simulados com correção guiada",
      "15 temas de flashcards",
      "Desafio diário e revisão espaçada",
      "Editor de diagramas e histórico",
    ],
  },
  {
    name: "Vitalício",
    price: "99,90",
    period: "pagamento único",
    features: [
      "Tudo do gratuito",
      "5 desafios extras comentados",
      "3 avaliações por IA no total",
      "Acesso à edição adquirida",
    ],
  },
  {
    name: "Pro",
    price: "29,90",
    period: "por mês",
    features: [
      "Tudo do gratuito",
      "Novos casos a cada mês",
      "Plano de treino mensal",
    ],
  },
  {
    name: "Premium",
    price: "49,90",
    period: "por mês",
    features: [
      "Tudo do Pro",
      "Simulados avançados",
      "3 avaliações por IA ao mês",
    ],
  },
];
function Plans() {
  const [plan, set] = useState(offers[1]);
  const [status, msg] = useState("");
  const modal = useRef<HTMLDialogElement>(null);
  const email = "andrendarcie@gmail.com";
  return (
    <section id="planos" className="ap-wrap ap-section">
      <div className="ap-tag">Planos</div>
      <h2>Comece de graça.</h2>
      <p>
        Os planos pagos estão em pré-lançamento. Valores previstos em reais, sem
        cobrança agora.
      </p>
      <div className="ap-prices">
        {offers.map((o, i) => (
          <article key={o.name} className={i === 1 ? "ap-special" : ""}>
            <h3>{o.name}</h3>
            <strong>R$ {o.price}</strong>
            <small>{o.period}</small>
            <ul>
              {o.features.map((f) => (
                <li key={f}>
                  <Check size={16} />
                  {f}
                </li>
              ))}
            </ul>
            {i === 0 ? (
              <a className="ap-btn" href="#painel">
                Começar agora
              </a>
            ) : (
              <button
                className={i === 1 ? "ap-btn blue" : "ap-btn"}
                onClick={() => {
                  set(o);
                  msg("");
                  modal.current?.showModal();
                }}
              >
                Tenho interesse <ArrowUpRight />
              </button>
            )}
          </article>
        ))}
      </div>
      <dialog ref={modal} className="ap-dialog">
        <button
          className="ap-icon"
          aria-label="Fechar"
          onClick={() => modal.current?.close()}
        >
          <X />
        </button>
        <div className="ap-tag">Pré-lançamento</div>
        <h2>{plan.name}</h2>
        <p>
          R$ {plan.price} · {plan.period}
        </p>
        <p>
          Envie seu interesse ao André para receber novidades. A mensagem abre
          no seu aplicativo de e-mail. Nenhuma assinatura será criada.
        </p>
        <a
          href={`mailto:${email}?subject=${encodeURIComponent("ArchPull — " + plan.name)}&body=${encodeURIComponent("Tenho interesse no plano " + plan.name + " por R$ " + plan.price + ". Quero receber notícias do lançamento.")}`}
          className="ap-btn blue"
        >
          <Mail /> Preparar e-mail
        </a>
        <button
          className="ap-btn"
          onClick={() => {
            if (!navigator.clipboard) {
              msg(email);
              return;
            }
            void navigator.clipboard
              .writeText(email)
              .then(() => msg("Endereço copiado"))
              .catch(() => msg(email));
          }}
        >
          <Copy />
          Copiar contato
        </button>
        <p role="status">{status || email}</p>
      </dialog>
    </section>
  );
}
const faq = [
  [
    "Preciso criar uma conta?",
    "Você pode começar sem cadastro. Histórico, rascunhos e diagramas ficam neste navegador. Limpar os dados do site remove esse progresso. Exporte seu relatório no painel para guardar os resultados.",
  ],
  [
    "Como funciona a correção?",
    "Cada simulado apresenta quatro decisões técnicas. A correção compara suas escolhas com critérios do caso e explica as consequências. As notas livres são para sua revisão. A avaliação por IA ainda não está disponível.",
  ],
  [
    "O que acontece quando o tempo acaba?",
    "O relógio é uma referência para a entrevista. Você pode continuar e concluir no seu ritmo.",
  ],
  [
    "Posso comprar um plano agora?",
    "O gratuito já está disponível. Os demais são propostas em validação. Você pode manifestar interesse por e-mail, sem compromisso ou cobrança.",
  ],
];
export function Site() {
  const returning = !!historyLog().length || !!roundToday();
  const trained = roundToday()?.finished;
  const [open, show] = useState(false);
  return (
    <div className="ap-site">
      <header>
        <div className="ap-wrap">
          <Brand />
          <nav className={open ? "open" : ""} onClick={() => show(false)}>
            <a href="#plataforma">Plataforma</a>
            <a href="#simulados">Simulados</a>
            <a href="#planos">Planos</a>
            <a href="#faq">Dúvidas</a>
          </nav>
          <a href="#painel" className="ap-btn dark">
            Abrir app <ArrowUpRight />
          </a>
          <button
            className="ap-icon ap-mobile"
            aria-expanded={open}
            aria-label="Menu"
            onClick={() => show(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <main>
        <div className="ap-hero">
          <div className="ap-wrap">
            <div className="ap-intro">
              <div className="ap-tag">
                <span />
                Treino para entrevistas técnicas
              </div>
              <h1>
                System Design
                <br />
                <em>na prática.</em>
              </h1>
              <p>
                Treine decisões de arquitetura, desenhe soluções e descubra o
                que melhorar antes da sua próxima entrevista.
              </p>
              <div className="ap-actions">
                <a
                  className="ap-btn blue"
                  href={
                    returning
                      ? trained
                        ? "#painel"
                        : "#desafio"
                      : "#caso/pedidos"
                  }
                >
                  {returning
                    ? trained
                      ? "Meu painel"
                      : "Desafio do dia"
                    : "Fazer diagnóstico"}{" "}
                  <ArrowRight />
                </a>
                <a
                  className="ap-btn"
                  href={returning ? "#simulados" : "#desafio"}
                >
                  <Play size={16} />{" "}
                  {returning ? "Ver simulados" : "Desafio do dia"}
                </a>
              </div>
              <div className="ap-fine">
                <Clock3 size={15} />
                {returning
                  ? trained
                    ? "Treino concluído"
                    : "2 minutos"
                  : "Diagnóstico de 15 min"}{" "}
                <b>·</b> Gratuito <b>·</b> Sem cadastro
              </div>
            </div>
            <Stack />
          </div>
        </div>
        <section className="ap-tint" id="simulados">
          <div className="ap-wrap ap-section">
            <div className="ap-tag">Simulados</div>
            <div className="ap-row">
              <h2>Escolha seu desafio.</h2>
              <a className="ap-link" href="#catalogo">
                Ver todos os simulados <ArrowRight />
              </a>
            </div>
            <CaseList limit={3} />
          </div>
        </section>
        <section className="ap-wrap ap-section" id="plataforma">
          <div className="ap-tag">Plataforma</div>
          <h2>Da ideia à entrevista.</h2>
          <div className="ap-trio">
            {(
              [
                [
                  PanelsTopLeft,
                  "Desenhe a arquitetura",
                  "Conecte serviços, filas e bancos em um diagrama que você pode exportar.",
                  "editor",
                ],
                [
                  BookOpen,
                  "Pratique com cartões",
                  "Estude os conceitos de cada tema e retome os pares que errou.",
                  "biblioteca",
                ],
                [
                  ChartNoAxesCombined,
                  "Acompanhe sua evolução",
                  "Veja as decisões que acertou e monte sua próxima sessão com base nos erros.",
                  "progresso",
                ],
              ] as const
            ).map(([Icon, name, desc, path]) => (
              <a key={String(path)} href={"#" + path}>
                <Icon size={30} />
                <h3>
                  {String(name)} <ArrowUpRight size={18} />
                </h3>
                <p>{String(desc)}</p>
              </a>
            ))}
          </div>
        </section>
        <Plans />
        <section id="faq" className="ap-wrap ap-section">
          <h2>Perguntas frequentes</h2>
          {faq.map(([q, a]) => (
            <details key={q}>
              <summary>
                {q}
                <Plus />
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </section>
      </main>
      <footer className="ap-wrap">
        <Brand />
        <a href="https://andredarcie.github.io/">André Darcie ↗</a>
        <a href="#inicio">Voltar ao topo</a>
      </footer>
    </div>
  );
}

export function CaseList({
  limit,
  done = [],
}: {
  limit?: number;
  done?: string[];
}) {
  return (
    <div className="ap-grid">
      {cases
        .slice(0, limit)
        .map(({ id, title, icon: Icon, brief, level }, i) => (
          <a href={"#caso/" + id} key={id} className="ap-case">
            <div className="ap-row">
              <span className={`ap-badge c${i % 3}`}>
                <Icon />
              </span>
              <small>{done.includes(id) ? "Concluído" : level}</small>
            </div>
            <h3>{title}</h3>
            <p>{brief}</p>
            <div className="ap-row">
              <small>
                <Clock3 size={15} /> 15 min · 4 decisões
              </small>
              <ArrowUpRight />
            </div>
          </a>
        ))}
    </div>
  );
}
