/**
 * Botones interactivos de las tarjetas de chat.
 */
import { SYSTEM_ID, SOCKET } from "./config.mjs";
import { formDialog, esc, opt, pruebaActiva, gmIds, abrirGuia } from "./util.mjs";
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
  pintarLectura(html, flags.lectura);
  html.querySelectorAll("[data-detv-action]").forEach(btn => {
    btn.addEventListener("click", ev => {
      ev.preventDefault();
      ev.stopPropagation();
      handle(message, btn.dataset.detvAction, btn).catch(err => console.error("DETV |", err));
    });
  });
}

/** Muestra en la tarjeta la lectura que ha decidido el productor. */
function pintarLectura(html, l) {
  const box = html.querySelector("[data-lectura]");
  if (!box || !l) return;
  const hay = l.valor !== undefined || l.texto !== undefined;
  box.classList.toggle("pendiente", !hay);
  if (!hay) return;
  box.classList.add("revelada");
  const txt = box.querySelector(".lt-texto");
  switch (l.tipo) {
    case "emf": {
      const v = Number(l.valor) || 0;
      box.querySelectorAll(".emf-led").forEach((led, i) => led.classList.toggle("on", i < v));
      box.querySelector(".dc-emf")?.classList.toggle("valida", v >= 4);
      const e = box.querySelector(".emf-txt");
      if (e) e.textContent = v >= 4 ? `¡Lectura ${v}!` : v ? `Nivel ${v}` : "Sin lectura";
      break;
    }
    case "binario":
      box.querySelector(".led-si")?.classList.toggle("on", l.valor === "si");
      box.querySelector(".led-no")?.classList.toggle("on", l.valor === "no");
      if (l.valor === "nada") box.classList.add("sin-respuesta");
      break;
    case "termometro":
      if (txt) txt.textContent = l.texto ?? "--,- °C";
      box.classList.toggle("bajo-cero", Number(l.valor) <= 0 && l.valor !== null && l.valor !== undefined && l.valor !== "");
      break;
    default:
      if (txt) txt.textContent = l.texto ?? "";
  }
}

/** Guarda una lectura y lanza el efecto que le corresponde. */
async function fijarLectura(message, datos, efecto = null) {
  const actual = message.flags[SYSTEM_ID].lectura ?? {};
  await message.update({ [`flags.${SYSTEM_ID}.lectura`]: { ...actual, ...datos } });
  if (efecto && opt("efectosAmbientales")) game.detv.fx.emitir(efecto, { silencioso: true });
  else game.detv.mesa.directo.emitir(efecto ?? "lectura");
}

