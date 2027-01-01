/**
 * Efectos ambientales sincronizados (parpadeo de luces, interferencia, escalofrío, golpe, pitido EMF).
 * Sonidos generados con WebAudio: no hacen falta archivos externos.
 */
import { SOCKET } from "./config.mjs";
import { setting, audioCtx, volume, opt } from "./util.mjs";
import { t as tr, registraDatos } from "./i18n.mjs";

export const EFECTOS = {
  parpadeo: { label: "Parpadeo de luces", icon: "fa-solid fa-lightbulb", dur: 2600 },
  interferencia: { label: "Interferencia / estática", icon: "fa-solid fa-tv", dur: 1800 },
  escalofrio: { label: "Escalofrío (frío repentino)", icon: "fa-solid fa-snowflake", dur: 4000 },
  golpe: { label: "Golpe seco (rap)", icon: "fa-solid fa-hand-fist", dur: 900 },
  emf: { label: "Pitido EMF", icon: "fa-solid fa-wave-square", dur: 1600 },
  caza: { label: "Comienza la caza", icon: "fa-solid fa-skull", dur: 5000 }
};

/**
 * Reproduce un efecto en todos los clientes o solo en los usuarios indicados.
 * @param {string} tipo
 * @param {object} [opts]
 * @param {string[]} [opts.users]   ids de usuario (efecto dirigido)
 * @param {boolean} [opts.silencioso] no avisar si los efectos están desactivados
 */
export function emitir(tipo, { users = null, silencioso = false } = {}) {
  if (!game.user.isGM) return ui.notifications.warn(tr("dark-explorers.UI.SoloElProductorPuedeLanzarEfectos"));
  if (!opt("efectosAmbientales")) {
    if (!silencioso) ui.notifications.info(tr("dark-explorers.UI.LosEfectosAmbientalesEstanDesactivadosEn"));
    return;
  }
  game.socket.emit(SOCKET, { type: "fx", tipo, users });
  if (!users || users.includes(game.user.id)) reproducir(tipo);
  else game.detv?.mesa?.directo?.reaccionar(tipo);
}

export function handleSocket(data) {
  if (data.type !== "fx") return;
  if (data.users && !data.users.includes(game.user.id)) return;
  reproducir(data.tipo);
}

export function reproducir(tipo) {
  const def = EFECTOS[tipo];
  if (!def) return;
  const reducido = setting("efectosReducidos");
  const sonido = setting("efectosSonido");
  const body = document.body;
  const cls = `detv-fx-${tipo}${reducido ? "-suave" : ""}`;
  body.classList.add(cls);
  let overlay = null;
  if (["interferencia", "escalofrio", "caza"].includes(tipo)) {
    overlay = document.createElement("div");
    overlay.className = `detv-fx-overlay detv-fx-overlay-${tipo}${reducido ? " suave" : ""}`;
    body.appendChild(overlay);
  }
  setTimeout(() => {
    body.classList.remove(cls);
    overlay?.remove();
  }, def.dur);
  if (sonido) sonar(tipo);
  game.detv?.mesa?.directo?.reaccionar(tipo);
}

/* -------------------------------------------- */
/*  Sonido sintetizado                          */
/* -------------------------------------------- */

function ruido(ctx, dur) {
  const buf = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  return src;
}

export function sonar(tipo) {
  const ctx = audioCtx();
  if (!ctx) return;
  const v = volume();
  const t = ctx.currentTime;
  const out = ctx.createGain();
  out.gain.value = 0.35 * v;
  out.connect(ctx.destination);

  switch (tipo) {
    case "interferencia": {
      const n = ruido(ctx, 1.6);
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass"; bp.frequency.value = 1800; bp.Q.value = 0.6;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0, t);
      for (let i = 0; i < 16; i++) g.gain.setValueAtTime(Math.random() * 0.8, t + i * 0.1);
      g.gain.linearRampToValueAtTime(0, t + 1.6);
      n.connect(bp).connect(g).connect(out);
      n.start(t); n.stop(t + 1.6);
      break;
    }
    case "golpe": {
      [0, 0.28].forEach(off => {
        const o = ctx.createOscillator();
        o.type = "sine";
        o.frequency.setValueAtTime(110, t + off);
        o.frequency.exponentialRampToValueAtTime(38, t + off + 0.25);
        const g = ctx.createGain();
        g.gain.setValueAtTime(1.2, t + off);
        g.gain.exponentialRampToValueAtTime(0.001, t + off + 0.35);
        o.connect(g).connect(out);
        o.start(t + off); o.stop(t + off + 0.4);
      });
      break;
    }
    case "emf": {
      for (let i = 0; i < 6; i++) {
        const o = ctx.createOscillator();
        o.type = "square"; o.frequency.value = 1450;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0, t + i * 0.22);
        g.gain.linearRampToValueAtTime(0.25, t + i * 0.22 + 0.01);
        g.gain.setValueAtTime(0.25, t + i * 0.22 + 0.1);
        g.gain.linearRampToValueAtTime(0, t + i * 0.22 + 0.11);
        o.connect(g).connect(out);
        o.start(t + i * 0.22); o.stop(t + i * 0.22 + 0.12);
      }
      break;
    }
    case "escalofrio": {
      const n = ruido(ctx, 3.5);
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass"; lp.frequency.setValueAtTime(400, t);
      lp.frequency.linearRampToValueAtTime(1400, t + 1.5);
      lp.frequency.linearRampToValueAtTime(300, t + 3.5);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.5, t + 1.2);
      g.gain.linearRampToValueAtTime(0, t + 3.5);
      n.connect(lp).connect(g).connect(out);
      n.start(t); n.stop(t + 3.5);
      break;
    }
    case "parpadeo": {
      for (let i = 0; i < 7; i++) {
        const n = ruido(ctx, 0.05);
        const hp = ctx.createBiquadFilter();
        hp.type = "highpass"; hp.frequency.value = 3000;
        const g = ctx.createGain(); g.gain.value = 0.3;
        n.connect(hp).connect(g).connect(out);
        n.start(t + i * 0.33 + Math.random() * 0.1);
      }
      break;
    }
    case "caza": {
      const o = ctx.createOscillator();
      o.type = "sawtooth";
      o.frequency.setValueAtTime(55, t);
      o.frequency.linearRampToValueAtTime(48, t + 4.5);
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass"; lp.frequency.value = 220;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.9, t + 1);
      g.gain.linearRampToValueAtTime(0, t + 4.8);
      o.connect(lp).connect(g).connect(out);
      o.start(t); o.stop(t + 5);
      sonar("interferencia");
      break;
    }
  }
}

registraDatos({ EFECTOS });
