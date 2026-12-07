/**
 * Botones interactivos de las tarjetas de chat.
 */
import { SYSTEM_ID, SOCKET } from "./config.mjs";
import { formDialog, esc } from "./util.mjs";
import { tirada } from "./dice.mjs";
import * as pde from "./pde.mjs";

export function onRenderChatMessage(message, html) {
  const flags = message.flags?.[SYSTEM_ID];
  if (!flags) return;
  const isGM = game.user.isGM;

  // Visibilidad de botones
  html.querySelectorAll("[data-gm-only]").forEach(el => { if (!isGM) el.remove(); });
  html.querySelectorAll("[data-owner-only]").forEach(el => {
    const actor = flags.actorUuid ? fromUuidSync(flags.actorUuid) : null;
    if (!(isGM || actor?.isOwner)) el.remove();
  });
  // Botones ya utilizados
  for (const [k, v] of Object.entries(flags.usado ?? {})) {
    if (!v) continue;
    html.querySelectorAll(`[data-detv-action="${k}"]`).forEach(b => {
      b.disabled = true; b.classList.add("usado");
    });
  }
  // Respuesta del más allá
  if (flags.respuesta) {
    const box = html.querySelector(".detv-respuesta");
    if (box) {
      box.classList.add("visible", `r-${flags.respuesta.tipo}`);
      const t = box.querySelector(".detv-respuesta-texto");
      if (t) t.textContent = flags.respuesta.texto;
      if (flags.respuesta.tipo === "si") box.querySelector(".led-si")?.classList.add("on");
      if (flags.respuesta.tipo === "no") box.querySelector(".led-no")?.classList.add("on");
    }
  }
  html.querySelectorAll("[data-detv-action]").forEach(btn => {
    btn.addEventListener("click", ev => {
      ev.preventDefault();
      ev.stopPropagation();
      handle(message, btn.dataset.detvAction, btn).catch(err => console.error("DETV |", err));
    });
  });
}

/** Marca un botón como usado; si no somos dueños del mensaje, se lo pide al GM. */
async function marcar(message, accion) {
  if (message.isOwner || game.user.isGM) return message.setFlag(SYSTEM_ID, `usado.${accion}`, true);
  game.socket.emit(SOCKET, { type: "marcar", messageId: message.id, accion });
}

async function handle(message, accion, btn) {
  const flags = message.flags[SYSTEM_ID];
  const actor = flags.actorUuid ? await fromUuid(flags.actorUuid) : null;

  switch (accion) {
    /* ---- Puntos de Escalofrío según el resultado ---- */
    case "pde-grupo":
      if (!game.user.isGM) return;
      if (pde.pool().productor < 1) return ui.notifications.warn("El productor no tiene PdE que ceder.");
      await pde.mover("productor", "grupo", 1);
      await pde.anunciar(`El éxito de <b>${esc(actor?.name ?? "el grupo")}</b> hace que un Punto de Escalofrío pase al grupo.`);
      return marcar(message, accion);

    case "pde-productor":
      if (!game.user.isGM) return;
      if (pde.pool().grupo < 1) return ui.notifications.warn("El grupo no tiene PdE.");
      await pde.mover("grupo", "productor", 1);
      await pde.anunciar(`El fracaso de <b>${esc(actor?.name ?? "el grupo")}</b> devuelve un Punto de Escalofrío al productor.`);
      return marcar(message, accion);

    /* ---- Repetir tirada gastando un PdE ---- */
    case "repetir": {
      if (flags.usado?.repetir) return;
      const ok = await pde.gastarGrupo("repetir", { actor, silencioso: true });
      if (!ok) return;
      await marcar(message, accion);
      const gadget = flags.gadgetUuid ? await fromUuid(flags.gadgetUuid) : null;
      return tirada({
        actor, atributo: flags.atributo, modo: flags.modo, tipo: flags.tipo, bonus: flags.bonus,
        label: flags.label, gadget, repeticion: true
      });
    }

    /* ---- Mitigar daño mental ---- */
    case "mitigar": {
      if (!actor || flags.usado?.mitigar) return;
      const ok = await pde.gastarGrupo("mitigar", { actor, detalle: `Recupera ${flags.perdida} EM.` });
      if (!ok) return;
      await actor.update({
        "system.em.value": Math.min(actor.system.em.max, actor.system.em.value + flags.perdida),
        "system.estado.panico": false
      }, { detvSilencio: true });
      await actor.toggleStatusEffect("panico", { active: false });
      return marcar(message, accion);
    }

    case "panico":
      if (!actor || flags.usado?.panico) return;
      await marcar(message, accion);
      return actor.tirarPanico();

    /* ---- Respuestas del más allá (solo productor) ---- */
    case "resp-si":
    case "resp-no":
      if (!game.user.isGM) return;
      await message.setFlag(SYSTEM_ID, "respuesta", { tipo: accion === "resp-si" ? "si" : "no", texto: accion === "resp-si" ? "SÍ" : "NO" });
      return game.detv.fx.emitir("golpe");

    case "resp-texto": {
      if (!game.user.isGM) return;
      const data = await formDialog({
        title: "Respuesta del otro lado",
        content: `<div class="detv-form"><div class="form-group stacked"><label>Lo que registra el dispositivo</label>
          <input type="text" name="texto" placeholder="«…sal de aquí…», -4 °C, garabatos ilegibles…" autofocus></div></div>`,
        ok: "Revelar", icon: "fa-solid fa-ghost"
      });
      if (!data?.texto) return;
      await message.setFlag(SYSTEM_ID, "respuesta", { tipo: "texto", texto: data.texto });
      return game.detv.fx.emitir("interferencia");
    }

    /* ---- Resultado de un encuentro de caza ---- */
    case "caza-em": {
      if (!game.user.isGM) return;
      const objetivo = await fromUuid(flags.objetivoUuid);
      if (!objetivo) return;
      const data = await formDialog({
        title: "Pérdida de Estabilidad Mental",
        content: `<div class="detv-form"><div class="form-group"><label>EM que pierde ${esc(objetivo.name)}</label><input type="number" name="n" value="2" min="0"></div></div>`,
        ok: "Aplicar"
      });
      if (!data) return;
      await objetivo.modificar("em", -Math.abs(Number(data.n) || 0));
      return marcar(message, accion);
    }

    case "caza-muerte": {
      if (!game.user.isGM) return;
      const objetivo = await fromUuid(flags.objetivoUuid);
      if (!objetivo) return;
      await objetivo.update({ "system.pv.value": 0, "system.estado.muerto": true }, { detvSilencio: true });
      await objetivo.toggleStatusEffect("muerto", { active: true, overlay: true });
      await ChatMessage.create({
        content: `<div class="detv-card detv-obituario"><div class="detv-stamp fallecido">FALLECIDO</div><p><b>${esc(objetivo.name)}</b> no volverá a subir vídeos. Recordad: la muerte de un investigador impide publicar el episodio.</p></div>`,
        speaker: { alias: "YouVideo · Aviso" }
      });
      return marcar(message, accion);
    }
  }
}
