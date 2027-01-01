/**
 * Fichas de actor (ApplicationV2) de Dark Explorers TV.
 */
import { DETV, SYSTEM_ID, SYSTEM_PATH, signed, deducirEntes } from "../config.mjs";
import { enrich, setting, formDialog, esc, opt, modoPhasmo, pruebaActiva } from "../util.mjs";
import { limitesGadgets, publicarEpisodio, canalActivo } from "../canal.mjs";
import { tarjetaDispositivo } from "../dice.mjs";
import * as fx from "../fx.mjs";
import * as mesa from "../mesa.mjs";
import { t as tr, registraDatos } from "../i18n.mjs";

import { delFormulario, listaViva } from "../guardado.mjs";
const { HandlebarsApplicationMixin } = foundry.applications.api;
const { ActorSheetV2 } = foundry.applications.sheets;

const T = p => `${SYSTEM_PATH}/templates/actor/${p}`;

/* ============================================================ */
/*  Base                                                        */
/* ============================================================ */

class DetvActorSheet extends HandlebarsApplicationMixin(ActorSheetV2) {
  /** Lo que el esquema rechazaría se ajusta o se queda como estaba: un solo valor malo no puede dejar la hoja sin guardar. */
  _processFormData(ev, form, fd) { return delFormulario(this, super._processFormData(ev, form, fd)); }

  static DEFAULT_OPTIONS = {
    classes: ["detv", "sheet", "actor"],
    form: { submitOnChange: true },
    window: { resizable: true },
    actions: {
      editarImagen: DetvActorSheet.#editarImagen,
      crearItem: DetvActorSheet.#crearItem,
      editarItem: DetvActorSheet.#editarItem,
      borrarItem: DetvActorSheet.#borrarItem,
      chatItem: DetvActorSheet.#chatItem,
      tirar: DetvActorSheet.#tirar,
      recurso: DetvActorSheet.#recurso,
      abrirCompendio: DetvActorSheet.#abrirCompendio
    }
  };

  /** Pestañas: [{id, label, icon}] */
  static TABS_DEF = [];
  static TAB_INICIAL = null;

  async _prepareContext(options) {
    const ctx = await super._prepareContext(options);
    const actor = this.document;
    const grupo = "primary";
    this.tabGroups[grupo] ??= this.constructor.TAB_INICIAL;
    Object.assign(ctx, {
      actor, system: actor.system, systemFields: actor.system.schema.fields,
      config: DETV, isGM: game.user.isGM, owner: actor.isOwner, editable: this.isEditable,
      sysPath: SYSTEM_PATH,
      reglas: {
        phasmo: modoPhasmo(), usos: opt("equipoExtra"), efectos: opt("efectosAmbientales"), caza: opt("cazaInteractiva"),
        eventos: opt("eventosParanormales"), herramientas: opt("herramientasProductor"), metas: opt("metasIntermedias"),
        control: opt("controlLecturas")
      },
      tabs: this.constructor.TABS_DEF.map(t => ({ ...t, group: grupo, active: this.tabGroups[grupo] === t.id, cssClass: this.tabGroups[grupo] === t.id ? "active" : "" }))
    });
    ctx.tab = Object.fromEntries(ctx.tabs.map(t => [t.id, t]));
    ctx.enriched = {};
    for (const [k, f] of Object.entries(actor.system.schema.fields)) {
      if (f instanceof foundry.data.fields.HTMLField) {
        ctx.enriched[k] = await enrich(actor.system[k], { secrets: actor.isOwner, relativeTo: actor, rollData: actor.getRollData() });
      }
    }
    return ctx;
  }

  _onRender(context, options) {
    super._onRender(context, options);
    this._bindDropFallback();
    // Arrastrar objetos de la ficha
    this.element.querySelectorAll("[data-item-id][draggable]").forEach(li => {
      li.addEventListener("dragstart", ev => {
        const item = this.document.items.get(li.dataset.itemId);
        if (item) ev.dataTransfer.setData("text/plain", JSON.stringify(item.toDragData()));
      });
    });
  }

