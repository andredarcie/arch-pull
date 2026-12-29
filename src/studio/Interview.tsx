import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock3,
  Download,
  Network,
  RotateCcw,
  X,
} from "lucide-react";
import type { Scenario } from "./cases";
import { Capacity } from "./Capacity";
import { config } from "../config";
import {
  download,
  read,
  record,
  save,
  time,
  today,
  type Attempt,
} from "./storage";

export function Report({
  scenario,
  attempt,
  restart,
  onPlan,
}: {
  scenario: Scenario;
  attempt: Attempt;
  restart: () => void;
  onPlan?: () => void;
}) {
  const { answers = [], notes, score, total, seconds } = attempt;
  const missed = scenario.steps.filter((s, i) => answers[i] !== s.correct);
  const text = scenario.steps
    .map((s, i) =>
      [
        s.prompt,
        "Sua escolha: " + s.options[answers[i]],
        "Referência: " + s.options[s.correct],
        s.why,
      ].join("\n"),
    )
    .join("\n\n");
  return (
    <div className="ap-reading">
      <div className="ap-tag">
        Resultado · {attempt.date} · {time(seconds)}
      </div>
      <h1>
        {score} de {total} decisões corretas
      </h1>
      <p>
        {scenario.title} ·{" "}
        {missed.length
          ? "Revise " +
            missed.map((s) => s.skill.toLowerCase()).join(", ") +
            "."
          : "Próximo passo: defenda suas escolhas em voz alta e desenhe o fluxo de falha."}
      </p>
      <div className="ap-actions">
        <a className="ap-btn blue" onClick={onPlan} href="#progresso">
          Meu plano <ArrowRight />
        </a>
        <button className="ap-btn" onClick={restart}>
          <RotateCcw />
          Refazer
        </button>
        <button
          className="ap-btn"
          onClick={() =>
            download(
              scenario.id + ".txt",
              [
                scenario.title,
                attempt.date,
                score + "/" + total,
                time(seconds),
                notes,
                text,
              ].join("\n"),
            )
          }
        >
          <Download />
          Relatório
        </button>
      </div>
      <a className="ap-link" href={"#editor/" + scenario.id}>
        <Network />
        Abrir diagrama do caso
      </a>
      {notes && (
        <div className="ap-panel">
          <h3>Suas notas</h3>
          <p style={{ whiteSpace: "pre-wrap" }}>{notes}</p>
        </div>
      )}
      {scenario.steps.map((s, i) => {
        const ok = answers[i] === s.correct;
        return (
          <article className="ap-panel" key={s.skill}>
            <div className={"ap-tag " + (ok ? "good" : "bad")}>
              {ok ? <Check /> : <X />}
              {s.skill}
            </div>
            <h3>{s.prompt}</h3>
            <p>Sua escolha · {s.options[answers[i]]}</p>
            {!ok && (
              <p>
                <strong>Resposta recomendada · {s.options[s.correct]}</strong>
              </p>
            )}
            <p>{s.why}</p>
          </article>
        );
      })}
      <a href="#planos" className="ap-link">
        Conhecer planos de treino <ArrowRight />
      </a>
    </div>
  );
}

type Draft = { start: number; index: number; answers: number[]; notes: string };
const empty: Draft = { start: 0, index: 0, answers: [], notes: "" };
export function Interview({ scenario }: { scenario: Scenario }) {
  const key = "draft-" + scenario.id;
  const [draft, set] = useState(() => read(key, empty));
  const [seconds, tick] = useState(() =>
    draft.start
      ? Math.max(0, Math.floor((Date.now() - draft.start) / 1000))
      : 0,
  );
  const [result, finish] = useState<Attempt>();
  const { start, index, answers, notes } = draft;
  useEffect(() => {
    if (!start || result) return;
    const id = setInterval(
      () => tick(Math.floor((Date.now() - start) / 1000)),
      500,
    );
    return () => clearInterval(id);
  }, [start, result]);
  function change(patch: Partial<Draft>) {
    const next = { ...draft, ...patch };
    set(next);
    save(key, next);
  }
  function begin() {
    tick(0);
    finish(undefined);
    change({ ...empty, start: Date.now() });
  }
  if (result)
    return <Report scenario={scenario} attempt={result} restart={begin} />;
  const step = scenario.steps[index];
  const remaining = config.interviewSeconds - seconds;
  function advance() {
    if (index < scenario.steps.length - 1) {
      change({ index: index + 1 });
      window.scrollTo(0, 0);
      return;
    }
    const attempt = {
      id: scenario.id,
      title: scenario.title,
      score: scenario.steps.filter((s, i) => s.correct === answers[i]).length,
      total: scenario.steps.length,
      answers,
      notes,
      date: today(),
      seconds: Math.floor((Date.now() - start) / 1000),
    };
    record(attempt);
    finish(attempt);
    save(key, empty);
    window.scrollTo(0, 0);
  }
  return (
    <div className="ap-reading">
      <div className="ap-row">
        <a href="#catalogo" className="ap-link">
          <ArrowLeft /> Simulados
        </a>
        {!!start && (
          <span className="ap-tag">
            <Clock3 />
            {remaining > 0 ? time(remaining) : "Tempo extra"}
          </span>
        )}
      </div>
      <h1>{scenario.title}</h1>
      <p>{scenario.brief}</p>
      {!start ? (
        <div className="ap-panel">
          <div className="ap-tag">{scenario.level} · 15 min</div>
          <h3>Como você resolveria esse caso?</h3>
          <p>
            Escolha uma solução em cada uma das quatro etapas. Use as notas e o
            editor para justificar suas escolhas. No fim, compare suas decisões
            com a solução comentada.
          </p>
          <p>
            O relógio continua enquanto você desenha ou sai da página. Você pode
            concluir mesmo depois dos 15 minutos.
          </p>
          <button className="ap-btn blue" onClick={begin}>
            Iniciar simulado <ArrowRight />
          </button>
        </div>
      ) : (
        <div className="ap-panel">
          <progress value={index + 1} max={scenario.steps.length} />
          <div className="ap-tag">
            Decisão {index + 1} de {scenario.steps.length} · {step.skill}
          </div>
          <h3>{step.prompt}</h3>
          {step.options.map((o, i) => (
            <button
              className="ap-choice"
              key={o}
              aria-pressed={answers[index] === i}
              onClick={() => {
                const selected = answers.slice();
                selected[index] = i;
                change({ answers: selected });
              }}
            >
              <b>{"ABC"[i]}</b>
              {o}
            </button>
          ))}
          <div className="ap-row">
            <button
              className="ap-btn"
              disabled={!index}
              onClick={() => change({ index: index - 1 })}
            >
              Anterior
            </button>
            <button
              className="ap-btn blue"
              disabled={answers[index] === undefined}
              onClick={advance}
            >
              {index === scenario.steps.length - 1
                ? "Ver resultado"
                : "Próxima"}
              <ArrowRight />
            </button>
          </div>
          <label>
            Notas pessoais · salvas neste navegador
            <textarea
              placeholder="Quais alternativas você descartou? Por quê?"
              value={notes}
              onChange={(e) => change({ notes: e.target.value })}
            />
          </label>
          <a href={"#editor/" + scenario.id} className="ap-link">
            <Network />
            Desenhar solução
          </a>
        </div>
      )}
      {!!start && (
        <Capacity
          id={scenario.id}
          append={(txt) =>
            change({ notes: [notes, txt].filter(Boolean).join("\n\n") })
          }
        />
      )}
    </div>
  );
}
