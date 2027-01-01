/**
 * Chat del directo: público simulado, chat real de Twitch o ambos.
 * El GM responsable se conecta a Twitch (lectura anónima por IRC) y reenvía los mensajes a la mesa.
 */
import { SYSTEM_ID, SOCKET } from "./config.mjs";
import { setting, opt, esc, gmIds, isResponsibleGM } from "./util.mjs";
import { canalActivo } from "./canal.mjs";
import { NICK_A, NICK_B, CIUDADES, EMOJIS, RISAS, GRITOS, PLANTILLAS, REACCIONES, ESPECIALES } from "./data/publico.mjs";
import { t as tr } from "./i18n.mjs";

const pick = a => a[Math.floor(Math.random() * a.length)];
const RITMO = { tranquilo: [6000, 12000], normal: [3000, 8000], frenetico: [1200, 4000] };
const PESOS = { saludo: 2, pregunta: 4, consejo: 4, esceptico: 2, miedo: 4, humor: 3, meta: 2, tecnico: 1, lore: 2 };
const COMANDOS = {
  "!luces": "parpadeo", "!parpadeo": "parpadeo", "!golpe": "golpe", "!susto": "golpe", "!frio": "escalofrio", "!frío": "escalofrio",
  "!estatica": "interferencia", "!estática": "interferencia", "!radio": "interferencia", "!emf": "emf", "!caza": "caza"
};

function fuente() { return opt("directoFuente") || "simulado"; }
function usaSimulado() { return fuente() !== "twitch"; }
function usaTwitch() { return fuente() !== "simulado" && !!String(opt("twitchCanal") || "").trim(); }

/* -------------------------------------------- */
/*  Generador de mensajes simulados             */
/* -------------------------------------------- */

const recientes = [];
function nick() { return pick(NICK_A) + pick(NICK_B); }

function rellenar(t) {
  const inv = game.actors?.filter(a => a.type === "investigador" && a.hasPlayerOwner && !a.system.estado.muerto) ?? [];
  const nombre = inv.length ? pick(inv).name.split(" ")[0] : tr("dark-explorers.UI.ElDeLaCamara");
  const d = new Date();
  return t
    .replaceAll("{inv}", nombre)
    .replaceAll("{canal}", canalActivo()?.name ?? "chicos")
    .replaceAll("{ciudad}", pick(CIUDADES))
    .replaceAll("{hora}", `${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`)
    .replaceAll("{emoji}", pick(EMOJIS))
    .replaceAll("{risa}", pick(RISAS))
    .replaceAll("{grito}", pick(GRITOS))
    .replaceAll("{num}", String(2 + Math.floor(Math.random() * 40)))
    .replaceAll("{nick2}", nick())
    .replaceAll("{euros}", `${pick([1, 2, 2, 3, 5, 5, 10, 20])},00 €`);
}

/** Pequeñas variaciones para que el mismo mensaje no parezca copiado. */
function variar(t) {
  const r = Math.random();
  if (r < 0.08) t = t.toUpperCase();
  else if (r < 0.2) t = t.toLowerCase().replace(/[¿¡]/g, "");
  if (Math.random() < 0.15) t += ` ${pick(EMOJIS)}`;
  if (Math.random() < 0.06) t = t.replace(/!+$/, "") + "!!!";
  return t;
}

function categoria() {
  const total = Object.values(PESOS).reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (const [k, w] of Object.entries(PESOS)) { if ((r -= w) < 0) return k; }
  return "pregunta";
}

/** Genera un texto evitando los últimos usados. */
export function generar(evento = null) {
  const pool = evento ? (REACCIONES[evento] ?? PLANTILLAS.pregunta) : PLANTILLAS[categoria()];
  let texto = "";
  for (let i = 0; i < 10; i++) {
    texto = rellenar(pick(pool));
    if (!recientes.includes(texto)) break;
  }
  recientes.push(texto);
  if (recientes.length > 80) recientes.shift();
  return variar(texto);
}

/* -------------------------------------------- */
/*  Cliente de Twitch (IRC anónimo)             */
/* -------------------------------------------- */