  /** Respaldo por si la versión de Foundry no trae arrastrar y soltar en ActorSheetV2. */
  _bindDropFallback() {
    if (typeof ActorSheetV2.prototype._onDropItem === "function" || this._detvDrop) return;
    this._detvDrop = true;
    this.element.addEventListener("dragover", ev => ev.preventDefault());
    this.element.addEventListener("drop", async ev => {
      ev.preventDefault();
      if (!this.isEditable) return;
      let data;
      try { data = JSON.parse(ev.dataTransfer.getData("text/plain")); } catch { return; }
      if (data?.type !== "Item") return;
      const item = await Item.implementation.fromDropData(data);
      if (!item || item.parent === this.document) return;
      return this.document.createEmbeddedDocuments("Item", [item.toObject()]);
    });
  }

  _getItem(target) {
    const id = target.closest("[data-item-id]")?.dataset.itemId;
    return this.document.items.get(id);
  }

  static async #editarImagen(event, target) {
    if (!this.isEditable) return;
    const attr = target.dataset.edit ?? "img";
    const current = foundry.utils.getProperty(this.document, attr);
    const FP = foundry.applications.apps.FilePicker.implementation;
    const fp = new FP({ type: "image", current, callback: path => this.document.update({ [attr]: path }) });
    return fp.browse();
  }

  static async #crearItem(event, target) {
    const type = target.dataset.type;
    const extra = target.dataset.categoria ? { categoria: target.dataset.categoria } : {};
    const nombres = { gadget: tr("dark-explorers.UI.NuevoGadget"), arquetipo: tr("dark-explorers.UI.NuevoArquetipo"), caracteristica: tr("dark-explorers.UI.NuevaCaracteristica"), prueba: tr("dark-explorers.UI.NuevaPrueba") };
    const [item] = await this.document.createEmbeddedDocuments("Item", [{ name: nombres[type] ?? tr("dark-explorers.UI.NuevoObjeto"), type, system: extra }]);
    item?.sheet.render({ force: true });
  }

  static #editarItem(event, target) { this._getItem(target)?.sheet.render({ force: true }); }

  static async #borrarItem(event, target) {
    const item = this._getItem(target);
    if (!item) return;
    const ok = await foundry.applications.api.DialogV2.confirm({
      window: { title: tr("dark-explorers.UI.Eliminar") }, content: `<p>${tr("dark-explorers.UI.Eliminar2")} <b>${esc(item.name)}</b>?</p>`, rejectClose: false
    });
    if (ok) return item.delete();
  }

  static #chatItem(event, target) { return this._getItem(target)?.mostrar(); }

  static #tirar(event, target) {
    const at = target.dataset.atributo;
    return this.document.tirarAtributo(at, { rapido: event.shiftKey, tipo: target.dataset.tipo ?? "basica" });
  }

  static #recurso(event, target) {
    const { recurso, delta } = target.dataset;
    return this.document.modificar(recurso, Number(delta));
  }

  static #abrirCompendio(event, target) {
    game.packs.get(`${SYSTEM_ID}.${target.dataset.pack}`)?.render({ force: true });
  }
}

/* ============================================================ */
/*  Investigador                                                */
/* ============================================================ */

export class InvestigadorSheet extends DetvActorSheet {
  static DEFAULT_OPTIONS = {
    classes: ["investigador"],
    position: { width: 820, height: 860 },
    actions: {
      usarGadget: InvestigadorSheet.#usarGadget,
      toggleGadget: InvestigadorSheet.#toggleGadget,
      estadoGadget: InvestigadorSheet.#estadoGadget,
      generarAtributos: InvestigadorSheet.#generarAtributos,
      recuperarse: InvestigadorSheet.#recuperarse,
      rasgo: InvestigadorSheet.#rasgo,
      panico: InvestigadorSheet.#panico,
      ajustarAtributo: InvestigadorSheet.#ajustarAtributo,
      recargar: InvestigadorSheet.#recargar,
      activarLectura: InvestigadorSheet.#activarLectura
    }
  };

  static PARTS = { sheet: { template: T("investigador.hbs"), scrollable: [".detv-scroll"] } };
  static TABS_DEF = [
    { id: "expediente", label: "Expediente", icon: "fa-solid fa-folder-open" },
    { id: "equipo", label: "Equipo", icon: "fa-solid fa-satellite-dish" },
    { id: "historia", label: "Historia", icon: "fa-solid fa-feather" }
  ];
  static TAB_INICIAL = "expediente";