/** Diálogo para marcar una prueba del ente como obtenida a partir de una lectura. */
async function registrarPrueba(message) {
  const fantasmas = game.actors.filter(a => a.type === "fantasma");
  if (!fantasmas.length) return ui.notifications.warn("No hay fantasmas en el mundo.");
  const enEscena = canvas?.scene?.tokens?.find(t => t.actor?.type === "fantasma")?.actor;
  const opciones = fantasmas.flatMap(f => f.items.filter(i => i.type === "prueba" && pruebaActiva(i)).map(i =>
    `<option value="${f.id}.${i.id}" ${f === enEscena && !i.system.obtenida ? "selected" : ""}>${esc(f.name)} · ${esc(i.name)}${i.system.obtenida ? " (ya obtenida)" : ""}</option>`)).join("");
  if (!opciones) return ui.notifications.warn("Los fantasmas no tienen pruebas activas con las reglas actuales.");
  const pool = pde.pool();
  const data = await formDialog({
    title: "Registrar prueba",
    content: `<div class="detv-form">
      <div class="form-group"><label>Prueba</label><select name="ref">${opciones}</select></div>
      <div class="form-group"><label>Cuenta como</label><select name="nivel"><option value="">Su tipo</option><option value="circunstancial">Circunstancial</option><option value="concluyente">Concluyente</option></select></div>
      <div class="form-group"><label>PdE al grupo</label><input type="checkbox" name="pde" ${pool.productor > 0 ? "checked" : "disabled"}></div>
      <div class="form-group"><label>Marcar en el diario</label><input type="checkbox" name="diario"></div>
      <p class="hint">Encontrar una prueba es un éxito: según el manual, un PdE puede pasar al grupo.</p></div>`,
    ok: "Registrar", icon: "fa-solid fa-file-circle-check"
  });
  if (!data) return;
  const [fid, iid] = data.ref.split(".");
  const item = game.actors.get(fid)?.items.get(iid);
  if (!item) return;
  const nivel = data.nivel || (item.system.tipo === "mixta" ? "circunstancial" : item.system.tipo);
  await item.update({ "system.obtenida": nivel });
  if (data.pde) await pde.mover("productor", "grupo", 1);
  if (data.diario && item.system.clave) await game.detv.canal.canalActivo()?.update({ [`system.diario.${item.system.clave}`]: 1 });
  await ChatMessage.create({
    whisper: gmIds(), speaker: { alias: "Productor" },
    content: `<div class="detv-card detv-mini"><b>Prueba registrada:</b> ${esc(item.name)} (${nivel}) en ${esc(item.parent.name)}.${data.pde ? " Un PdE pasa al grupo." : ""}</div>`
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

    /* ---- Lecturas de dispositivos (solo productor) ---- */
    case "lect-emf": {
      if (!game.user.isGM) return;
      const v = Number(btn.dataset.valor);
      return fijarLectura(message, { valor: v }, v >= 4 ? "emf" : null);
    }
    case "lect-si":
    case "lect-no":
      if (!game.user.isGM) return;
      return fijarLectura(message, { valor: accion === "lect-si" ? "si" : "no" }, "golpe");
    case "lect-nada": {
      if (!game.user.isGM) return;
      const tipo = flags.lectura?.tipo;
      const textos = { termometro: "Temperatura normal", camara: "Nada fuera de lo normal", texto: "Solo estática…" };
      return fijarLectura(message, { valor: "nada", texto: textos[tipo] ?? "Sin reacción" });
    }
    case "lect-temp": {
      if (!game.user.isGM) return;
      const data = await formDialog({
        title: "Lectura del termómetro",
        content: `<div class="detv-form"><div class="form-group"><label>Temperatura (°C)</label><input type="number" name="t" value="-2" step="0.1" autofocus></div>
          <p class="hint">Bajo cero cuenta como «descenso pronunciado de temperaturas».</p></div>`,
        ok: "Mostrar"
      });
      if (!data) return;
      const t = Number(data.t);
      return fijarLectura(message, { valor: t, texto: `${t.toLocaleString("es-ES", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} °C` }, t <= 0 ? "escalofrio" : null);
    }
    case "lect-texto": {
      if (!game.user.isGM) return;
      const tipo = flags.lectura?.tipo;
      const ph = { texto: "«…sal de aquí…», risas, tu nombre…", camara: "Una sombra cruza el pasillo; un orbe flota sobre la cama…" }[tipo] ?? "El sensor pita; los puntos láser se distorsionan…";
      const data = await formDialog({
        title: "Lectura del dispositivo",
        content: `<div class="detv-form"><div class="form-group stacked"><label>Lo que registra</label><input type="text" name="texto" placeholder="${ph}" autofocus></div></div>`,
        ok: "Revelar", icon: "fa-solid fa-ghost"
      });
      if (!data?.texto) return;
      return fijarLectura(message, { valor: "texto", texto: data.texto }, tipo === "texto" ? "interferencia" : null);
    }
    case "rec-actividad": {
      if (!game.user.isGM) return;
      const entes = canvas?.scene?.tokens?.filter(t => t.actor?.type === "fantasma").map(t => t.actor) ?? [];
      const lista = entes.length ? [...new Set(entes)] : game.actors.filter(a => a.type === "fantasma");
      for (const f of lista) await f.update({ "system.actividad.value": Math.min(5, f.system.actividad.value + 1) });
      ui.notifications.info(`Actividad +1: ${lista.map(f => f.name).join(", ") || "ningún ente"}.`);
      return marcar(message, accion);
    }
    case "rec-drenaje":
      if (!game.user.isGM) return;
      await marcar(message, accion);
      return game.detv.mesa.drenaje();

    case "abrir-guia":
      return abrirGuia(btn.dataset.pagina || null);

    case "fx-publico":
      if (!game.user.isGM) return;
      await marcar(message, accion);
      return game.detv.fx.emitir(btn.dataset.fx);

    case "registrar-prueba":
      if (!game.user.isGM) return;
      return registrarPrueba(message);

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
