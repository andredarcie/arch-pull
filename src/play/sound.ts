import track from "./audio/music.mp3?url";
import win from "./audio/win.mp3?inline";
import pop from "./audio/pop.mp3?inline";
import fail from "./audio/fail.mp3?inline";
import buildfx from "./audio/buildfx.mp3?inline";
import { read, save } from "../studio/storage";

const samples = { track, win, pop, fail, buildfx };
type Sample = keyof typeof samples;
const cues = {
  tap: ["pop", 1.9, 0.22],
  correct: ["win", 1.42, 0.64],
  wrong: ["fail", 1.22, 0.53],
  complete: ["win", 0.96, 0.92],
  build: ["buildfx", 1, 0.5],
  upgrade: ["buildfx", 1.32, 0.55],
  sell: ["pop", 0.8, 0.34],
  wave: ["buildfx", 0.82, 0.4],
  get: ["pop", 1.42, 0.19],
  post: ["pop", 1.08, 0.22],
  job: ["pop", 0.88, 0.21],
  error: ["fail", 0.85, 0.63],
  loss: ["fail", 0.56, 0.78],
  clear: ["win", 1.17, 0.67],
} as const;
type Cue = keyof typeof cues;
let context: AudioContext | undefined;
const buffers = new Map<Sample, Promise<AudioBuffer>>();
let music: AudioBufferSourceNode | undefined;
let effectsGain: GainNode | undefined;
let offset = 0,
  started = 0,
  lastHit = -1;
let playing = false;
export const settings = read("sound", { music: true, effects: true });

function sample(ctx: AudioContext, name: Sample) {
  const existing = buffers.get(name);
  if (existing) return existing;
  const task = fetch(samples[name])
    .then((r) => r.arrayBuffer())
    .then((bytes) => ctx.decodeAudioData(bytes));
  buffers.set(name, task);
  return task;
}
function report(error: unknown) {
  console.warn("ArchPull audio", error);
}
export function unlock() {
  if (!window.AudioContext) return;
  if (!context) {
    context = new AudioContext();
    effectsGain = context.createGain();
    effectsGain.gain.value = settings.effects ? 1 : 0;
    effectsGain.connect(context.destination);
  }
  if (context.state === "suspended") void context.resume().catch(report);
}
export function cue(name: Cue) {
  if (!settings.effects || document.hidden) return;
  unlock();
  const ctx = context,
    output = effectsGain;
  if (!ctx || !output) return;
  const [id, rate, volume] = cues[name];
  const hit = name === "get" || name === "post" || name === "job";
  if (hit && ctx.currentTime - lastHit < 0.088) return;
  if (hit) lastHit = ctx.currentTime;
  void sample(ctx, id)
    .then((buffer) => {
      if (!settings.effects || document.hidden) return;
      const source = ctx.createBufferSource();
      const gain = ctx.createGain();
      gain.gain.value = volume;
      source.buffer = buffer;
      source.playbackRate.value =
        rate * (hit ? 0.94 + Math.random() * 0.12 : 1);
      source.connect(gain).connect(output);
      source.start();
    })
    .catch(report);
}
export function soundtrack(running: boolean) {
  playing = running;
  const ctx = context;
  if (!ctx) return;
  if (!running || !settings.music || document.hidden) {
    if (music) {
      offset += ctx.currentTime - started;
      music.stop();
      music = undefined;
    }
    return;
  }
  if (music) return;
  void sample(ctx, "track")
    .then((buffer) => {
      if (music || !playing || !settings.music || document.hidden) return;
      music = ctx.createBufferSource();
      music.buffer = buffer;
      music.loop = true;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.2, ctx.currentTime + 0.15);
      music.connect(gain).connect(ctx.destination);
      started = ctx.currentTime;
      music.start(0, offset % buffer.duration);
    })
    .catch(report);
}
export function toggle(key: keyof typeof settings) {
  settings[key] = !settings[key];
  save("sound", settings);
  unlock();
  if (effectsGain) effectsGain.gain.value = settings.effects ? 1 : 0;
  if (key === "effects" && settings.effects) cue("tap");
  soundtrack(playing);
}