  async _prepareContext(options) {
    const ctx = await super._prepareContext(options);
    const s = this.document.system;
    ctx.atributos = Object.entries(DETV.atributos).map(([k, v]) => ({
      key: k, ...v, valor: s.atributos[k], signo: signed(s.atributos[k]), nivel: DETV.nivelAtributo[String(s.atributos[k])]
    }));
    const seg = (r, tipo) => Array.from({ length: Math.min(200, r.max) }, (_, i) => {
      const on = i < r.value;
      const ratio = r.value / r.max;
      return { n: i + 1, on, tono: tipo === "em" ? (ratio > .67 ? "verde" : ratio > .34 ? "ambar" : "rojo") : "rojo" };
    });
    ctx.pvSeg = seg(s.pv, "pv");
    ctx.emSeg = seg(s.em, "em");
    ctx.cordura = { estable: tr("dark-explorers.UI.CorduraEstable"), alterada: tr("dark-explorers.UI.NerviosAFlorDePiel"), limite: tr("dark-explorers.UI.AlLimiteElEnteTeVe"), panico: tr("dark-explorers.UI.Panico3") }[s.cordura];
    const arq = s.arquetipo;
    ctx.arquetipo = arq ? {
      id: arq.id, name: arq.name, img: arq.img, lema: arq.system.lema,
      clave: arq.system.atributoClave ? DETV.atributos[arq.system.atributoClave].abbr : null,
      positivos: arq.system.positivos.filter(Boolean), negativos: arq.system.negativos.filter(Boolean)
    } : null;
    // Gadgets
    const gadgets = this.document.items.filter(i => i.type === "gadget").sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0));
    ctx.gadgets = gadgets.map(g => ({
      id: g.id, name: g.name, img: g.img, s: g.system,
      categoria: DETV.categoriasGadget[g.system.categoria], estadoLabel: DETV.estadosGadget[g.system.estado],
      atributo: g.system.atributo.toUpperCase(),
      usos: opt("equipoExtra") && g.system.usos.max > 0 ? `${g.system.usos.value}/${g.system.usos.max}` : null,
      agotado: opt("equipoExtra") && g.system.usos.max > 0 && g.system.usos.value <= 0
    }));
    const lim = limitesGadgets();
    const nb = gadgets.filter(g => g.system.categoria === "basico").length;
    const ne = gadgets.filter(g => g.system.categoria === "extra").length;
    const enMano = gadgets.filter(g => g.system.enMano && !g.system.desplegado && !g.system.fuenteLuz).length;
    const luces = gadgets.filter(g => g.system.enMano && !g.system.desplegado && g.system.fuenteLuz).length;
    ctx.limites = {
      nivel: DETV.nivelesCanal[lim.nivel].label,
      basicos: { n: nb, max: lim.basicos === Infinity ? "∞" : lim.basicos, exceso: nb > lim.basicos },
      extra: { n: ne, max: lim.extra === Infinity ? "∞" : lim.extra, exceso: ne > lim.extra },
      mano: { n: enMano, max: 2, exceso: enMano > 2 },
      luz: { n: luces, exceso: luces > 1 }
    };
    ctx.estados = { muerto: s.estado.muerto, panico: s.estado.panico || s.em.value <= 0, inconsciente: s.pv.value <= 0 };
    ctx.sello = ctx.estados.muerto ? "FALLECIDO" : ctx.estados.inconsciente ? "INCONSCIENTE" : ctx.estados.panico ? tr("dark-explorers.UI.EnPanico") : "EXPEDIENTE ABIERTO";
    ctx.selloClase = ctx.estados.muerto ? "fallecido" : ctx.estados.inconsciente ? "inconsciente" : ctx.estados.panico ? "panico" : "abierto";
    ctx.canal = canalActivo()?.name ?? tr("dark-explorers.UI.SinCanal2");
    ctx.expediente = this.document.id.slice(0, 6).toUpperCase();
    return ctx;
  }

  _onRender(context, options) {
    super._onRender(context, options);
    this.element.querySelectorAll("input[data-item-field]").forEach(inp => {
      inp.addEventListener("change", ev => {
        ev.stopPropagation();
        const item = this._getItem(inp);
        if (item) item.update({ [`system.${inp.dataset.itemField}`]: inp.value });
      });
    });
  }

  static #usarGadget(event, target) { return this._getItem(target)?.usar({ rapido: event.shiftKey }); }

  static #toggleGadget(event, target) {
    const item = this._getItem(target);
    const f = target.dataset.field;
    if (!item) return;
    const upd = { [`system.${f}`]: !item.system[f] };
    if (f === "desplegado" && !item.system.desplegado) Object.assign(upd, { "system.enMano": false, "system.encendido": true });
    return item.update(upd);
  }

  static #estadoGadget(event, target) {
    const item = this._getItem(target);
    if (!item) return;
    const ciclo = { ok: "averiado", averiado: "roto", roto: "ok" };
    return item.update({ "system.estado": ciclo[item.system.estado] ?? "ok" });
  }

  static #generarAtributos() { return this.document.generarAtributos(); }

  static async #recuperarse() {
    const ok = await foundry.applications.api.DialogV2.confirm({
      window: { title: tr("dark-explorers.UI.RecuperacionEntreCasos") },
      content: `<p>${tr("dark-explorers.UI.EntreCasosLosInvestigadoresRecuperanTodo")}</p><p class='hint'>${tr("dark-explorers.UI.SiEncajaConSuHistoriaPuedes")}</p>`,
      rejectClose: false
    });
    if (ok) return this.document.recuperarse();
  }

  static #rasgo(event, target) {
    return this.document.invocarRasgo(target.dataset.texto, target.dataset.pos === "1");
  }

  static #panico() { return this.document.tirarPanico(); }

  static #recargar(event, target) { return this._getItem(target)?.recargar(); }

  /** El productor provoca una lectura en un dispositivo del investigador. */
  static #activarLectura(event, target) {
    const item = this._getItem(target);
    if (item && game.user.isGM) return tarjetaDispositivo({ actor: this.document, gadget: item, porProductor: true });
  }

  static #ajustarAtributo(event, target) {
    const k = target.dataset.atributo;
    const d = Number(target.dataset.delta);
    const v = Math.clamp(this.document.system.atributos[k] + d, -1, 3);
    return this.document.update({ [`system.atributos.${k}`]: v });
  }
}

