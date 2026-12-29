import { useState, useEffect, useRef } from "react";
import {
  ArrowRight,
  Check,
  X,
  ArrowLeft,
  Trophy,
  CalendarCheck,
  Target,
  Clock3,
  Zap,
  RotateCcw,
  Medal,
  BookMarked,
} from "lucide-react";
import { activity, historyLog, save, useStored } from "./storage";
import {
  complete,
  offset,
  prepare,
  queue,
  roundToday,
  weekOf,
  type Round,
} from "./rhythm";
import { config } from "../config";
import "./daily.css";

const cues = [
  "Depois do café",
  "Antes de abrir o editor",
  "Na pausa do almoço",
  "No fim do expediente",
];
const names = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];
export function Rhythm({ day }: { day: string }) {
  const [goal, choose] = useStored("weekly", config.weeklyTarget);
  const [cue, set] = useStored("cue", "");
  const [editing, toggle] = useState(false);
  const dates = new Set(activity());
  const week = weekOf(day);
  const count = week.filter((d) => dates.has(d)).length;
  const challenge = roundToday(day);
  const done = challenge?.finished;
  const due = queue().filter((s) => s.due <= day).length;
  const progress = Math.min(1, count / goal);
  return (
    <section className="ap-rhythm">
      <div className="ap-row">
        <div className="ap-tag">
          <Zap />
          Desafio do dia
        </div>
        <small>{done ? "Concluído" : "Cerca de 2 min"}</small>
      </div>
      <h2>
        {done
          ? "Treino concluído."
          : challenge?.answers.length
            ? "Continue de onde parou."
            : "Três decisões rápidas."}
      </h2>
      <p>
        {done
          ? "Amanhã tem outra rodada. Suas respostas ajudam a escolher as próximas revisões."
          : due
            ? "Hoje você vai reencontrar conceitos de treinos anteriores."
            : "Compare dois conceitos, decida se combinam e entenda o porquê."}
      </p>
      <a className="ap-btn blue" href="#desafio">
        {done
          ? "Rever respostas"
          : challenge?.answers.length
            ? "Retomar desafio"
            : "Começar desafio"}
        <ArrowRight />
      </a>
      <div className="ap-week">
        <div className="ap-row">
          <strong>
            {progress === 1 ? <Trophy /> : <Target />} {count} de {goal} dias{" "}
            {progress === 1 ? "· Meta atingida" : "nesta semana"}
          </strong>
          <button
            className="ap-link"
            onClick={() => toggle(!editing)}
            aria-expanded={editing}
          >
            {editing ? "Pronto" : "Ajustar meta"}
          </button>
        </div>
        <div className="ap-weekline">
          {week.map((d, i) => (
            <div
              key={d}
              aria-current={d === day ? "date" : undefined}
              className={dates.has(d) ? "played" : ""}
            >
              <small>{names[i]}</small>
              <span aria-label={d + (dates.has(d) ? " praticado" : "")}>
                {dates.has(d) ? <Check /> : Number(d.slice(-2))}
              </span>
            </div>
          ))}
        </div>
        {editing ? (
          <div className="ap-setting">
            <label>
              Quantos dias por semana?
              <select
                value={goal}
                onChange={(e) => choose(Number(e.target.value))}
              >
                {names.map((_, i) => (
                  <option key={i} value={i + 1}>
                    {i + 1} {i === 0 ? "dia" : "dias"}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Quando quer treinar?
              <select value={cue} onChange={(e) => set(e.target.value)}>
                <option value="">Sem horário fixo</option>
                {cues.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <p>
              Seu compromisso aparece só aqui. Cada dia com um treino concluído
              conta uma vez. A semana começa na segunda-feira.
            </p>
          </div>
        ) : (
          cue && (
            <p className="ap-cue">
              <Clock3 />
              {cue}, vou treinar no ArchPull.
            </p>
          )
        )}
      </div>
    </section>
  );
}

export function Medals() {
  const log = historyLog();
  const days = activity().length;
  const reviews = queue().filter((s) => s.mastered).length;
  const counts = [
    {
      icon: Zap,
      label: "Primeiro passo",
      total: days,
      limit: 1,
      unit: "dia de treino",
    },
    {
      icon: CalendarCheck,
      label: "Ritmo próprio",
      total: days,
      limit: 7,
      unit: "dias de treino",
    },
    {
      icon: BookMarked,
      label: "Memória em ação",
      total: reviews,
      limit: 3,
      unit: "conceitos com dois acertos espaçados",
    },
    {
      icon: Trophy,
      label: "Visão de sistema",
      total: new Set(log.filter((r) => r.answers).map((r) => r.id)).size,
      limit: 6,
      unit: "simulados diferentes",
    },
  ];
  return (
    <div className="ap-awards">
      {counts.map(({ icon: Icon, label, total, limit, unit }) => (
        <div key={label} className={total >= limit ? "earned" : ""}>
          <Icon />
          <strong>{label}</strong>
          <small>
            {Math.min(total, limit)}/{limit} · {unit}
          </small>
        </div>
      ))}
    </div>
  );
}

function Summary({ round }: { round: Round }) {
  const score = round.questions.filter(
    (q, i) => q.match === round.answers[i],
  ).length;
  const tomorrow = queue().filter((s) => s.due <= offset(round.date, 1)).length;
  return (
    <div className="ap-reading">
      <div className="ap-done">
        <Medal size={48} />
        <h1>Desafio concluído!</h1>
        <p>
          {score} de {round.questions.length} acertos · {activity().length}{" "}
          {activity().length === 1 ? "dia ativo" : "dias ativos"}
        </p>
        <p>
          {tomorrow
            ? "Amanhã, o desafio prioriza as revisões pendentes."
            : "A próxima rodada chega amanhã com outras decisões."}
        </p>
        <div className="ap-actions">
          <a className="ap-btn blue" href="#painel">
            Voltar ao painel
          </a>
          <a className="ap-btn" href="#progresso">
            Ver progresso
          </a>
        </div>
      </div>
      <h2>Suas respostas</h2>
      {round.questions.map((q, i) => (
        <details className="ap-panel" key={i}>
          <summary>
            {q.match === round.answers[i] ? "Acertou" : "Revisar"} · {q.theme}
          </summary>
          <h3>
            {q.a} / {q.b}
          </h3>
          <p>
            {q.match ? "Combinam." : "Não combinam."} {q.why}
          </p>
        </details>
      ))}
    </div>
  );
}

export function Daily({ day }: { day: string }) {
  const [round, set] = useState(() => roundToday(day));
  const [error, fail] = useState(false);
  const [index, move] = useState(() => round?.index ?? 0);
  const start = useRef(0);
  const next = useRef<HTMLButtonElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    let active = true;
    start.current = Date.now();
    void prepare(day)
      .then((r) => {
        if (active) set(r);
      })
      .catch(() => {
        if (active) fail(true);
      });
    return () => {
      active = false;
    };
  }, [day]);
  const answer = round?.answers[index];
  useEffect(() => {
    if (answer !== undefined) next.current?.focus({ preventScroll: true });
    else title.current?.focus({ preventScroll: true });
  }, [answer, index]);
  if (error)
    return (
      <p>
        O desafio não carregou.{" "}
        <a href="#painel" className="ap-link">
          Voltar ao painel
        </a>
      </p>
    );
  if (!round) return <p role="status">Preparando as decisões…</p>;
  if (round.finished) return <Summary round={round} />;
  const question = round.questions[index];
  const last = index === round.questions.length - 1;
  const right = answer === question.match;
  function respond(value: boolean) {
    if (!round || round.answers.length !== index) return;
    const latest = roundToday(day);
    if (latest?.finished) {
      set(latest);
      return;
    }
    const updated = {
      ...round,
      answers: [...round.answers, value],
      seconds:
        round.seconds +
        Math.max(0, Math.round((Date.now() - start.current) / 1000)),
    };
    save("round", updated);
    set(updated);
  }
  function advance() {
    if (!round) return;
    if (last) {
      complete(round);
      set(roundToday());
    } else {
      const updated = { ...round, index: index + 1 };
      save("round", updated);
      set(updated);
      start.current = Date.now();
      move(index + 1);
    }
    window.scrollTo(0, 0);
  }
  return (
    <div className="ap-reading ap-sprint">
      <div className="ap-row">
        <a className="ap-link" href="#painel">
          <ArrowLeft /> Painel
        </a>
        <small>
          Decisão {index + 1} de {round.questions.length}
        </small>
      </div>
      <div className="ap-steps">
        {round.questions.map((q, i) => (
          <i
            key={i}
            className={
              round.answers[i] === undefined
                ? i === index
                  ? "now"
                  : ""
                : round.answers[i] === q.match
                  ? "hit"
                  : "miss"
            }
          />
        ))}
      </div>
      <div className="ap-tag">
        {question.review ? <RotateCcw /> : <Zap />}
        {question.review ? "Revisão" : "Desafio do dia"} · {question.theme}
      </div>
      <h1 ref={title} tabIndex={-1}>
        Esses conceitos combinam?
      </h1>
      <div className="ap-pair">
        <div>{question.a}</div>
        <div>{question.b}</div>
      </div>
      {answer === undefined ? (
        <div className="ap-vote">
          <button className="ap-btn" onClick={() => respond(false)}>
            <X />
            Não combinam
          </button>
          <button className="ap-btn blue" onClick={() => respond(true)}>
            <Check />
            Combinam
          </button>
        </div>
      ) : (
        <section
          className={"ap-feedback " + (right ? "correct" : "retry")}
          aria-live="polite"
        >
          <strong>
            {right ? <Check /> : <RotateCcw />}
            {right ? "Acertou!" : "Vale revisar."}{" "}
            {question.match ? "Combinam." : "Não combinam."}
          </strong>
          <p>{question.why}</p>
          <button ref={next} className="ap-btn blue" onClick={advance}>
            {last ? "Concluir desafio" : "Próxima decisão"}
            <ArrowRight />
          </button>
        </section>
      )}
    </div>
  );
}
