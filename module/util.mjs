import { SYSTEM_ID, SYSTEM_PATH } from "./config.mjs";
import { t as tr } from "./i18n.mjs";

export const render = (path, data) =>
  foundry.applications.handlebars.renderTemplate(`${SYSTEM_PATH}/templates/${path}`, data);

export const enrich = (html, opts = {}) =>
  foundry.applications.ux.TextEditor.implementation.enrichHTML(html ?? "", opts);

export const setting = key => game.settings.get(SYSTEM_ID, key);

export const esc = s => foundry.utils.escapeHTML(String(s ?? ""));

/** El GM activo con menor id ejecuta las operaciones privilegiadas. */
export const isResponsibleGM = () => game.users.activeGM?.isSelf ?? false;


/** Diálogo con formulario. Devuelve el objeto del formulario o null si se cancela. */
export async function formDialog({ title, content, ok = "Aceptar", icon: ico = "fa-solid fa-check", width = 420, classes = [] }) {
  try {
    return await foundry.applications.api.DialogV2.wait({
      window: { title, icon: "fa-solid fa-ghost" },
      classes: ["detv", "detv-dialog", ...classes],
      position: { width },
      content,
      rejectClose: false,
      buttons: [
        {
          action: "ok", label: ok, icon: ico, default: true,
          callback: (event, button) => new foundry.applications.ux.FormDataExtended(button.form).object
        },
        { action: "cancel", label: tr("dark-explorers.UI.Cancelar"), icon: "fa-solid fa-xmark", callback: () => null }
      ]
    });
  } catch (err) {
    return null;
  }
}

/** Lista de usuarios GM para mensajes susurrados. */
export const gmIds = () => game.users.filter(u => u.isGM).map(u => u.id);

/** Sonido de interfaz mediante WebAudio (sin archivos externos). */
let _ctx;
export function audioCtx() {
  if (!_ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    _ctx = new AC();
  }
  if (_ctx.state === "suspended") _ctx.resume();
  return _ctx;
}

export function volume() {
  try { return game.settings.get("core", "globalInterfaceVolume") ?? 0.5; }
  catch { return 0.5; }
}

/* -------------------------------------------- */
/*  Reglas opcionales                           */
/* -------------------------------------------- */

/** Lee una regla opcional o extra sin fallar si aún no está registrada. */
export function opt(key) {
  try { return game.settings.get(SYSTEM_ID, key); } catch { return false; }
}

export const modoPhasmo = () => opt("modoPhasmo");

/** ¿La prueba cuenta con las reglas activas? ("" ambas, "base", "phasmo") */
export function pruebaActiva(item) {
  const m = item?.system?.modo ?? "";
  if (!m) return true;
  return m === (modoPhasmo() ? "phasmo" : "base");
}

/** Abre la guía del productor (opcionalmente en una página concreta). */
export async function abrirGuia(pagina = null) {
  const pack = game.packs.get(`${SYSTEM_ID}.reglas`);
  if (!pack) return;
  const idx = await pack.getIndex();
  const e = idx.find(x => x.name === "DETV · Guía del productor y configuración") ?? idx.contents?.[0];
  if (!e) return;
  const doc = await pack.getDocument(e._id);
  const page = pagina ? doc.pages.getName(pagina) : null;
  return doc.sheet.render({ force: true, ...(page ? { pageId: page.id } : {}) });
}

/* -------------------------------------------- */
/*  Accesibilidad de teclado                    */
/* -------------------------------------------- */

const CLICABLES = "[data-action]:not(button,input,select,textarea,a[href]),[data-detv-action]:not(button),[data-hud]:not(button)";

/** Da rol de botón y foco de teclado a los elementos clicables que no son botones. */
export function accesible(root) {
  root?.querySelectorAll?.(CLICABLES).forEach(el => {
    if (!el.hasAttribute("role")) el.setAttribute("role", "button");
    if (!el.hasAttribute("tabindex")) el.tabIndex = 0;
    if (!el.hasAttribute("aria-label") && !el.textContent.trim()) {
      const t = el.dataset.tooltip || el.getAttribute("title");
      if (t) el.setAttribute("aria-label", t);
    }
  });
}

/** Enter y Espacio activan esos elementos como si fueran botones (un solo oyente para todo). */
export function activarTeclado() {
  document.addEventListener("keydown", ev => {
    if (ev.key !== "Enter" && ev.key !== " ") return;
    const el = ev.target;
    if (!(el instanceof HTMLElement) || !el.matches(CLICABLES) || el.getAttribute("role") !== "button") return;
    ev.preventDefault();
    el.click();
  });
}
