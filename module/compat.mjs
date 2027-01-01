import { registraDatos } from "./i18n.mjs";
/**
 * Compatibilidad entre Foundry VTT v13 y v14.
 * Todo lo que cambia de una versión a otra pasa por aquí.
 */

/** Generación principal de Foundry (13, 14…). */
export const generacion = () => Number(game.release?.generation ?? game.version?.split(".")[0] ?? 13);

/** Modos de visibilidad de los mensajes. v14 sustituye los «roll modes» por «visibility modes». */
const LEGADO_A_V14 = { publicroll: "public", roll: "public", gmroll: "gm", blindroll: "blind", selfroll: "self" };
const V14_A_LEGADO = { public: "publicroll", gm: "gmroll", blind: "blindroll", self: "selfroll" };

export const MODOS_VISIBILIDAD = {
  "": "Predeterminada (la del chat)",
  public: "Pública",
  gm: "Solo productor (y quien tira)",
  blind: "A ciegas (solo productor)",
  self: "Solo para mí"
};

/**
 * Aplica un modo de visibilidad a los datos de un mensaje.
 * @param {object} data    datos del ChatMessage
 * @param {string|null} modo  "public" | "gm" | "blind" | "self" (o un roll mode heredado); vacío = predeterminado
 */
export function aplicarVisibilidad(data, modo = null) {
  if (typeof ChatMessage.applyMode === "function") {
    const m = modo ? (LEGADO_A_V14[modo] ?? modo) : undefined;
    return ChatMessage.applyMode(data, m);
  }
  let legado = modo ? (V14_A_LEGADO[modo] ?? modo) : null;
  if (!legado) {
    try { legado = game.settings.get("core", "rollMode"); } catch { legado = "publicroll"; }
  }
  return ChatMessage.applyRollMode(data, legado);
}

/** Desregistra una hoja del núcleo sin fallar si la clase ya no existe en esta versión. */
export function quitarHojaCore(DSC, documentClass, sheetClass) {
  if (!sheetClass) return;
  try { DSC.unregisterSheet(documentClass, "core", sheetClass); }
  catch (err) { console.warn("DETV | No se pudo desregistrar la hoja del núcleo:", err); }
}

registraDatos({ MODOS_VISIBILIDAD });