const twitch = {
  ws: null, canal: "", estado: "off", reintento: 0, timer: null, chatters: new Set(), votos: {}, votoTimer: null,

  conectar() {
    const canal = String(opt("twitchCanal") || "").trim().toLowerCase().replace(/^#/, "").replace(/^https?:\/\/(www\.)?twitch\.tv\//, "").split(/[/?]/)[0];
    if (!canal) return;
    if (this.ws && this.canal === canal && ["connecting", "on"].includes(this.estado)) return;
    this.desconectar();
    this.canal = canal;
    this.estado = "connecting";
    directo.pintarEstado();
    let ws;
    try { ws = new WebSocket("wss://irc-ws.chat.twitch.tv:443"); }
    catch (err) { console.warn("DETV | Twitch:", err); return this._reintentar(); }
    this.ws = ws;
    ws.onopen = () => {
      ws.send("CAP REQ :twitch.tv/tags twitch.tv/commands");
      ws.send("PASS SCHMOOPIIE");
      ws.send(`NICK justinfan${10000 + Math.floor(Math.random() * 80000)}`);
      ws.send(`JOIN #${canal}`);
    };
    ws.onmessage = ev => String(ev.data).split("\r\n").filter(Boolean).forEach(l => this._linea(l));
    ws.onclose = () => { if (this.ws === ws) { this.estado = "off"; directo.pintarEstado(); this._reintentar(); } };
    ws.onerror = () => ws.close();
  },

  desconectar() {
    clearTimeout(this.timer);
    const ws = this.ws;
    this.ws = null;
    if (ws) try { ws.close(); } catch {}
    this.estado = "off";
  },

  _reintentar() {
    if (!directo.debeConectar()) return;
    const espera = Math.min(60000, 2000 * 2 ** this.reintento++);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.conectar(), espera);
  },

  _linea(linea) {
    if (linea.startsWith("PING")) return this.ws?.send(linea.replace("PING", "PONG"));
    let tags = {}, resto = linea;
    if (resto.startsWith("@")) {
      const i = resto.indexOf(" ");
      for (const par of resto.slice(1, i).split(";")) {
        const [k, v = ""] = par.split("=");
        tags[k] = v.replace(/\\s/g, " ").replace(/\\:/g, ";").replace(/\\\\/g, "\\");
      }
      resto = resto.slice(i + 1);
    }
    const m = resto.match(/^:([^!]+)![^ ]+ (PRIVMSG|USERNOTICE) #[^ ]+(?: :(.*))?$/);
    if (/ 366 /.test(resto) || / ROOMSTATE /.test(resto)) {
      this.estado = "on"; this.reintento = 0; directo.pintarEstado();
      return;
    }
    if (!m) return;
    const [, login, tipo, texto = ""] = m;
    const nombre = tags["display-name"] || login;
    this.chatters.add(login);
    if (tipo === "USERNOTICE") {
      const aviso = tags["system-msg"] || `${nombre} ha hecho algo especial`;
      return directo.enviar({ nick: "", html: esc(aviso) + (texto ? ` — ${this._html(texto, tags)}` : ""), clase: "especial" });
    }
    let t = texto;
    if (t.startsWith("\u0001ACTION ")) t = t.slice(8, -1);
    directo.enviar({ nick: nombre, color: tags.color || null, html: this._html(t, tags), clase: tags.mod === "1" || tags.badges?.includes("broadcaster") ? "mod" : "" });
    const cmd = t.trim().split(/\s+/)[0].toLowerCase();
    if (COMANDOS[cmd] && opt("twitchComandos")) this._votar(COMANDOS[cmd], nombre);
  },

  /** Texto con emotes de Twitch como imágenes. */
  _html(texto, tags) {
    const chars = Array.from(texto);
    const reemplazos = [];
    if (tags.emotes) {
      for (const grupo of tags.emotes.split("/")) {
        const [id, rangos] = grupo.split(":");
        if (!rangos) continue;
        for (const r of rangos.split(",")) {
          const [a, b] = r.split("-").map(Number);
          reemplazos.push({ a, b, id });
        }
      }
    }
    reemplazos.sort((x, y) => x.a - y.a);
    let out = "", i = 0;
    for (const r of reemplazos) {
      out += esc(chars.slice(i, r.a).join(""));
      const nombre = esc(chars.slice(r.a, r.b + 1).join(""));
      out += `<img class="tw-emote" src="https://static-cdn.jtvnw.net/emoticons/v2/${encodeURIComponent(r.id)}/default/dark/1.0" alt="${nombre}" title="${nombre}">`;
      i = r.b + 1;
    }
    return out + esc(chars.slice(i).join(""));
  },

  /** Los comandos del público se agrupan y se proponen al productor. */
  _votar(efecto, nombre) {
    const v = (this.votos[efecto] ??= new Set());
    v.add(nombre);
    if (this.votoTimer) return;
    this.votoTimer = setTimeout(async () => {
      this.votoTimer = null;
      const votos = Object.entries(this.votos).map(([k, s]) => ({ k, n: s.size }));
      this.votos = {};
      if (!votos.length) return;
      const etiquetas = { parpadeo: tr("dark-explorers.UI.ParpadeoDeLuces"), golpe: tr("dark-explorers.UI.GolpeSeco"), escalofrio: tr("dark-explorers.UI.Escalofrio"), interferencia: tr("dark-explorers.UI.Interferencia"), emf: tr("dark-explorers.UI.PitidoEmf"), caza: tr("dark-explorers.UI.Caza2") };
      const botones = votos.filter(v => v.k !== "caza").map(v => `<button type="button" data-gm-only data-detv-action="fx-publico" data-fx="${v.k}">${etiquetas[v.k]} (${v.n})</button>`).join("");
      const caza = votos.find(v => v.k === "caza");
      await ChatMessage.create({
        whisper: gmIds(), speaker: { alias: tr("dark-explorers.UI.TwitchCanal", { canal: this.canal }) },
        flags: { [SYSTEM_ID]: { card: "publico", usado: {} } },
        content: `<div class="detv-card detv-publico"><header class="dc-head"><div><h4>${tr("dark-explorers.UI.ElPublicoDeTwitchPide")}</h4><span class="dc-meta">${tr("dark-explorers.UI.SoloProductor")}</span></div></header>
          <p class="dc-texto">${votos.map(v => `${esc(etiquetas[v.k])}: <b>${v.n}</b>`).join(" · ")}${caza ? `<br>${tr("dark-explorers.UI.PidenUnaCazaDecideTuSi")}` : ""}</p>
          ${botones ? `<footer class="dc-btns">${botones}</footer>` : ""}</div>`
      });
    }, 20000);
  }
};

/* -------------------------------------------- */
/*  Panel del directo                           */
/* -------------------------------------------- */

export const directo = {
  el: null, timer: null, espectadores: 0,

  activo() { return opt("directoChat") && setting("directo") && setting("mostrarDirecto"); },

  /** ¿Debe este cliente mantener la conexión con Twitch? */
  debeConectar() { return opt("directoChat") && setting("directo") && usaTwitch() && isResponsibleGM(); },

  render() {
    // Conexión de Twitch (solo el GM responsable)
    if (this.debeConectar()) twitch.conectar();
    else twitch.desconectar();

    if (!this.activo()) { this.el?.remove(); this.el = null; clearTimeout(this.timer); this.timer = null; return; }
    const subs = canalActivo()?.system.suscriptores ?? 50;
    this.espectadores ||= Math.max(7, Math.round(subs * (0.15 + Math.random() * 0.15)));
    if (!this.el) {
      this.el = document.createElement("section");
      this.el.id = "detv-directo";
      this.el.innerHTML = `<header><span class="live">${tr("dark-explorers.UI.EnDirecto")}</span><span class="viewers"></span><span class="fuente"></span><a class="plegar" data-tooltip="${tr("dark-explorers.UI.Plegar")}"><i class="fa-solid fa-minus"></i></a></header><ol class="msgs"></ol>`;
      this.el.querySelector(".plegar").addEventListener("click", () => this.el.classList.toggle("plegado"));
      document.body.appendChild(this.el);
    }
    this.el.classList.toggle("twitch", fuente() !== "simulado");
    this.pintarEstado();
    this._viewers();
    if (usaSimulado()) this._programar();
    else { clearTimeout(this.timer); this.timer = null; }
  },

  pintarEstado() {
    const f = this.el?.querySelector(".fuente");
    if (!f) return;
    if (fuente() === "simulado") { f.innerHTML = ""; return; }
    const canal = String(opt("twitchCanal") || "").trim();
    if (!canal) { f.innerHTML = `<span class="tw off" data-tooltip="${tr("dark-explorers.UI.IndicaElCanalDeTwitchEn")}"><i class="fa-brands fa-twitch"></i> ${tr("dark-explorers.UI.SinCanal")}</span>`; return; }
    const estado = game.user.isGM ? twitch.estado : "on";
    f.innerHTML = `<span class="tw ${estado}" data-tooltip="${tr("dark-explorers.UI.TwitchTvCanal", { canal: esc(canal) })}"><i class="fa-brands fa-twitch"></i> ${esc(canal)}</span>`;
  },

  _viewers() {
    const v = this.el?.querySelector(".viewers");
    if (!v) return;
    if (fuente() === "twitch") v.innerHTML = twitch.chatters.size ? `<i class="fa-solid fa-comments"></i> ${twitch.chatters.size}` : "";
    else v.innerHTML = `<i class="fa-solid fa-eye"></i> ${this.espectadores.toLocaleString("es-ES")}`;
  },

  _programar() {
    clearTimeout(this.timer);
    const [min, max] = RITMO[opt("directoRitmo")] ?? RITMO.normal;
    let espera = min + Math.random() * (max - min);
    if (document.body.classList.contains("detv-cazando")) espera *= 0.35;
    if (fuente() === "mixto") espera *= 1.8;
    this.timer = setTimeout(() => {
      if (!this.el) return;
      this._tick();
      this._programar();
    }, espera);
  },

  _tick() {
    const r = Math.random();
    if (r < 0.025) this._especial("sub");
    else if (r < 0.04) this._especial("donacion");
    else if (r < 0.043) this._especial("incursion");
    else this.decir(null);
    const subs = canalActivo()?.system.suscriptores ?? 50;
    const base = Math.max(7, Math.round(subs * 0.25));
    this.espectadores = Math.max(3, Math.round(this.espectadores + (base - this.espectadores) * 0.1 + (Math.random() - 0.5) * Math.max(4, base * 0.06)));
    this._viewers();
  },

  _especial(tipo) {
    const t = rellenar(pick(ESPECIALES[tipo]).replaceAll("{nick}", nick()));
    this.enviar({ nick: "", html: esc(t), clase: `especial ${tipo}` }, false);
    if (tipo === "incursion") { this.espectadores += 10 + Math.floor(Math.random() * 40); this._viewers(); }
  },

  /** Añade mensajes simulados de una categoría o reacción. */
  decir(evento, n = 1) {
    if (!this.el || !usaSimulado()) return;
    for (let i = 0; i < n; i++) {
      setTimeout(() => {
        if (!this.el) return;
        const hue = Math.floor(Math.random() * 360);
        this.enviar({ nick: nick(), color: `hsl(${hue} 80% 65%)`, html: esc(generar(evento)) }, false);
      }, i * (250 + Math.random() * 450));
    }
  },

  /**
   * Muestra un mensaje en el panel. Los mensajes reales de Twitch se reenvían a toda la mesa.
   * @param {{nick:string,color?:string,html:string,clase?:string}} m
   * @param {boolean} [reenviar]
   */
  enviar(m, reenviar = true) {
    if (reenviar && game.user.isGM) game.socket.emit(SOCKET, { type: "directo-msg", m });
    if (!this.el) return;
    const ol = this.el.querySelector(".msgs");
    const li = document.createElement("li");
    if (m.clase) li.className = m.clase;
    const color = m.color && /^(#[0-9a-f]{3,8}|hsl\([\d\s%]+\))$/i.test(m.color) ? m.color : "#b9a0ff";
    li.innerHTML = `${m.nick ? `<b style="color:${color}">${esc(m.nick)}</b> ` : ""}${m.html}`;
    const abajo = ol.scrollTop + ol.clientHeight >= ol.scrollHeight - 30;
    ol.appendChild(li);
    while (ol.children.length > 60) ol.firstChild.remove();
    if (abajo) ol.scrollTop = ol.scrollHeight;
    this._viewers();
  },

  /** Reacción local a un evento (efecto, tirada, caza). */
  reaccionar(evento) {
    if (!this.el) return;
    const intensidad = { caza: 8, parpadeo: 4, golpe: 4, emf: 4, interferencia: 3, escalofrio: 3, pifia: 2, critico: 3, exito: 1, fallo: 1, lectura: 2 }[evento] ?? 1;
    this.decir(evento, intensidad);
    if (["caza", "parpadeo", "golpe", "emf", "critico"].includes(evento)) {
      this.espectadores = Math.round(this.espectadores * (1.05 + Math.random() * 0.15));
      this._viewers();
    }
  },

  /** Reacción en todos los clientes. */
  emitir(evento) {
    game.socket.emit(SOCKET, { type: "directo", evento });
    this.reaccionar(evento);
  },

  handleSocket(data) {
    if (data.type === "directo") this.reaccionar(data.evento);
    if (data.type === "directo-msg" && data.m) this.enviar(data.m, false);
  },

  twitch
};
