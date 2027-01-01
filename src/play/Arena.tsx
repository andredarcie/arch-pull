import { cue, soundtrack, unlock } from "./sound";
import { useEffect, useRef, useState } from "react";
import {
  ArrowUp,
  Check,
  Coins,
  FastForward,
  ServerCrash,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Trash2,
  Trophy,
  X,
} from "lucide-react";
import { Machine } from "./Art";
import {
  build,
  fresh,
  cached,
  restoreReads,
  createDatabase,
  dbPosition,
  dbPrice,
  scaleDatabase,
  failureLimit,
  kinds,
  pads,
  price,
  refund,
  sell,
  start,
  step,
  towers,
  upgrade,
  waiting,
  waves,
  type ArenaState,
} from "./engine";
import { Manual } from "./Manual";
import { landscape, paint } from "./paint";
import { read, save } from "../studio/storage";

declare global {
  interface Window {
    render_game_to_text?: () => string;
    advanceTime?: (ms: number) => void;
  }
}
type Session = { game: ArenaState; selected: number; speed: number };
function initial(): Session {
  const game = read<ArenaState & { hp?: number }>("defense-v1", fresh());
  game.errors ??= failureLimit - (game.hp ?? failureLimit);
  delete game.hp;
  game.db ??= createDatabase();
  restoreReads(game);
  if (game.mode === "running") game.mode = "paused";
  return { game, selected: -1, speed: 1 };
}
export function Arena() {
  const [session, render] = useState(initial);
  const live = useRef<Session>(session);
  const [baseline, setBaseline] = useState(session.game.errors);
  function act(change: (draft: Session) => void) {
    const draft = structuredClone(live.current);
    change(draft);
    live.current = draft;
    save("defense-v1", draft.game);
    render(structuredClone(draft));
  }
  function command(change: (game: ArenaState) => void) {
    act((d) => {
      change(d.game);
      d.selected = -1;
    });
  }
  const canvas = useRef<HTMLCanvasElement>(null);
  const resumeAfterManual = useRef(false);
  const modal = useRef<HTMLDialogElement>(null);
  const { game: s, selected: i, speed } = session;
  const block = s.blocks[i];
  const dbSelected = i === pads.length,
    cost = dbPrice(s);
  const busy =
    s.reads.pending.some((q) => q.source === i) ||
    s.db.queries.some((q) => q.source === i);
  const active = s.mode === "running",
    paused = s.mode === "paused",
    over = s.mode === "lost" || s.mode === "won";
  useEffect(() => {
    soundtrack(active);
    return () => soundtrack(false);
  }, [active]);
  const wave = waves[s.wave];
  const hasAPI = s.blocks.some((t) => t?.kind === "API");
  const jobs = waiting(s);
  const noWorker = !s.blocks.some((t) => t?.kind === "Worker");
  const exit = () =>
    act((d) => {
      d.selected = -1;
    });
  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    const base = document.createElement("canvas");
    base.width = 1600;
    base.height = 1080;
    const bg = base.getContext("2d");
    if (!bg) return;
    bg.scale(2, 2);
    landscape(bg);
    let lastGame: ArenaState | undefined;
    let frame = 0,
      last = performance.now(),
      since = 0,
      visual = 0,
      lastSelection = -2;
    function update(ms: number) {
      const session = live.current;
      const game = session.game;
      const wasRunning = game.mode === "running";
      if (
        !wasRunning &&
        lastSelection === session.selected &&
        game === lastGame
      )
        return;
      lastGame = game;
      lastSelection = session.selected;
      if (wasRunning) {
        const before = game.served,
          errors = game.errors,
          previous = game.effects.at(-1);
        for (
          let dt = ms * session.speed;
          dt > 0 && game.mode === "running";
          dt -= 1000 / 60
        )
          step(game, Math.min(dt / 1000, 1 / 60));
        const hit = game.effects.at(-1);
        if (game.mode === "lost") cue("loss");
        else if (game.mode === "won") cue("complete");
        else if (game.errors > errors) cue("error");
        else if (game.mode === "ready") cue("clear");
        else if (hit && hit !== previous && !hit.lost)
          cue(hit.type === "GET" ? "get" : hit.type === "JOB" ? "job" : "post");
        else if (game.served > before) cue("get");
        since += ms;
        if (since > 1500 || game.mode !== "running") {
          save("defense-v1", game);
          since = 0;
        }
        visual += ms;
        if (visual > 65 || game.mode !== "running") {
          render(structuredClone(session));
          visual = 0;
        }
      }
      if (ctx) paint(ctx, base, game, session.selected);
    }
    function loop(now: number) {
      update(Math.min(90, Math.max(0, now - last)));
      last = now;
      frame = requestAnimationFrame(loop);
    }
    function pause() {
      const session = live.current;
      if (session.game.mode === "running") {
        session.game.mode = "paused";
        render(structuredClone(session));
      }
      save("defense-v1", session.game);
    }
    function hidden() {
      if (document.hidden) pause();
    }
    window.render_game_to_text = () =>
      JSON.stringify({
        coordinates: "800x540 top left +x right +y down",
        pads,
        dbPosition,
        ...live.current,
      });
    window.advanceTime = (ms) => {
      update(ms);
      last = performance.now();
    };
    document.addEventListener("visibilitychange", hidden);
    window.addEventListener("pagehide", pause);
    frame = requestAnimationFrame(loop);
    return () => {
      soundtrack(false);
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", hidden);
      window.removeEventListener("pagehide", pause);
      save("defense-v1", live.current.game);
      delete window.advanceTime;
      delete window.render_game_to_text;
    };
  }, []);
  const reset = () => {
    setBaseline(0);
    cue("tap");
    act((d) => {
      d.game = fresh();
      d.selected = -1;
      d.speed = 1;
    });
    modal.current?.close();
  };
  const biggest = Object.entries(s.missed).sort((a, b) => b[1] - a[1])[0][0];
  return (
    <main className="battle">
      <div className="hud">
        <strong>
          Onda {s.wave + 1}/{waves.length}
        </strong>
        <span
          className={
            "budget " + (s.errors >= failureLimit - 3 ? "critical" : "")
          }
          title="Limite de recusas por sobrecarga"
          aria-label={s.errors + " de " + failureLimit + " erros HTTP 503"}
        >
          <b>HTTP 503</b>
          <strong key={s.errors}>
            {s.errors}/{failureLimit}
          </strong>
          <i style={{ width: (100 * s.errors) / failureLimit + "%" }} />
        </span>
        <span>
          <Coins />
          {s.coins}
        </span>
        <span>
          <Check />
          {s.served}
        </span>
        <button
          aria-label="Velocidade"
          onClick={() => {
            act((d) => {
              d.speed = speed === 1 ? 2 : 1;
            });
          }}
        >
          <FastForward />
          {speed}×
        </button>
        <button
          aria-label="Recomeçar"
          onClick={() => {
            command((g) => {
              if (active) g.mode = "paused";
            });
            modal.current?.showModal();
          }}
        >
          <RefreshCw />
        </button>
      </div>
      <div className="field">
        {s.errors > baseline && !over && (
          <div className="reject" key={"r" + s.errors} role="status">
            503 · Serviço indisponível
          </div>
        )}
        {s.errors > baseline && !over && (
          <i className="shock" key={"e" + s.errors} />
        )}
        {s.mode === "ready" && s.wave > 0 && (
          <div className="bonus" key={s.wave}>
            Onda concluída · +48
          </div>
        )}
        <canvas
          ref={canvas}
          width="1600"
          height="1080"
          aria-label="Rota das requisições, da esquerda para a direita"
        />
        <button
          className={
            "pad built db-tower " +
            (dbSelected ? "selected " : "") +
            (s.db.blocked ? "saturated" : "")
          }
          style={{
            left: dbPosition[0] / 8 + "%",
            top: dbPosition[1] / 5.4 + "%",
          }}
          disabled={over}
          aria-label={"Banco de dados nível " + s.db.level}
          onClick={() => {
            cue("tap");
            act((d) => {
              d.selected = dbSelected ? -1 : pads.length;
            });
          }}
        >
          <span className="turret" key={s.db.level}>
            <Machine name="Banco" />
          </span>
          <small>
            BD {s.db.queries.length}/{s.db.level}
          </small>
        </button>
        {pads.map(([x, y], j) => {
          const t = s.blocks[j];
          return (
            <button
              key={j}
              disabled={over}
              className={
                "pad " + (t ? "built " : "") + (i === j ? "selected" : "")
              }
              aria-label={
                t
                  ? t.kind + " " + (j + 1) + " nível " + t.level
                  : "Terreno " + (j + 1)
              }
              style={{ left: x / 8 + "%", top: y / 5.4 + "%" }}
              onClick={() => {
                act((d) => {
                  cue("tap");
                  d.selected = i === j ? -1 : j;
                });
              }}
            >
              {t ? (
                <>
                  <span key={t.kind + t.level} className="turret">
                    <Machine name={t.kind} />
                  </span>
                  {t.handled > 0 && (
                    <b key={t.handled} className="burst" aria-hidden="true" />
                  )}
                  <small>
                    {s.reads.pending.some((q) => q.source === j)
                      ? "Espera"
                      : t.kind === "Fila"
                        ? t.queued + "/" + 6 * t.level
                        : t.kind}{" "}
                    · {t.level}
                  </small>
                  <i
                    style={{
                      width:
                        100 * Math.min(1, t.cool / towers[t.kind].delay) + "%",
                    }}
                  />
                </>
              ) : (
                <Plus />
              )}
            </button>
          );
        })}
        {over && (
          <div className="end">
            {s.mode === "won" && (
              <div aria-hidden="true" className="celebrate">
                {Array.from({ length: 24 }, (_, i) => (
                  <i
                    key={i}
                    style={{
                      left: ((i * 37) % 100) + "%",
                      animationDelay: (i % 6) * 0.09 + "s",
                      background: ["#ff5825", "#191b1b", "#1c6b58", "#d98218"][
                        i % 4
                      ],
                    }}
                  />
                ))}
              </div>
            )}
            <div>
              {s.mode === "won" ? <Trophy /> : <ServerCrash />}
              <h2>
                {s.mode === "won" ? "Sistema estável!" : "503 · Sobrecarga!"}
              </h2>
              <p>
                {s.served} atendidas · {s.errors}/{failureLimit} recusas
              </p>
              <p>
                {s.mode === "won"
                  ? "Você venceu as 8 ondas."
                  : biggest === "GET"
                    ? "Faltou absorver GET. Tente API e cache."
                    : biggest !== "JOB"
                      ? "Reforce Pedidos e as conexões do BD."
                      : "Combine filas e workers."}
              </p>
              <button className="push blue" onClick={reset}>
                Jogar de novo
              </button>
            </div>
          </div>
        )}
      </div>
      {!over && (
        <>
          <div className="command">
            <div>
              <strong>
                {paused ? "Pausa" : wave.name}{" "}
                {active && " · " + s.spawned + "/" + wave.amount}
              </strong>
              <p>
                {s.reads.pending.length
                  ? "Esperando conexão · " + s.reads.pending.length + "/2"
                  : s.db.blocked > 0
                    ? cost === null
                      ? "Banco saturado. Use cache para aliviar as leituras."
                      : "Banco saturado. Toque no BD para ampliar."
                    : !hasAPI && !active && !paused
                      ? "Toque em + e construa uma API."
                      : jobs
                        ? "Na fila: " + jobs
                        : wave.tip}
              </p>
            </div>
            <button
              disabled={!active && !paused && !hasAPI}
              className="push violet"
              onClick={() => {
                command((g) => {
                  unlock();
                  cue(active ? "tap" : "wave");
                  if (active) g.mode = "paused";
                  else if (paused) g.mode = "running";
                  else start(g);
                });
              }}
            >
              {active ? <Pause /> : <Play />}
              {active ? "Pausar" : paused ? "Retomar" : "Iniciar onda"}
            </button>
          </div>
          <Manual
            onOpen={() => {
              resumeAfterManual.current = live.current.game.mode === "running";
              if (resumeAfterManual.current)
                act((d) => {
                  d.game.mode = "paused";
                });
            }}
            onClose={() => {
              if (resumeAfterManual.current && !document.hidden)
                act((d) => {
                  d.game.mode = "running";
                });
              resumeAfterManual.current = false;
            }}
          />
          {i >= 0 ? (
            <section className="shop">
              <div className="shopTitle">
                <b>
                  {dbSelected
                    ? "Banco de dados · Nível " + s.db.level
                    : block
                      ? block.kind + " · Nível " + block.level
                      : "Escolha uma torre"}
                </b>
                <button aria-label="Fechar" onClick={exit}>
                  <X />
                </button>
              </div>
              {dbSelected ? (
                <div className="db-info">
                  <p>
                    {s.db.queries.length}/{s.db.level} conexões em uso
                  </p>
                  <div>
                    <span>
                      <b>{s.db.reads}</b>Leituras
                    </span>
                    <span>
                      <b>{s.db.writes}</b>Gravações
                    </span>
                    <span>
                      <b>{s.db.hits}</b>No cache
                    </span>
                  </div>
                  <div>
                    <span>
                      <b>{s.reads.files}</b>Arquivos
                    </span>
                    <span>
                      <b>{s.reads.balances}</b>Saldos
                    </span>
                    <span>
                      <b>{s.reads.timeouts}</b>Expiraram
                    </span>
                  </div>
                  <div className="catalog">
                    {(["A", "B"] as const).map((key) => {
                      const item = s.db.catalog[key];
                      return (
                        <span key={key}>
                          {key} ·{" "}
                          {item ? item.name + " R$ " + item.price : "Removido"}
                          {cached(s, key) && <small> · em cache</small>}
                        </span>
                      );
                    })}
                  </div>
                  <p>
                    {s.db.notFound > 0
                      ? "HTTP 404 · " + s.db.notFound + " ×. "
                      : ""}
                    Gravações confirmadas invalidam só o cache do item alterado.
                  </p>
                  <button
                    className="push violet"
                    disabled={!hasAPI || cost === null || s.coins < cost}
                    onClick={() => {
                      cue("upgrade");
                      command(scaleDatabase);
                    }}
                  >
                    {!hasAPI ? (
                      "Construa uma API primeiro"
                    ) : cost === null ? (
                      "Nível máximo"
                    ) : (
                      <>
                        +1 conexão <Coins size={17} />
                        {cost}
                      </>
                    )}
                  </button>
                </div>
              ) : block ? (
                <>
                  <p>
                    {towers[block.kind].help} · {block.handled} atendidas
                  </p>
                  <div className="upgrades">
                    <button
                      disabled={block.level === 3 || s.coins < price(block)}
                      onClick={() => {
                        cue("upgrade");
                        command((g) => upgrade(g, i));
                      }}
                    >
                      <ArrowUp />
                      {block.level === 3
                        ? "Nível máximo"
                        : "Evoluir · " + price(block)}
                    </button>
                    <button
                      disabled={
                        (block.kind === "API" &&
                          s.blocks.filter((b) => b?.kind === "API").length ===
                            1) ||
                        busy ||
                        !!block.queued ||
                        (block.kind === "Worker" &&
                          !!jobs &&
                          s.blocks.filter((t) => t?.kind === "Worker")
                            .length === 1)
                      }
                      onClick={() => {
                        cue("sell");
                        command((g) => sell(g, i));
                      }}
                    >
                      <Trash2 />
                      {busy ? "Em consulta" : "Vender · " + refund(block)}
                    </button>
                  </div>
                </>
              ) : (
                <div className="store">
                  {kinds.map((kind) => (
                    <button
                      title={towers[kind].help}
                      disabled={
                        s.coins < towers[kind].price ||
                        (!hasAPI && kind !== "API")
                      }
                      key={kind}
                      onClick={() => {
                        cue("build");
                        command((g) => build(g, i, kind));
                      }}
                    >
                      <Machine name={kind} />
                      <b>{kind}</b>
                      <small>
                        {
                          {
                            API: "Todos",
                            Cache: "GET A/B",
                            Pedidos: "Escrita",
                            Fila: "Guarda",
                            Worker: "JOB",
                          }[kind]
                        }
                      </small>
                      <span>
                        <Coins />
                        {towers[kind].price}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </section>
          ) : (
            <p className="hint">
              {s.blocks.some((t) => t?.kind === "Fila") && noWorker
                ? "Construa um Worker para ativar a fila."
                : s.blocks.some((t) => t?.kind === "Cache")
                  ? "Cache " +
                    (["A", "B"] as const)
                      .map(
                        (key) =>
                          key +
                          " " +
                          (!s.db.catalog[key]
                            ? "removido"
                            : cached(s, key)
                              ? Math.ceil(
                                  s.reads.entries[key].expires - s.clock,
                                ) + " s"
                              : "frio"),
                      )
                      .join(" · ")
                  : "Toque no BD para ver as conexões. 10 erros 503 encerram a partida."}
            </p>
          )}
        </>
      )}
      <dialog ref={modal}>
        <h2>Recomeçar a partida?</h2>
        <button onClick={() => modal.current?.close()}>Cancelar</button>
        <button className="push violet" onClick={reset}>
          Recomeçar
        </button>
      </dialog>
    </main>
  );
}
