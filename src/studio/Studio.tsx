import { Daily, Rhythm, Medals } from "./Daily";
import { today } from "./storage";
import { loadThemeFile } from "../lib/themeFile";
import { lazy, Suspense, useState, useEffect } from "react";
import {
  LayoutDashboard,
  BookOpen,
  CalendarDays,
  ChartColumn,
  Network,
  PanelsTopLeft,
  ArrowRight,
  ArrowLeft,
  Clock3,
  Star,
  Search,
  Download,
  RotateCcw,
  Tags,
} from "lucide-react";
import { Brand, CaseList, Site } from "./Site";
import { Interview, Report } from "./Interview";
import { Editor } from "./Editor";
import { cases } from "./cases";
import {
  daily,
  historyLog,
  read,
  useStored,
  download,
  time,
  type Attempt,
} from "./storage";
import { getWeaknesses } from "../lib/weaknesses";
import {
  THEME_CATEGORY_LABELS,
  type DailyTheme,
  type ThemeIndex,
} from "../lib/theme";

const Flashcards = lazy(() => import("../App"));
const pages = [
  ["painel", "Meu painel", LayoutDashboard],
  ["catalogo", "Simulados", PanelsTopLeft],
  ["editor", "Diagramas", Network],
  ["biblioteca", "Biblioteca", BookOpen],
  ["diario", "Treino diário", CalendarDays],
  ["progresso", "Meu progresso", ChartColumn],
  ["planos", "Planos", Tags],
] as const;

