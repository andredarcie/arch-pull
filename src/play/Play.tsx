import { cue, toggle, settings } from "./sound";
import { useEffect, useState } from "react";
import {
  Music,
  Volume2,
  VolumeX,
  ArrowLeft,
  ArrowRight,
  Check,
  Flame,
  Layers3,
  Star,
  X,
  Swords,
  Zap,
} from "lucide-react";
import { today, historyLog } from "../studio/storage";
import { dailyState, persist, rhythm } from "./challenge";
import { Machine, Robot, Scene } from "./Art";
import { Arena } from "./Arena";
import "./play.css";

function Week({ day }: { day: string }) {
  const { week, days } = rhythm(day);
  return (
    <div className="week">
      {week.map((date, i) => (
        <div
          key={date}
          className={days.has(date) ? "active" : ""}
          aria-current={day === date ? "date" : undefined}
        >
          <span>{["S", "T", "Q", "Q", "S", "S", "D"][i]}</span>
          <b>{days.has(date) ? <Check size={16} /> : Number(date.slice(-2))}</b>
        </div>
      ))}
    </div>
  );
}

function Challenge({ day, notify }: { day: string; notify: () => void }) {
  const [state, set] = useState(() => dailyState(day));
  useEffect(() => {
    if (!state.done && state.answers.length === 0) persist(state);
  }, [state]);
  const { cards, answers, done, index } = state;
  const card = cards[index];
  const picked = answers[index];
  const right = picked === card.answer;
  const score =
    (done
      ? historyLog().find((h) => h.id === "sprint" && h.date === day)?.score
      : undefined) ?? cards.filter((q, i) => q.answer === answers[i]).length;
  if (done)
    return (
      <main className="finish">
        <Robot happy />
        <div className="stars">
          {[0, 1, 2].map((i) => (
            <Star
              key={i}
              fill={i < score ? "#ff5825" : "#e0e2dc"}
              color={i < score ? "#191b1b" : "#a1a6a2"}
              size={46}
            />
          ))}
        </div>
        <h1>Desafio concluído!</h1>
        <p>{score} de 3 acertos · Amanhã tem mais.</p>
        <Week day={day} />
        <a className="push blue" href="#inicio">
          Voltar ao início
        </a>
      </main>
    );
  function answer(i: number) {
    if (picked !== undefined) return;
    cue(i === card.answer ? "correct" : "wrong");
    const next = { ...state, answers: [...answers, i] };
    persist(next);
    set(next);
  }
  function advance() {
    const next =
      index === cards.length - 1
        ? { ...state, done: true }
        : { ...state, index: index + 1 };
    persist(next);
    set(next);
    cue(next.done ? "complete" : "tap");
    if (next.done) notify();
    window.scrollTo(0, 0);
  }
  return (
    <main className="quiz">
      <div className="steps">
        {cards.map((q, i) => (
          <i
            key={q.label}
            className={
              answers[i] === undefined
                ? i === index
                  ? "current"
                  : ""
                : answers[i] === q.answer
                  ? "hit"
                  : "miss"
            }
          />
        ))}
        <b>{index + 1}/3</b>
      </div>
      <div className="ask">
        <Robot happy={picked !== undefined && right} />
        <h1>{card.label}</h1>
      </div>
      <div className="options">
        {card.choices.map((name, i) => (
          <button
            key={name}
            aria-pressed={i === picked}
            disabled={picked !== undefined}
            onClick={() => answer(i)}
            className={
              picked === undefined
                ? ""
                : i === card.answer
                  ? "valid"
                  : i === picked
                    ? "wrong"
                    : "dim"
            }
          >
            <Machine name={name} />
            <span>{name}</span>
            {picked !== undefined &&
              (i === card.answer ? <Check /> : i === picked ? <X /> : null)}
          </button>
        ))}
      </div>
      {picked === undefined ? (
        <p className="instruction">Toque na melhor solução</p>
      ) : (
        <div aria-live="polite" className={"verdict " + (right ? "yes" : "no")}>
          <div>
            <b>{right ? "Acertou!" : "É " + card.choices[card.answer] + "!"}</b>
            <p>{card.why}</p>
          </div>
          <button className="push blue" onClick={advance}>
            {index === 2 ? "Concluir" : "Continuar"}
            <ArrowRight />
          </button>
        </div>
      )}
    </main>
  );
}
export function Play() {
  const [, refresh] = useState(0);
  const [day, change] = useState(today);
  const [route, go] = useState(location.hash);
  const [storageError, warn] = useState(false);
  useEffect(() => {
    const sync = () => change(today());
    const nav = () => {
      sync();
      go(location.hash);
      window.scrollTo(0, 0);
    };
    const error = () => warn(true);
    const id = setInterval(sync, 10000);
    window.addEventListener("focus", sync);
    window.addEventListener("hashchange", nav);
    window.addEventListener("ap-storage-error", error);
    return () => {
      clearInterval(id);
      window.removeEventListener("focus", sync);
      window.removeEventListener("hashchange", nav);
      window.removeEventListener("ap-storage-error", error);
    };
  }, []);
  const daily = ["#diario", "#desafio"].includes(route),
    arena = route === "#arena";
  const { length } = rhythm(day);
  const round = dailyState(day);
  return (
    <div className={arena ? "arenaPage" : ""}>
      <header>
        <div>
          {daily || arena ? (
            <a className="back" href="#inicio" aria-label="Voltar ao início">
              <ArrowLeft />
              {daily ? "Desafio diário" : "Arena de arquitetura"}
            </a>
          ) : (
            <a href="#inicio" className="logo">
              <Layers3 />
              <span>
                ArchPull<b className="dot">.</b>
              </span>
            </a>
          )}
          <div className="audio-bar">
            {arena && (
              <button
                aria-label="Música"
                title="Música"
                aria-pressed={settings.music}
                onClick={() => {
                  toggle("music");
                  refresh((n) => n + 1);
                }}
              >
                <Music />
              </button>
            )}
            <button
              aria-label="Efeitos sonoros"
              title="Efeitos sonoros"
              aria-pressed={settings.effects}
              onClick={() => {
                toggle("effects");
                refresh((n) => n + 1);
              }}
            >
              {settings.effects ? <Volume2 /> : <VolumeX />}
            </button>
            {!arena && (
              <span className="streak">
                <Flame fill="#ff5825" />
                {length} {length === 1 ? "dia" : "dias"}
              </span>
            )}
          </div>
        </div>
      </header>
      {storageError && (
        <p role="alert">
          Permita o armazenamento no navegador para salvar seu progresso.
        </p>
      )}
      {arena ? (
        <Arena />
      ) : daily ? (
        <Challenge notify={() => refresh((n) => n + 1)} day={day} key={day} />
      ) : (
        <main className="lobby">
          <article>
            <Scene />
            <div className="description">
              <span className="kicker">Prática diária</span>
              <h1>Desafio diário</h1>
              <p>{round.done ? "Até amanhã!" : "3 perguntas por dia"}</p>
              <Week day={day} />
              <a
                className="push blue"
                onClick={() => cue("tap")}
                href="#desafio"
              >
                {round.done ? <Check /> : <Zap />}
                {round.done
                  ? "Concluído"
                  : round.answers.length
                    ? "Continuar"
                    : "Começar"}
              </a>
            </div>
          </article>
          <article>
            <Scene arena />
            <div className="description">
              <span className="kicker">Simulação de tráfego</span>
              <h1>Arena de arquitetura</h1>
              <p>Construa APIs. Absorva requisições.</p>
              <div className="tiny">
                {["API", "Cache", "Pedidos", "Fila", "Worker"].map((name) => (
                  <Machine key={name} name={name} />
                ))}
              </div>
              <a
                className="push violet"
                onClick={() => cue("tap")}
                href="#arena"
              >
                <Swords />
                Jogar
              </a>
            </div>
          </article>
        </main>
      )}
    </div>
  );
}
