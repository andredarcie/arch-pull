import { useEffect, useRef, useState } from "react";
import {
  ArrowUp,
  Check,
  Coins,
  FastForward,
  Heart,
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
  const game = read("defense-v1", fresh());
  if (game.mode === "running") game.mode = "paused";
  return { game, selected: -1, speed: 1 };
}
export function Arena() {
  const [session, render] = useState(initial);
  const live = useRef<Session>(session);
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
  const modal = useRef<HTMLDialogElement>(null);
  const { game: s, selected: i, speed } = session;
  const block = s.blocks[i];
  const active = s.mode === "running",
    paused = s.mode === "paused",
    over = s.mode === "lost" || s.mode === "won";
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
        for (
          let dt = ms * session.speed;
          dt > 0 && game.mode === "running";
          dt -= 1000 / 60
        )
          step(game, Math.min(dt / 1000, 1 / 60));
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
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", hidden);
      window.removeEventListener("pagehide", pause);
      save("defense-v1", live.current.game);
      delete window.advanceTime;
      delete window.render_game_to_text;
    };
  }, []);
  const reset = () => {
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
        <span>
          <Heart fill="#ff6688" />
          {s.hp}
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
        <canvas
          ref={canvas}
          width="1600"
          height="1080"
          aria-label="Rota das requisições, da esquerda para a direita"
        />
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
                  d.selected = i === j ? -1 : j;
                });
              }}
            >
              {t ? (
                <>
                  <Machine name={t.kind} />
                  <small>
                    {t.kind === "Fila" ? t.queued + "/" + 6 * t.level : t.kind}{" "}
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
            <div>
              {s.mode === "won" ? <Trophy /> : <Heart />}
              <h2>{s.mode === "won" ? "Sistema estável!" : "Sobrecarga!"}</h2>
              <p>{s.served} requisições atendidas</p>
              <p>
                {s.mode === "won"
                  ? "Você venceu as 8 ondas."
                  : biggest === "GET"
                    ? "Faltou absorver GET. Tente API e cache."
                    : biggest === "POST"
                      ? "Reforce o serviço de pedidos."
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
          <div className="legend">
            <span>GET · Ler</span>
            <span>POST · Gravar</span>
            <span>JOB · Tarefa</span>
          </div>
          <div className="command">
            <div>
              <strong>
                {paused ? "Pausa" : wave.name}{" "}
                {active && " · " + s.spawned + "/" + wave.amount}
              </strong>
              <p>
                {!hasAPI && !active && !paused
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
          {i >= 0 ? (
            <section className="shop">
              <div className="shopTitle">
                <b>
                  {block
                    ? block.kind + " · Nível " + block.level
                    : "Escolha uma torre"}
                </b>
                <button aria-label="Fechar" onClick={exit}>
                  <X />
                </button>
              </div>
              {block ? (
                <>
                  <p>
                    {towers[block.kind].help} · {block.handled} atendidas
                  </p>
                  <div className="upgrades">
                    <button
                      disabled={block.level === 3 || s.coins < price(block)}
                      onClick={() => {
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
                        !!block.queued ||
                        (block.kind === "Worker" &&
                          !!jobs &&
                          s.blocks.filter((t) => t?.kind === "Worker")
                            .length === 1)
                      }
                      onClick={() => {
                        command((g) => sell(g, i));
                      }}
                    >
                      <Trash2 />
                      Vender · {refund(block)}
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
                        command((g) => build(g, i, kind));
                      }}
                    >
                      <Machine name={kind} />
                      <b>{kind}</b>
                      <small>
                        {
                          {
                            API: "Todos",
                            Cache: "GET",
                            Pedidos: "POST",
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
                    (s.warm ? "ativo" : "frio") +
                    " · GET aquece, POST invalida."
                  : "Cada fuga custa 1 vida. Toque na torre para evoluir."}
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
