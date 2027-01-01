/**
 * Tiradas de Dark Explorers TV: 1d6, pifia en 1, crítico en 6, ventaja/desventaja.
 */
import { DETV, SYSTEM_ID, signed, resultadoDe } from "./config.mjs";
import { render, setting, formDialog, esc, opt } from "./util.mjs";
import { aplicarVisibilidad, MODOS_VISIBILIDAD } from "./compat.mjs";
import { t as tr } from "./i18n.mjs";

const FORMULA = { normal: "1d6", ventaja: "2d6kh", desventaja: "2d6kl" };

/**
 * Pide al usuario los parámetros de la tirada.
 */
export async function opcionesTirada({ actor, atributo = "per", label = "", tipo = "basica", modo = "normal", gadget = null }) {
  const attrs = Object.entries(DETV.atributos).map(([k, v]) => {
    const mod = actor?.system?.atributos?.[k] ?? 0;
    return `<option value="${k}" ${k === atributo ? "selected" : ""}>${v.label} (${signed(mod)})</option>`;
  }).join("");
  const radio = (name, val, txt, cur) =>
    `<label class="detv-radio"><input type="radio" name="${name}" value="${val}" ${val === cur ? "checked" : ""}><span>${txt}</span></label>`;
  const content = `
  <div class="detv-form">
    ${label ? `<p class="detv-form-title">${esc(label)}</p>` : ""}
    <div class="form-group"><label>${tr("dark-explorers.UI.Atributo")}</label><select name="atributo"><option value="">${tr("dark-explorers.UI.Ninguno")}</option>${attrs}</select></div>
    <div class="form-group"><label>${tr("dark-explorers.UI.Tirada")}</label><div class="detv-radios">
      ${radio("tipo", "basica", tr("dark-explorers.UI.Basica"), tipo)}${radio("tipo", "enfrentada", "Enfrentada", tipo)}</div></div>
    <div class="form-group"><label>${tr("dark-explorers.UI.Dados")}</label><div class="detv-radios">
      ${radio("modo", "desventaja", "Desventaja", modo)}${radio("modo", "normal", "Normal", modo)}${radio("modo", "ventaja", "Ventaja", modo)}</div></div>
    <div class="form-group"><label>${tr("dark-explorers.UI.Bonificador")}</label><input type="number" name="bonus" value="0" step="1"></div>
    <div class="form-group"><label>${tr("dark-explorers.UI.Visibilidad")}</label><select name="visibilidad">${Object.entries(MODOS_VISIBILIDAD).map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</select></div>
    <p class="hint">${tr("dark-explorers.UI.EnLasTiradasEnfrentadasSeSuman")} <b>${tr("dark-explorers.UI.Mayus")}</b> ${tr("dark-explorers.UI.AlHacerClicParaTirarSin")}</p>
  </div>`;
  const data = await formDialog({ title: gadget ? tr("dark-explorers.UI.UsarName", { name: gadget.name }) : tr("dark-explorers.UI.TiradaDeInvestigacion"), content, ok: tr("dark-explorers.UI.Tirar"), icon: "fa-solid fa-dice-six" });
  if (!data) return null;
  return { atributo: data.atributo || null, tipo: data.tipo, modo: data.modo, bonus: Number(data.bonus) || 0, rollMode: data.visibilidad || null };
}

/**
 * Realiza una tirada y la publica en el chat.
 * @returns {Promise<ChatMessage>}
 */