/* ============================================================ */
/*  Fantasma                                                    */
/* ============================================================ */

export class FantasmaSheet extends DetvActorSheet {
  static DEFAULT_OPTIONS = {
    classes: ["fantasma"],
    position: { width: 840, height: 880 },
    actions: {
      fase: FantasmaSheet.#fase,
      faseAzar: FantasmaSheet.#faseAzar,
      actividad: FantasmaSheet.#actividad,
      caza: FantasmaSheet.#caza,
      fx: FantasmaSheet.#fx,
      prueba: FantasmaSheet.#prueba,
      vision: FantasmaSheet.#vision,
      plantilla: FantasmaSheet.#plantilla,
      iniciarCaza: FantasmaSheet.#iniciarCaza,
      terminarCaza: FantasmaSheet.#terminarCaza,
      drenaje: FantasmaSheet.#drenaje,
      evento: FantasmaSheet.#evento,
      revelar: FantasmaSheet.#revelar
    }
  };

  static PARTS = { sheet: { template: T("fantasma.hbs"), scrollable: [".detv-scroll"] } };
  static TABS_DEF = [
    { id: "perfil", label: "Perfil del ente", icon: "fa-solid fa-ghost" },
    { id: "trasfondo", label: "Trasfondo", icon: "fa-solid fa-book-skull" },
    { id: "control", label: "Sala de control", icon: "fa-solid fa-sliders" }
  ];
  static TAB_INICIAL = "perfil";

