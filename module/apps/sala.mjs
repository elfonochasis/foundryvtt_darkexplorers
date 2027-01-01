/**
 * Sala de control del productor: grupo, entes, dispositivos desplegados y herramientas en una sola ventana.
 */
import { DETV, SYSTEM_ID, SYSTEM_PATH } from "../config.mjs";
import { opt, modoPhasmo, formDialog, esc, gmIds } from "../util.mjs";
import { tarjetaDispositivo, tipoLectura } from "../dice.mjs";
import * as fx from "../fx.mjs";
import * as mesa from "../mesa.mjs";
import * as pde from "../pde.mjs";
import { generarCaso, publicarEpisodio } from "../canal.mjs";
import { t as tr } from "../i18n.mjs";

const { HandlebarsApplicationMixin, ApplicationV2 } = foundry.applications.api;

export class SalaControl extends HandlebarsApplicationMixin(ApplicationV2) {
  static DEFAULT_OPTIONS = {
    id: "detv-sala", classes: ["detv", "detv-sala"],
    window: { title: "dark-explorers.UI.SalaDeControlDelProductor", icon: "fa-solid fa-tower-observation", resizable: true },
    position: { width: 760, height: 760 },
    actions: {
      ficha: SalaControl.#ficha,
      recurso: SalaControl.#recurso,
      susurro: SalaControl.#susurro,
      fase: SalaControl.#fase,
      actividad: SalaControl.#actividad,
      caza: SalaControl.#caza,
      lectura: SalaControl.#lectura,
      herramienta: SalaControl.#herramienta,
      fx: SalaControl.#fx
    }
  };
  static PARTS = { main: { template: `${SYSTEM_PATH}/templates/apps/sala.hbs`, scrollable: [".sala-scroll"] } };

  static abrir() {
    if (!game.user.isGM) return;
    if (!opt("herramientasProductor")) return ui.notifications.info(tr("dark-explorers.UI.ActivaHerramientasDelProductorEnReglas"));
    game.detv.sala ??= new SalaControl();
    return game.detv.sala.render({ force: true });
  }

  async _prepareContext() {
    const investigadores = game.actors.filter(a => a.type === "investigador" && a.hasPlayerOwner);
    const lista = investigadores.length ? investigadores : game.actors.filter(a => a.type === "investigador");
    const enEscena = canvas?.scene?.tokens?.filter(t => t.actor?.type === "fantasma").map(t => t.actor) ?? [];
    const entes = (enEscena.length ? [...new Set(enEscena)] : game.actors.filter(a => a.type === "fantasma")).slice(0, 6);
    const dispositivos = [];
    for (const a of lista) {
      for (const g of a.items.filter(i => i.type === "gadget" && (i.system.desplegado || i.system.encendido))) {
        dispositivos.push({
          actorId: a.id, itemId: g.id, name: g.name, img: g.img, actor: a.name,
          ubicacion: g.system.desplegado ? (g.system.ubicacion || "desplegado") : tr("dark-explorers.UI.EnMano2"),
          tipo: DETV.tiposGadget[g.system.tipo] ?? g.system.tipo, estado: g.system.estado, desplegado: g.system.desplegado,
          lectura: tipoLectura(g)
        });
      }
    }
    dispositivos.sort((x, y) => Number(y.desplegado) - Number(x.desplegado));
    return {
      phasmo: modoPhasmo(),
      grupo: lista.map(a => ({
        id: a.id, name: a.name, img: a.img, pv: a.system.pv, em: a.system.em, cordura: a.system.cordura,
        muerto: a.system.estado.muerto, panico: a.system.em.value <= 0, inconsciente: a.system.pv.value <= 0,
        escondido: a.statuses?.has("escondido"), jugadores: game.users.filter(u => !u.isGM && a.testUserPermission(u, "OWNER")).map(u => u.name).join(", ")
      })),
      entes: entes.map(f => ({
        id: f.id, name: f.name, img: f.img, fase: f.system.fase, actividad: f.system.actividad.value,
        fases: Object.entries(DETV.fases).map(([k, v]) => ({ k, label: v.label, on: f.system.fase === k })),
        cordura: modoPhasmo() ? f.system.cordura : null, recuento: f.system.recuento
      })),
      dispositivos,
      pool: pde.pool(),
      t: {
        caza: opt("cazaInteractiva"), efectos: opt("efectosAmbientales"), eventos: opt("eventosParanormales"),
        rec: opt("relojREC"), grabando: mesa.grabando(), directo: opt("directoChat"), directoOn: game.settings.get(SYSTEM_ID, "directo")
      },
      efectos: Object.entries(fx.EFECTOS).map(([k, v]) => ({ k, ...v }))
    };
  }