export async function tirada({
  actor = null, atributo = null, modo = "normal", tipo = "basica", bonus = 0,
  label = "", gadget = null, repeticion = false, rollMode = null
} = {}) {
  const mod = atributo && actor?.system?.atributos ? Number(actor.system.atributos[atributo]) || 0 : 0;
  const sumarMod = tipo === "enfrentada" || setting("sumarModificador");
  const formulaParts = [FORMULA[modo] ?? "1d6"];
  if (sumarMod && mod) formulaParts.push(signed(mod));
  if (bonus) formulaParts.push(signed(bonus));
  const roll = await new Roll(formulaParts.join(" ").replace(/\+-/g, "-")).evaluate();
  const die = roll.dice[0];
  const natural = die.total;
  const total = roll.total;
  const resultado = resultadoDe(natural, total);

  const ctx = {
    actor, label: label || (atributo ? tr("dark-explorers.UI.TiradaDeLabel", { label: DETV.atributos[atributo].label }) : tr("dark-explorers.UI.Tirada")),
    atributo: atributo ? { ...DETV.atributos[atributo], mod: signed(mod), nivel: DETV.nivelAtributo[String(mod)] } : null,
    tipo, modo, bonus: bonus ? signed(bonus) : null,
    enfrentada: tipo === "enfrentada",
    dados: die.results.map(r => ({ valor: r.result, descartado: !r.active })),
    natural, total, resultado, res: DETV.resultados[resultado],
    repeticion, gadget: null, sumarMod, mod
  };

  if (gadget) {
    ctx.gadget = {
      name: gadget.name, img: gadget.img, tipo: gadget.system.tipo,
      averiado: gadget.system.estado === "averiado"
    };
    if (gadget.system.tipo === "emf" && !opt("controlLecturas")) {
      // Sin control del productor: el EMF marca el resultado del dado
      const nivel = Math.clamp(natural, 1, 5);
      ctx.emf = { nivel, leds: [1, 2, 3, 4, 5].map(n => ({ n, on: n <= nivel })), valida: nivel >= 4 };
    } else {
      ctx.lectura = lecturaInicial(gadget);
    }
  }

  const pool = game.detv?.pde?.pool?.() ?? { grupo: 0, productor: 0 };
  ctx.puedeRepetir = !!actor && pool.grupo > 0;
  ctx.esExito = resultado === "exito" || resultado === "critico";

  const content = await render("chat/tirada.hbs", ctx);
  const flags = {
    [SYSTEM_ID]: {
      card: "tirada", actorUuid: actor?.uuid ?? null, atributo, modo, tipo, bonus, label: ctx.label,
      gadgetUuid: gadget?.uuid ?? null, resultado, natural, total, usado: {},
      lectura: ctx.lectura ? { tipo: ctx.lectura.tipo } : null
    }
  };
  const msgData = {
    speaker: ChatMessage.getSpeaker({ actor }),
    content, rolls: [roll], flags,
    sound: CONFIG.sounds.dice
  };
  aplicarVisibilidad(msgData, rollMode);
  return ChatMessage.create(msgData);
}


/* -------------------------------------------- */
/*  Lecturas de dispositivos                    */
/* -------------------------------------------- */

/** Tipo de pantalla de lectura según el funcionamiento del gadget. */
export function tipoLectura(gadget) {
  const t = gadget?.system?.tipo ?? "generico";
  return ["emf", "binario", "termometro", "texto", "camara"].includes(t) ? t : "generico";
}

export function lecturaInicial(gadget) {
  return {
    tipo: tipoLectura(gadget), pendiente: true, ubicacion: gadget.system.desplegado ? gadget.system.ubicacion : "",
    leds: [1, 2, 3, 4, 5].map(n => ({ n, on: false }))
  };
}

/** Tarjeta de dispositivo sin tirada (uso directo o activado por el productor). */
export async function tarjetaDispositivo({ actor = null, gadget, porProductor = false, lectura = null, whisper = null } = {}) {
  const ctx = {
    actor, porProductor,
    label: porProductor ? `${gadget.name}${actor ? tr("dark-explorers.UI.DeName", { name: actor.name }) : ""}` : tr("dark-explorers.UI.UsaName", { name: gadget.name }),
    gadget: { name: gadget.name, img: gadget.img, averiado: gadget.system.estado === "averiado" },
    lectura: lecturaInicial(gadget)
  };
  const content = await render("chat/dispositivo.hbs", ctx);
  const msg = await ChatMessage.create({
    content, speaker: ChatMessage.getSpeaker({ actor }), ...(whisper ? { whisper } : {}),
    flags: { [SYSTEM_ID]: { card: "dispositivo", actorUuid: actor?.uuid ?? null, gadgetUuid: gadget.uuid, usado: {}, lectura: { tipo: ctx.lectura.tipo, ...(lectura ?? {}) } } }
  });
  return msg;
}
