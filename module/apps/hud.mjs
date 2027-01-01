/**
 * Panel flotante de Puntos de Escalofrío y herramientas del productor.
 */
import { SYSTEM_ID, SYSTEM_PATH } from "../config.mjs";
import { render, setting } from "../util.mjs";
import * as pde from "../pde.mjs";
import * as fx from "../fx.mjs";
import { generarCaso, publicarEpisodio, generarFantasma } from "../canal.mjs";
import * as mesa from "../mesa.mjs";
import { opt, abrirGuia, accesible } from "../util.mjs";

let el = null;

export async function renderHUD() {
  if (!setting("mostrarHUD")) { el?.remove(); el = null; return; }
  const p = pde.pool();
  const tokens = (n, cls) => Array.from({ length: Math.min(200, Math.max(0, n)) }, () => ({ cls }));
  const data = {
    isGM: game.user.isGM,
    p,
    prod: tokens(p.productor, "productor"),
    grupo: tokens(p.grupo, "grupo"),
    descuadre: p.productor + p.grupo !== p.total,
    efectos: opt("efectosAmbientales") ? Object.entries(fx.EFECTOS).map(([k, v]) => ({ k, ...v })) : [],
    t: { rec: opt("relojREC"), directo: opt("directoChat"), caza: opt("cazaInteractiva"), herramientas: opt("herramientasProductor"), eventos: opt("eventosParanormales") },
    icon: `${SYSTEM_PATH}/icons/ui/pde.svg`,
    plegado: setting("hudPlegado"),
    grabando: mesa.grabando(),
    directo: setting("directo")
  };
  const html = await render("apps/hud.hbs", data);
  if (!el) {
    el = document.createElement("section");
    el.id = "detv-hud";
    document.body.appendChild(el);
    const pos = setting("hudPos");
    if (pos?.left != null) Object.assign(el.style, { left: `${pos.left}px`, top: `${pos.top}px` });
    el.addEventListener("click", onClick);
    el.addEventListener("pointerdown", onDragStart);
  }
  el.innerHTML = html;
  el.classList.toggle("plegado", data.plegado);
  accesible(el);
}

async function onClick(ev) {
  const b = ev.target.closest("[data-hud]");
  if (!b) return;
  ev.preventDefault();
  const a = b.dataset.hud;
  switch (a) {
    case "plegar": return game.settings.set(SYSTEM_ID, "hudPlegado", !setting("hudPlegado"));
    case "gastar-grupo": return pde.gastarGrupoDialogo();
    case "gastar-productor": return pde.gastarProductor();
    case "dar": return pde.mover("productor", "grupo", 1);
    case "quitar": return pde.mover("grupo", "productor", 1);
    case "reiniciar": return pde.reiniciar();
    case "conectados": return pde.reiniciar(pde.integrantesConectados());
    case "total+": return pde.ajustar("total", 1);
    case "total-": return pde.ajustar("total", -1);
    case "fx": return fx.emitir(b.dataset.fx);
    case "caso": return generarCaso();
    case "fantasma": return generarFantasma();
    case "publicar": return publicarEpisodio();
    case "sala": return game.detv.salaControl();
    case "guia": return abrirGuia();
    case "reglas": return new (game.settings.menus.get("dark-explorers.reglasMenu").type)().render({ force: true });
    case "rec": return mesa.rec("toggle");
    case "rec-reset": return mesa.rec("reset");
    case "directo": return game.settings.set(SYSTEM_ID, "directo", !setting("directo"));
    case "caza": {
      const f = canvas?.scene?.tokens?.find(t => t.actor?.type === "fantasma")?.actor ?? game.actors.find(a => a.type === "fantasma");
      return f ? f.iniciarCaza() : mesa.caza.iniciar({ duracion: setting("duracionCaza") });
    }
    case "drenaje": return mesa.drenaje();
    case "evento": return mesa.eventoAleatorio();
  }
}

function onDragStart(ev) {
  const handle = ev.target.closest(".detv-hud-handle");
  if (!handle || ev.target.closest("[data-hud]")) return;
  ev.preventDefault();
  const r = el.getBoundingClientRect();
  const dx = ev.clientX - r.left, dy = ev.clientY - r.top;
  const move = e => {
    el.style.left = `${Math.clamp(e.clientX - dx, 0, window.innerWidth - 60)}px`;
    el.style.top = `${Math.clamp(e.clientY - dy, 0, window.innerHeight - 40)}px`;
  };
  const up = () => {
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", up);
    game.settings.set(SYSTEM_ID, "hudPos", { left: parseInt(el.style.left), top: parseInt(el.style.top) });
  };
  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", up);
}