  async _prepareContext(options) {
    const ctx = await super._prepareContext(options);
    const a = this.document, s = a.system;
    ctx.fases = Object.entries(DETV.fases).map(([k, v]) => ({ key: k, ...v, active: s.fase === k }));
    ctx.faseActual = DETV.fases[s.fase];
    ctx.actividad = [1, 2, 3, 4, 5].map(n => ({ n, on: n <= s.actividad.value }));
    ctx.caracteristicas = a.items.filter(i => i.type === "caracteristica").map(i => ({ id: i.id, name: i.name, img: i.img, efecto: i.system.efecto, opuesta: i.system.opuesta }));
    const todas = a.items.filter(i => i.type === "prueba");
    ctx.pruebasOcultas = todas.filter(i => !pruebaActiva(i)).map(i => i.name);
    ctx.modoLabel = modoPhasmo() ? "modo Phasmophobia" : tr("dark-explorers.UI.ReglasDelManual");
    ctx.pruebas = todas.filter(i => pruebaActiva(i)).map(i => ({
      id: i.id, name: i.name, img: i.img, tipo: DETV.tiposPrueba[i.system.tipo], tipoKey: i.system.tipo,
      obtenida: i.system.obtenida, obtenidaLabel: i.system.obtenida ? tr("dark-explorers.UI.ObtenidaObtenida", { obtenida: i.system.obtenida }) : "Pendiente",
      gadgets: i.system.gadgets, manifestacion: i.system.manifestacion, subs: i.system.subs
    }));
    ctx.recuento = s.recuento;
    ctx.efectos = Object.entries(fx.EFECTOS).map(([k, v]) => ({ k, ...v }));
    ctx.vision = this._vision ?? "termica";
    ctx.avisoCaracteristicas = ctx.caracteristicas.length < 3;
    ctx.avisoPruebas = ctx.pruebas.length < 3;
    ctx.plantillas = Object.values(DETV.phasmo).sort((x, y) => x.name.localeCompare(y.name)).map(g => ({ key: g.key, name: g.name, en: g.en, sel: g.key === s.tipoPhasmo }));
    ctx.phasmo = s.tipoPhasmo ? DETV.phasmo[s.tipoPhasmo] : null;
    if (ctx.phasmo && modoPhasmo()) ctx.phasmoPruebas = ctx.phasmo.ev.map(k => ({ ...DETV.pruebas[k], key: k, forzada: ctx.phasmo.forzada === k, img: `${SYSTEM_PATH}/icons/items/${DETV.pruebas[k].icon}.svg` }));
    ctx.cordura = s.cordura;
    ctx.duracionCaza = setting("duracionCaza");
    ctx.pruebas.forEach(p => { p.clave = a.items.get(p.id)?.system.clave; });
    return ctx;
  }

  _processFormData(event, form, formData) {
    const data = super._processFormData(event, form, formData);
    delete data.plantillaPhasmo;
    return data;
  }

  static #fase(event, target) { return this.document.cambiarFase(target.dataset.fase); }
  static #faseAzar() { return this.document.faseAleatoria(); }
  static #actividad(event, target) {
    const n = Number(target.dataset.n);
    const v = this.document.system.actividad.value === n ? n - 1 : n;
    return this.document.update({ "system.actividad.value": v });
  }
  static #caza() { return this.document.encuentroCaza(); }
  static #fx(event, target) { return fx.emitir(target.dataset.fx); }
  static #prueba(event, target) {
    const item = this._getItem(target);
    if (!item) return;
    const t = item.system.tipo, o = item.system.obtenida;
    let next;
    if (t === "mixta") next = o === "" ? "circunstancial" : o === "circunstancial" ? "concluyente" : "";
    else next = o ? "" : t;
    return item.update({ "system.obtenida": next });
  }
  static async #plantilla() {
    const key = this.element.querySelector("select[name='plantillaPhasmo']")?.value;
    if (!key) return ui.notifications.warn(tr("dark-explorers.UI.EligeUnEnteEnElDesplegable"));
    const ok = await foundry.applications.api.DialogV2.confirm({
      window: { title: tr("dark-explorers.UI.AplicarPlantilla") },
      content: `<p>${tr("dark-explorers.UI.SeSustituiranLasCaracteristicasYPruebas")} <b>${esc(DETV.phasmo[key].name)}</b>${tr("dark-explorers.UI.Continuar")}</p>`,
      rejectClose: false
    });
    if (ok) return this.document.aplicarPlantilla(key);
  }
  static #iniciarCaza() { return this.document.iniciarCaza(); }
  static #terminarCaza() { return mesa.caza.terminar(); }
  static #drenaje() { return mesa.drenaje(); }
  static #evento() { return mesa.eventoAleatorio(); }
  static async #revelar(event, target) {
    const item = this._getItem(target);
    const canal = canalActivo();
    if (!item?.system.clave || !canal) return ui.notifications.warn(tr("dark-explorers.UI.HaceFaltaUnCanalActivoY"));
    await canal.update({ [`system.diario.${item.system.clave}`]: 1 });
    ui.notifications.info(tr("dark-explorers.UI.NameMarcadaEnElDiarioDe", { name: item.name, name2: canal.name }));
  }

  static #vision() {
    const ciclo = { termica: "nocturna", nocturna: "normal", normal: "termica" };
    this._vision = ciclo[this._vision ?? "termica"];
    this.render();
  }
}