  static #ficha(event, target) { game.actors.get(target.dataset.actor)?.sheet.render({ force: true }); }

  static #recurso(event, target) {
    const { actor, recurso, delta } = target.dataset;
    return game.actors.get(actor)?.modificar(recurso, Number(delta));
  }

  static async #susurro(event, target) {
    const actor = game.actors.get(target.dataset.actor);
    if (!actor) return;
    const users = game.users.filter(u => !u.isGM && actor.testUserPermission(u, "OWNER"));
    const efectos = opt("efectosAmbientales") ? Object.entries(fx.EFECTOS).filter(([k]) => k !== "caza").map(([k, v]) => `<option value="${k}">${v.label}</option>`).join("") : "";
    const data = await formDialog({
      title: tr("dark-explorers.UI.SusurroAName", { name: actor.name }),
      content: `<div class="detv-form">
        <div class="form-group stacked"><label>${tr("dark-explorers.UI.LoQueSoloNotaEsteInvestigador")}</label><input type="text" name="texto" placeholder="${tr("dark-explorers.UI.AlgoTeRozaLaNucaNadie")}" autofocus></div>
        ${efectos ? `<div class="form-group"><label>${tr("dark-explorers.UI.EfectoSoloEnSuPantalla")}</label><select name="efecto"><option value="">${tr("dark-explorers.UI.Ninguno")}</option>${efectos}</select></div>` : ""}
        <div class="form-group"><label>${tr("dark-explorers.UI.PierdeEm")}</label><input type="number" name="em" value="0" min="0"></div>
        <p class="hint">${tr("dark-explorers.UI.IdealParaSensitivosYParaFantasmas")}</p></div>`,
      ok: "Susurrar", icon: "fa-solid fa-ear-listen"
    });
    if (!data?.texto) return;
    await ChatMessage.create({
      whisper: [...users.map(u => u.id), ...gmIds()], speaker: { alias: tr("dark-explorers.UI.SoloTuLoNotas") },
      content: `<div class="detv-card detv-susurro"><header class="dc-head"><img src="${actor.img}" alt=""><div><h4>${esc(actor.name)}</h4><span class="dc-meta">${tr("dark-explorers.UI.SoloTuLoNotas2")}</span></div></header><p class="dc-texto">${esc(data.texto)}</p></div>`
    });
    if (data.efecto && users.length) fx.emitir(data.efecto, { users: users.map(u => u.id), silencioso: true });
    if (Number(data.em) > 0) await actor.modificar("em", -Number(data.em));
  }

  static #fase(event, target) { return game.actors.get(target.dataset.actor)?.cambiarFase(target.dataset.fase); }

  static #actividad(event, target) {
    const f = game.actors.get(target.dataset.actor);
    if (!f) return;
    return f.update({ "system.actividad.value": Math.clamp(f.system.actividad.value + Number(target.dataset.delta), 0, 5) });
  }

  static #caza(event, target) { return game.actors.get(target.dataset.actor)?.iniciarCaza(); }

  static #lectura(event, target) {
    const actor = game.actors.get(target.dataset.actor);
    const item = actor?.items.get(target.dataset.item);
    if (item) return tarjetaDispositivo({ actor, gadget: item, porProductor: true });
  }

  static #fx(event, target) { return fx.emitir(target.dataset.fx); }

  static #herramienta(event, target) {
    switch (target.dataset.h) {
      case "drenaje": return mesa.drenaje();
      case "evento": return mesa.eventoAleatorio();
      case "rec": return mesa.rec("toggle");
      case "directo": return game.settings.set(SYSTEM_ID, "directo", !game.settings.get(SYSTEM_ID, "directo"));
      case "terminar": return mesa.caza.terminar();
      case "pde": return pde.gastarProductor();
      case "reiniciar": return pde.reiniciar();
      case "caso": return generarCaso();
      case "publicar": return publicarEpisodio();
    }
  }
}

/** Refresca la sala (con retardo) cuando cambian actores u objetos. */
let _t = null;
export function refrescarSala() {
  const sala = game.detv?.sala;
  if (!sala?.rendered) return;
  clearTimeout(_t);
  _t = setTimeout(() => sala.render(), 250);
}