function useThemeFile<T>(name: string) {
  const [data, set] = useState<T>();
  const [error, fail] = useState(false);
  useEffect(() => {
    let active = true;
    void loadThemeFile<T>(name)
      .then((d: T) => {
        if (active) set(d);
      })
      .catch(() => {
        if (active) fail(true);
      });
    return () => {
      active = false;
    };
  }, [name]);
  return { data, error };
}
function Loading({ error = false }: { error?: boolean }) {
  return error ? (
    <p>
      Não foi possível abrir o treino.{" "}
      <button className="ap-btn" onClick={() => location.reload()}>
        Tentar de novo
      </button>
    </p>
  ) : (
    <p role="status">Carregando…</p>
  );
}
function Lesson({ date }: { date: string }) {
  const { data, error } = useThemeFile<DailyTheme>(date);
  return data ? <Flashcards theme={data} /> : <Loading error={error} />;
}
function Library({ filter }: { filter?: string }) {
  const { data, error } = useThemeFile<ThemeIndex[]>("index");
  const [query, search] = useState(filter ?? "");
  const [category, choose] = useState("");
  const [stars, save] = useStored<string[]>("stars", []);
  const [only, toggle] = useState(false);
  if (!data) return <Loading error={error} />;
  const list = data.filter(
    (t) =>
      (!category || t.category === category) &&
      (!only || stars.includes(t.date)) &&
      (t.title + " " + t.description)
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  const played = historyLog().map((x) => x.title);
  return (
    <>
      <div className="ap-tag">Flashcards</div>
      <h1>Biblioteca</h1>
      <p>Explore {data.length} temas e salve os que quer revisar.</p>
      <div className="ap-tools">
        <label className="ap-search">
          <Search size={17} />
          <input
            type="search"
            aria-label="Buscar tema"
            placeholder="Buscar tema"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
        </label>
        <select
          aria-label="Categoria"
          value={category}
          onChange={(e) => choose(e.target.value)}
        >
          <option value="">Todas as categorias</option>
          {Object.entries(THEME_CATEGORY_LABELS)
            .filter(([k]) => data.some((t) => t.category === k))
            .map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
        </select>
        <button
          className="ap-btn"
          aria-pressed={only}
          onClick={() => toggle(!only)}
        >
          <Star />
          Favoritos
        </button>
      </div>
      {!list.length && (
        <p>Nenhum tema encontrado. Ajuste a busca ou os filtros.</p>
      )}
      {list.map((t) => (
        <div className="ap-lesson" key={t.date}>
          <a href={"#aula/" + t.date}>
            <small>
              {t.category && THEME_CATEGORY_LABELS[t.category]}{" "}
              {played.includes(t.title) ? "· Praticado" : ""}
            </small>
            <h3>{t.title}</h3>
            <p>{t.description}</p>
          </a>
          <button
            className="ap-icon"
            aria-label={"Favoritar " + t.title}
            aria-pressed={stars.includes(t.date)}
            onClick={() =>
              save(
                stars.includes(t.date)
                  ? stars.filter((d) => d !== t.date)
                  : [...stars, t.date],
              )
            }
          >
            <Star fill={stars.includes(t.date) ? "currentColor" : "none"} />
          </button>
        </div>
      ))}
    </>
  );
}
function Stats({ log }: { log: Attempt[] }) {
  const total = log.reduce((a, r) => a + r.total, 0);
  return (
    <div className="ap-stats">
      {[
        [log.length, "Sessões"],
        [
          total
            ? Math.round((100 * log.reduce((a, r) => a + r.score, 0)) / total) +
              "%"
            : "—",
          "Acertos",
        ],
        [
          Math.round(log.reduce((a, r) => a + r.seconds, 0) / 60) + " min",
          "Tempo de treino",
        ],
      ].map(([v, k]) => (
        <div key={k}>
          <small>{k}</small>
          <strong>{v}</strong>
        </div>
      ))}
    </div>
  );
}
function Progress({ log }: { log: Attempt[] }) {
  const [selected, review] = useState<Attempt>();
  const scenario = cases.find((c) => c.id === selected?.id);
  if (scenario && selected)
    return (
      <>
        <button className="ap-btn" onClick={() => review(undefined)}>
          <ArrowLeft /> Histórico
        </button>
        <Report
          scenario={scenario}
          attempt={selected}
          onPlan={() => {
            review(undefined);
            window.scrollTo(0, 0);
          }}
          restart={() => {
            location.hash = "caso/" + scenario.id;
          }}
        />
      </>
    );
  const weak = getWeaknesses();
  const completed = cases.map((c) => ({
    c,
    r: log.find((r) => r.id === c.id),
  }));
  const skills = new Map<string, { hits: number; count: number }>();
  for (const { c, r } of completed) {
    if (!r?.answers) continue;
    for (const [i, step] of c.steps.entries()) {
      const stats = skills.get(step.skill) ?? { hits: 0, count: 0 };
      stats.count++;
      if (r.answers[i] === step.correct) stats.hits++;
      skills.set(step.skill, stats);
    }
  }
  const gaps = completed.flatMap(({ c, r }) =>
    r
      ? c.steps.flatMap((s, i) =>
          r.answers?.[i] !== s.correct ? [{ s, c }] : [],
        )
      : [],
  );
  const next = completed.find((t) => !t.r)?.c ?? cases[0];
  return (
    <>
      <div className="ap-tag">Desempenho</div>
      <h1>Meu progresso</h1>
      <Medals />
      <Stats log={log} />
      {skills.size > 0 && (
        <section className="ap-panel">
          <h3>Acertos por habilidade</h3>
          <p>
            Última tentativa de cada caso. As menores taxas aparecem primeiro.
          </p>
          {Array.from(skills)
            .sort(([, a], [, b]) => a.hits / a.count - b.hits / b.count)
            .map(([skill, { hits, count }]) => (
              <div key={skill} className="ap-skill">
                <label>
                  {skill}
                  <progress value={hits} max={count} />
                </label>
                <strong>
                  {hits}/{count}
                </strong>
              </div>
            ))}
        </section>
      )}
      <h2>Plano de treino</h2>
      <p>Baseado na última tentativa de cada simulado.</p>
      {weak.length > 0 && (
        <a href="#revisao" className="ap-link">
          <RotateCcw /> Revisar erros de flashcards ({weak.length})
        </a>
      )}
      {gaps.length === 0 ? (
        <div className="ap-panel">
          <h3>{log.length ? "Próxima prática" : "Comece pelo diagnóstico"}</h3>
          <a className="ap-link" href={"#caso/" + next.id}>
            {next.title} <ArrowRight />
          </a>
        </div>
      ) : (
        gaps.map(({ s, c }) => (
          <div className="ap-panel" key={c.id + s.skill}>
            <small>{c.title}</small>
            <h3>{s.skill}</h3>
            <p>{s.why}</p>
            <div className="ap-actions">
              <a className="ap-link" href={"#caso/" + c.id}>
                Praticar de novo <ArrowRight />
              </a>
              <a
                className="ap-link"
                href={"#biblioteca/" + encodeURIComponent(c.theme)}
              >
                Tema complementar · {c.theme}
              </a>
            </div>
          </div>
        ))
      )}
      <div className="ap-row">
        <h2>Histórico</h2>
        {!!log.length && (
          <button
            className="ap-btn"
            onClick={() =>
              download(
                "archpull.json",
                JSON.stringify(log, null, 2),
                "application/json",
              )
            }
          >
            <Download />
            Exportar
          </button>
        )}
      </div>
      {!log.length && (
        <p>Conclua seu primeiro treino para ver o histórico aqui.</p>
      )}
      {log.map((r, i) => (
        <div className="ap-lesson" key={i}>
          <div>
            <small>
              {r.date} · {time(r.seconds)}
            </small>
            <h3>{r.title}</h3>
          </div>
          <strong>
            {r.score}/{r.total}
          </strong>
          {r.answers && (
            <button
              className="ap-btn"
              onClick={() => {
                review(r);
                window.scrollTo(0, 0);
              }}
            >
              Rever
            </button>
          )}
        </div>
      ))}
    </>
  );
}
function Home({ log, day }: { log: Attempt[]; day: string }) {
  const { data } = useThemeFile<ThemeIndex[]>("index");
  const lesson = data && daily(data);
  const done = log.map((r) => r.id);
  const next =
    cases.find((c) => read("draft-" + c.id, { start: 0 }).start) ||
    cases.find((c) => !done.includes(c.id)) ||
    cases[0];
  const started = !!read("draft-" + next.id, { start: 0 }).start;
  return (
    <>
      <div className="ap-tag">Área de estudo</div>
      <h1>{log.length ? "Continue seu treino." : "Vamos praticar?"}</h1>
      <Rhythm day={day} />
      <div className="ap-panel">
        <div className="ap-tag">
          <Clock3 /> {started ? "Em andamento" : "Simulado · 15 min"}
        </div>
        <h2>{next.title}</h2>
        <p>{next.brief}</p>
        <a className="ap-btn blue" href={"#caso/" + next.id}>
          {started ? "Retomar" : "Começar"} <ArrowRight />
        </a>
      </div>
      <Stats log={log} />
      <h2>Treino de hoje</h2>
      <div className="ap-panel">
        <div className="ap-tag">Flashcards</div>
        <h3>{lesson?.title ?? "Calendário de atividades"}</h3>
        <p>{lesson?.description}</p>
        <a className="ap-link" href="#diario">
          Ver treino diário <ArrowRight />
        </a>
      </div>
      <div className="ap-row">
        <h2>Simulados</h2>
        <a href="#catalogo" className="ap-link">
          Ver todos <ArrowRight />
        </a>
      </div>
      <CaseList done={done} limit={3} />
    </>
  );
}

export function Studio() {
  const [day, setDay] = useState(today);
  useEffect(() => {
    const sync = () => setDay(today());
    const timer = setInterval(sync, 30000);
    window.addEventListener("focus", sync);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", sync);
    };
  }, []);
  const [route, go] = useState(() => location.hash.slice(1));
  const [failed, warn] = useState(false);
  useEffect(() => {
    const sync = () => go(location.hash.slice(1));
    const error = () => warn(true);
    window.addEventListener("hashchange", sync);
    window.addEventListener("ap-storage-error", error);
    return () => {
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("ap-storage-error", error);
    };
  }, []);
  useEffect(() => {
    const target = document.getElementById(route);
    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [route]);
  const [page, param] = route.split("/");
  let filter = "";
  if (param)
    try {
      filter = decodeURIComponent(param);
    } catch {
      filter = "";
    }
  const scenario = cases.find((c) => c.id === param);
  const log = historyLog();
  if (["diario", "aula", "revisao"].includes(page))
    return (
      <div className="ap-training">
        <a href={page === "aula" ? "#biblioteca" : "#painel"}>
          <ArrowLeft size={16} /> {page === "aula" ? "Biblioteca" : "Painel"}
        </a>
        <Suspense fallback={<Loading />}>
          {page === "aula" && /^\d{4}-\d{2}-\d{2}$/.test(param) ? (
            <Lesson key={param} date={param} />
          ) : (
            <Flashcards
              key={page}
              review={page === "revisao" && getWeaknesses().length > 0}
            />
          )}
        </Suspense>
      </div>
    );
  if (
    !pages.slice(0, -1).some(([id]) => id === page) &&
    page !== "caso" &&
    page !== "desafio"
  )
    return <Site />;
  return (
    <div className="ap-work">
      <aside>
        <Brand />
        <nav>
          {pages.map(([id, name, Icon]) => (
            <a
              key={id}
              href={"#" + id}
              aria-current={
                (page === "desafio"
                  ? "painel"
                  : page === "caso"
                    ? "catalogo"
                    : page) === id
                  ? "page"
                  : undefined
              }
            >
              <Icon size={19} />
              {name}
            </a>
          ))}
        </nav>
        <small>Dados salvos neste navegador</small>
      </aside>
      <main key={route}>
        {failed && (
          <p role="alert">
            Não foi possível salvar neste navegador. Exporte seus resultados
            antes de sair.
          </p>
        )}
        {page === "painel" ? (
          <Home log={log} day={day} />
        ) : page === "desafio" ? (
          <Daily day={day} key={day} />
        ) : page === "editor" ? (
          <Editor scenario={scenario} />
        ) : page === "biblioteca" ? (
          <Library filter={filter} />
        ) : page === "progresso" ? (
          <Progress log={log} />
        ) : page === "caso" && scenario ? (
          <Interview scenario={scenario} />
        ) : (
          <>
            <div className="ap-tag">System Design</div>
            <h1>Simulados</h1>
            <p>
              Quatro decisões por caso. Reserve 15 minutos e compare suas
              escolhas com a solução comentada.
            </p>
            <CaseList done={log.map((r) => r.id)} />
          </>
        )}
      </main>
    </div>
  );
}