/* ============================================================ */
/*  PNJ                                                         */
/* ============================================================ */

export class PnjSheet extends DetvActorSheet {
  static DEFAULT_OPTIONS = {
    classes: ["pnj"],
    position: { width: 620, height: 720 }
  };
  static PARTS = { sheet: { template: T("pnj.hbs"), scrollable: [".detv-scroll"] } };
  static TABS_DEF = [];

  async _prepareContext(options) {
    const ctx = await super._prepareContext(options);
    const s = this.document.system;
    ctx.atributos = Object.entries(DETV.atributos).map(([k, v]) => ({ key: k, ...v, valor: s.atributos[k], signo: signed(s.atributos[k]) }));
    ctx.gadgets = this.document.items.filter(i => i.type === "gadget").map(g => ({ id: g.id, name: g.name, img: g.img }));
    return ctx;
  }
}

/* ============================================================ */
/*  Canal de YouVideo                                           */
/* ============================================================ */

export class CanalSheet extends DetvActorSheet {
  static DEFAULT_OPTIONS = {
    classes: ["canal"],
    position: { width: 860, height: 860 },
    actions: {
      diario: CanalSheet.#diario,
      hipotesis: CanalSheet.#hipotesis,
      limpiarDiario: CanalSheet.#limpiarDiario,
      publicar: CanalSheet.#publicar,
      nuevaMeta: CanalSheet.#nuevaMeta,
      borrarMeta: CanalSheet.#borrarMeta,
      borrarEpisodio: CanalSheet.#borrarEpisodio,
      activar: CanalSheet.#activar
    }
  };
  static PARTS = { sheet: { template: T("canal.hbs"), scrollable: [".detv-scroll"] } };
  static TABS_DEF = [
    { id: "estudio", label: "Estudio", icon: "fa-solid fa-chart-line" },
    { id: "diario", label: "Diario del caso", icon: "fa-solid fa-book-open" },
    { id: "episodios", label: "Episodios", icon: "fa-solid fa-film" }
  ];
  static TAB_INICIAL = "estudio";

  async _prepareContext(options) {
    const ctx = await super._prepareContext(options);
    const s = this.document.system;
    ctx.nivel = DETV.nivelesCanal[s.nivel];
    ctx.nivelKey = s.nivel;
    ctx.subsFmt = s.suscriptores.toLocaleString("es-ES");
    ctx.digitos = String(s.suscriptores).padStart(5, "0").split("");
    ctx.metas = s.metas.map((m, i) => ({ ...m, i, pos: Math.min(100, m.subs < 500 ? (m.subs / 500) * 50 : 50 + ((m.subs - 500) / 1500) * 50) }));
    ctx.episodios = s.episodios.map((e, i) => ({ ...e, i, tipoLabel: DETV.tiposEpisodio[e.tipo] ?? e.tipo })).reverse();
    ctx.diario = Object.entries(DETV.pruebas).filter(([, v]) => modoPhasmo() || !v.phasmo).map(([k, v]) => ({
      key: k, ...v, estado: Number(s.diario?.[k] ?? 0), img: `${SYSTEM_PATH}/icons/items/${v.icon}.svg`, relevante: modoPhasmo() && DETV.pruebasPhasmo.includes(k),
      tipoLabel: DETV.tiposPrueba[v.tipo]
    }));
    ctx.confirmadas = ctx.diario.filter(d => d.estado === 1).length;
    const candidatos = modoPhasmo() ? deducirEntes(s.diario ?? {}) : [];
    const total = Object.keys(DETV.phasmo).length;
    ctx.deduccion = {
      total, n: candidatos.length, filtrado: candidatos.length < total,
      entes: candidatos.sort((x, y) => x.name.localeCompare(y.name)).map(g => ({
        key: g.key, name: g.name, sel: s.hipotesis === g.key,
        pruebas: g.ev.map(k => ({ img: `${SYSTEM_PATH}/icons/items/${DETV.pruebas[k].icon}.svg`, label: DETV.pruebas[k].label, conf: Number(s.diario?.[k]) === 1 }))
      }))
    };
    ctx.hipotesis = s.hipotesis ? DETV.phasmo[s.hipotesis] : null;
    ctx.esActivo = setting("canalActivo") === this.document.id || (!game.actors.get(setting("canalActivo")) && canalActivo()?.id === this.document.id);
    ctx.miembros = game.actors.filter(a => a.type === "investigador").map(a => ({
      name: a.name, img: a.img, arq: a.system.arquetipo?.name ?? "—", muerto: a.system.estado.muerto,
      pv: `${a.system.pv.value}/${a.system.pv.max}`, em: `${a.system.em.value}/${a.system.em.max}`
    }));
    ctx.totalSubsEpisodios = s.episodios.reduce((t, e) => t + (e.subs || 0), 0);
    return ctx;
  }

