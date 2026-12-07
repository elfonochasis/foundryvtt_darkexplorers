/**
 * Puntos de Escalofrío (PdE): una reserva compartida entre el productor y el grupo.
 * Siempre hay en juego tantos PdE como integrantes de la mesa (productor incluido).
 */
import { DETV, SYSTEM_ID, SOCKET, SYSTEM_PATH } from "./config.mjs";
import { setting, isResponsibleGM, render, formDialog, esc } from "./util.mjs";

export function pool() {
  return {
    productor: setting("pdeProductor"),
    grupo: setting("pdeGrupo"),
    total: setting("pdeTotal")
  };
}

/** Ejecuta un movimiento de PdE (solo el GM responsable). */
async function _mover(desde, hacia, n = 1) {
  const p = pool();
  const disponible = desde === "productor" ? p.productor : p.grupo;
  n = Math.min(n, disponible);
  if (n <= 0) return false;
  await game.settings.set(SYSTEM_ID, desde === "productor" ? "pdeProductor" : "pdeGrupo", disponible - n);
  const destino = hacia === "productor" ? "pdeProductor" : "pdeGrupo";
  await game.settings.set(SYSTEM_ID, destino, setting(destino) + n);
  return true;
}

/** Solicita un movimiento; si no somos GM se envía por socket. */
export async function mover(desde, hacia, n = 1) {
  if (game.user.isGM) return _mover(desde, hacia, n);
  if (!game.users.activeGM) {
    ui.notifications.warn("Hace falta que el productor (GM) esté conectado para mover Puntos de Escalofrío.");
    return false;
  }
  game.socket.emit(SOCKET, { type: "pde", op: "mover", desde, hacia, n, userId: game.user.id });
  return true;
}

export async function handleSocket(data) {
  if (data.type !== "pde" || !isResponsibleGM()) return;
  if (data.op === "mover") await _mover(data.desde, data.hacia, data.n);
}

/** Reinicia la reserva al comienzo de un episodio. */
export async function reiniciar(total = null) {
  if (!game.user.isGM) return;
  total ??= setting("pdeTotal");
  await game.settings.set(SYSTEM_ID, "pdeTotal", total);
  const comun = setting("pdeInicio") === "comun";
  const grupo = comun ? Math.floor(total / 2) : 0;
  await game.settings.set(SYSTEM_ID, "pdeGrupo", grupo);
  await game.settings.set(SYSTEM_ID, "pdeProductor", total - grupo);
  await anunciar(`<b>Nuevo episodio.</b> Hay ${total} Puntos de Escalofrío en juego: ${total - grupo} para el productor y ${grupo} para el grupo.`);
}

/** Cuenta los integrantes conectados (incluido el productor). */
export function integrantesConectados() {
  return game.users.filter(u => u.active).length;
}

async function anunciar(html, { whisper = null, actor = null } = {}) {
  const content = await render("chat/pde.hbs", { html, icon: `${SYSTEM_PATH}/icons/ui/pde.svg` });
  const data = { content, speaker: actor ? ChatMessage.getSpeaker({ actor }) : { alias: "Puntos de Escalofrío" } };
  if (whisper) data.whisper = whisper;
  return ChatMessage.create(data);
}

/**
 * Un investigador gasta un PdE del grupo. Devuelve true si se ha podido gastar.
 * @param {string} uso   clave de DETV.usosPdE
 */
export async function gastarGrupo(uso, { actor = null, detalle = "", silencioso = false } = {}) {
  if (pool().grupo < 1) {
    ui.notifications.warn("El grupo no tiene Puntos de Escalofrío.");
    return false;
  }
  const ok = await mover("grupo", "productor", 1);
  if (!ok) return false;
  if (!silencioso) {
    const quien = actor?.name ?? game.user.name;
    await anunciar(`<b>${esc(quien)}</b> gasta un Punto de Escalofrío: <i>${DETV.usosPdE[uso] ?? uso}</i>.${detalle ? `<br>${detalle}` : ""} El punto vuelve a la reserva del productor.`, { actor });
  }
  return true;
}

/** El grupo elige un uso desde el HUD. */
export async function gastarGrupoDialogo() {
  if (pool().grupo < 1) return ui.notifications.warn("El grupo no tiene Puntos de Escalofrío.");
  const opts = Object.entries(DETV.usosPdE).map(([k, v]) => `<option value="${k}">${v}</option>`).join("");
  const actor = game.user.character;
  const data = await formDialog({
    title: "Gastar un Punto de Escalofrío",
    content: `<div class="detv-form"><div class="form-group"><label>Uso</label><select name="uso">${opts}</select></div>
      <div class="form-group"><label>Detalle (opcional)</label><input type="text" name="detalle" placeholder="¿Qué introduces en la historia?"></div>
      <p class="hint">Para repetir una tirada o mitigar daño mental también puedes usar los botones de las tarjetas del chat.</p></div>`,
    ok: "Gastar", icon: "fa-solid fa-snowflake"
  });
  if (!data) return;
  return gastarGrupo(data.uso, { actor, detalle: esc(data.detalle) });
}

/** El productor gasta un PdE para cambiar de fase a un fantasma. */
export async function gastarProductor() {
  if (!game.user.isGM) return;
  if (pool().productor < 1) return ui.notifications.warn("No te quedan Puntos de Escalofrío.");
  const fantasmas = game.actors.filter(a => a.type === "fantasma");
  if (!fantasmas.length) return ui.notifications.warn("No hay fantasmas en el mundo. Crea uno o impórtalo del bestiario.");
  const escena = canvas?.scene?.tokens?.filter(t => t.actor?.type === "fantasma").map(t => t.actor.id) ?? [];
  const opts = fantasmas.map(f => `<option value="${f.id}" ${escena.includes(f.id) ? "selected" : ""}>${esc(f.name)} — ${DETV.fases[f.system.fase]?.label}</option>`).join("");
  const fases = Object.entries(DETV.fases).map(([k, v]) => `<option value="${k}">${v.label}</option>`).join("");
  const data = await formDialog({
    title: "Gastar PdE: cambiar de fase",
    content: `<div class="detv-form"><div class="form-group"><label>Fantasma</label><select name="id">${opts}</select></div>
      <div class="form-group"><label>Nueva fase</label><select name="fase"><option value="azar">Al azar (1d6)</option>${fases}</select></div>
      <p class="hint">1-2 Aturdimiento · 3-4 Alerta · 5-6 Caza. El punto pasa a la reserva del grupo.</p></div>`,
    ok: "Gastar", icon: "fa-solid fa-snowflake"
  });
  if (!data) return;
  const f = game.actors.get(data.id);
  if (!f) return;
  await _mover("productor", "grupo", 1);
  if (data.fase === "azar") await f.faseAleatoria({ motivo: "Punto de Escalofrío" });
  else await f.cambiarFase(data.fase, { motivo: "Punto de Escalofrío" });
}

/** Ajustes manuales (GM). */
export async function ajustar(campo, delta) {
  if (!game.user.isGM) return;
  const key = campo === "productor" ? "pdeProductor" : campo === "grupo" ? "pdeGrupo" : "pdeTotal";
  await game.settings.set(SYSTEM_ID, key, Math.max(0, setting(key) + delta));
}

export { anunciar };