  _processFormData(event, form, formData) {
    const data = super._processFormData(event, form, formData);
    const src = this.document.system.toObject();
    for (const key of ["metas", "episodios"]) {
      const v = data.system?.[key];
      if (v && !Array.isArray(v)) {
        const arr = foundry.utils.deepClone(src[key]);
        for (const [i, val] of Object.entries(v)) if (arr[i]) Object.assign(arr[i], val);
        data.system[key] = arr;
      }
    }
    return data;
  }

  static #diario(event, target) {
    const k = target.dataset.clave;
    const cur = Number(this.document.system.diario?.[k] ?? 0);
    return this.document.update({ [`system.diario.${k}`]: (cur + 1) % 3 });
  }
  static #hipotesis(event, target) {
    const k = target.dataset.key;
    return this.document.update({ "system.hipotesis": this.document.system.hipotesis === k ? "" : k });
  }
  static async #limpiarDiario() {
    const ok = await foundry.applications.api.DialogV2.confirm({ window: { title: tr("dark-explorers.UI.NuevoCaso") }, content: `<p>${tr("dark-explorers.UI.LimpiarElDiarioDePruebasPara")}</p>`, rejectClose: false });
    if (!ok) return;
    const upd = Object.fromEntries(Object.keys(DETV.pruebas).map(k => [`system.diario.${k}`, 0]));
    upd["system.hipotesis"] = "";
    return this.document.update(upd);
  }
  static #publicar() { return publicarEpisodio(this.document); }
  static #nuevaMeta() {
    const metas = [...listaViva(this, "system.metas"), { subs: 350, texto: tr("dark-explorers.UI.ColaboracionConOtroCanal"), alcanzada: false }];
    return this.document.update({ "system.metas": metas });
  }
  static #borrarMeta(event, target) {
    const metas = listaViva(this, "system.metas");
    metas.splice(Number(target.dataset.index), 1);
    return this.document.update({ "system.metas": metas });
  }
  static async #borrarEpisodio(event, target) {
    const ok = await foundry.applications.api.DialogV2.confirm({ window: { title: tr("dark-explorers.UI.BorrarEpisodio") }, content: `<p>${tr("dark-explorers.UI.BorrarElEpisodioDelHistorialNo")}</p>`, rejectClose: false });
    if (!ok) return;
    const eps = this.document.system.toObject().episodios;
    eps.splice(Number(target.dataset.index), 1);
    return this.document.update({ "system.episodios": eps });
  }
  static #activar() {
    if (!game.user.isGM) return;
    return game.settings.set(SYSTEM_ID, "canalActivo", this.document.id).then(() => this.render());
  }
}

registraDatos({ InvestigadorSheet_TABS_DEF: InvestigadorSheet.TABS_DEF, FantasmaSheet_TABS_DEF: FantasmaSheet.TABS_DEF, CanalSheet_TABS_DEF: CanalSheet.TABS_DEF });
