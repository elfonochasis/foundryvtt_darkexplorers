/**
 * Clases de documento de Dark Explorers TV.
 */
import { DETV, SYSTEM_ID, SYSTEM_PATH, signed } from "./config.mjs";
import { render, setting, formDialog, gmIds, esc, opt } from "./util.mjs";
import { tirada, opcionesTirada, tarjetaDispositivo } from "./dice.mjs";
import * as fx from "./fx.mjs";
import { modosDePruebas } from "./data/phasmo.mjs";
import { t } from "./i18n.mjs";

const OWN = () => CONST.DOCUMENT_OWNERSHIP_LEVELS;
const DISP = () => CONST.TOKEN_DISPOSITIONS;

export class DetvActor extends Actor {

  /* ------------------------- Ciclo de vida ------------------------- */

  async _preCreate(data, options, user) {
    if ((await super._preCreate(data, options, user)) === false) return false;
    const upd = {};
    if (!data.img || data.img === Actor.DEFAULT_ICON) upd.img = DETV.defaultImg[this.type];
    const tok = {};
    switch (this.type) {
      case "investigador":
        Object.assign(tok, { actorLink: true, disposition: DISP().FRIENDLY, displayBars: CONST.TOKEN_DISPLAY_MODES.OWNER_HOVER, "bar1.attribute": "pv", "bar2.attribute": "em", "sight.enabled": true });
        break;
      case "fantasma":
        Object.assign(tok, { actorLink: true, disposition: DISP().HOSTILE, displayBars: CONST.TOKEN_DISPLAY_MODES.NONE, displayName: CONST.TOKEN_DISPLAY_MODES.OWNER, "bar1.attribute": "actividad" });
        break;
      case "pnj":
        Object.assign(tok, { disposition: DISP().NEUTRAL, "bar1.attribute": "pv", displayBars: CONST.TOKEN_DISPLAY_MODES.OWNER_HOVER });
        break;
      case "canal":
        Object.assign(tok, { actorLink: true, disposition: DISP().FRIENDLY });
        if (!data.ownership) upd.ownership = { default: OWN().OWNER };
        break;
    }
    for (const [k, v] of Object.entries(tok)) upd[`prototypeToken.${k}`] = v;
    if (upd.img && !data.prototypeToken?.texture?.src) upd["prototypeToken.texture.src"] = upd.img;
    this.updateSource(upd);
  }

  async _preUpdate(changes, options, user) {
    if ((await super._preUpdate(changes, options, user)) === false) return false;
    if (this.type === "investigador") {
      options.detvPrev = { pv: this.system.pv.value, em: this.system.em.value };
    }
  }

  _onUpdate(changed, options, userId) {
    super._onUpdate(changed, options, userId);
    if (this.type !== "investigador" || game.user.id !== userId || !options.detvPrev || options.detvSilencio) return;
    const prev = options.detvPrev;
    const em = this.system.em.value, pv = this.system.pv.value;
    if (em < prev.em) this._avisoEM(prev.em - em, em);
    if (pv < prev.pv && pv <= 0 && prev.pv > 0) this._avisoInconsciente();
  }

  /* ------------------------- Investigador ------------------------- */

  async tirarAtributo(atributo, { rapido = false, modo = "normal", tipo = "basica", label = "" } = {}) {
    let opts = { atributo, modo, tipo, bonus: 0 };
    if (!rapido) {
      opts = await opcionesTirada({ actor: this, atributo, label, tipo, modo });
      if (!opts) return null;
    }
    return tirada({ actor: this, ...opts, label });
  }

  /** Modifica un recurso (pv/em/actividad) en `delta`. */
  async modificar(recurso, delta, opts = {}) {
    const r = this.system[recurso];
    if (!r) return;
    const value = Math.clamp(r.value + delta, 0, r.max);
    return this.update({ [`system.${recurso}.value`]: value }, opts);
  }

  async _avisoEM(perdida, actual) {
    const content = await render("chat/estado.hbs", {
      actor: this, clase: "em",
      titulo: `${this.name} pierde ${perdida} EM`,
      texto: actual <= 0
        ? `${t("dark-explorers.UI.LaMenteSeQuiebra")} <b>${t("dark-explorers.UI.Panico2")}</b> ${t("dark-explorers.UI.ElInvestigadorPierdePorCompletoLa")}`
        : t("dark-explorers.UI.EstabilidadMentalActualMaxCuantoMenos", { actual, max: this.system.em.max }),
      mitigar: setting("botonMitigar") && actual >= 0,
      perdida,
      panico: actual <= 0
    });
    await ChatMessage.create({
      content, speaker: ChatMessage.getSpeaker({ actor: this }),
      flags: { [SYSTEM_ID]: { card: "em", actorUuid: this.uuid, perdida, usado: {} } }
    });
    if (actual <= 0) {
      await this.update({ "system.estado.panico": true }, { detvSilencio: true });
      await this.toggleStatusEffect("panico", { active: true });
    }
  }

  async _avisoInconsciente() {
    await this.toggleStatusEffect("inconsciente", { active: true });
    const content = await render("chat/estado.hbs", {
      actor: this, clase: "pv",
      titulo: `${this.name} cae inconsciente`,
      texto: `${t("dark-explorers.UI.SusPuntosDeVidaHanLlegado")} <b>${t("dark-explorers.UI.Morira")}</b>.`
    });
    await ChatMessage.create({ content, speaker: ChatMessage.getSpeaker({ actor: this }) });
  }

  /** Tirada en la tabla de pánico (EM a cero). */
  async tirarPanico() {
    const roll = await new Roll("1d6").evaluate();
    const n = roll.total;
    const def = DETV.panico[n];
    const upd = {};
    const pv = this.system.pv.value;
    let detalle = "";
    switch (def.efecto) {
      case "pv0":
        upd["system.pv.value"] = 0; detalle = "PV a 0."; break;
      case "pv1d6": {
        const d = await new Roll("1d6").evaluate();
        upd["system.pv.value"] = Math.max(0, pv - d.total); detalle = t("dark-explorers.UI.PierdeTotalPv", { total: d.total }); break;
      }
      case "violento": {
        const d = await new Roll("1d6").evaluate();
        detalle = `${t("dark-explorers.UI.DanoCausado")} <b>${d.total} PV</b> ${t("dark-explorers.UI.AQuienTengaAlLadoO")}`; break;
      }
      case "pv3":
        upd["system.pv.value"] = Math.max(0, pv - 3); detalle = t("dark-explorers.UI.Pierde3PvYQuedaInconsciente");
        await this.toggleStatusEffect("inconsciente", { active: true });
        break;
      case "em1":
        detalle = t("dark-explorers.UI.MantieneLaCompostura"); break;
    }
    // Tras el pánico recupera 1 EM (2 con «Disposición inquebrantable»).
    upd["system.em.value"] = def.efecto === "em1" ? 2 : 1;
    upd["system.estado.panico"] = false;
    await this.update(upd, { detvSilencio: true });
    await this.toggleStatusEffect("panico", { active: false });
    if ((upd["system.pv.value"] ?? 1) <= 0 && pv > 0) await this._avisoInconsciente();
    const content = await render("chat/panico.hbs", { actor: this, n, def, detalle, em: upd["system.em.value"] });
    return ChatMessage.create({ content, rolls: [roll], speaker: ChatMessage.getSpeaker({ actor: this }), sound: CONFIG.sounds.dice });
  }

  /** Genera atributos según el manual. */
  async generarAtributos() {
    const filas = Object.entries(DETV.tablaAtributos).map(([k, v]) =>
      `<option value="${k}">${t("dark-explorers.UI.KCueCuePerPerCon", { k, cue: signed(v.cue), per: signed(v.per), con: signed(v.con) })}</option>`).join("");
    const data = await formDialog({
      title: t("dark-explorers.UI.ObtenerAtributos"),
      content: `<div class="detv-form">
        <div class="form-group"><label>${t("dark-explorers.UI.Metodo")}</label><select name="metodo">
          <option value="tabla">${t("dark-explorers.UI.Tirar1d6EnLaTablaDe")}</option>
          <option value="elegir">${t("dark-explorers.UI.ElegirUnaFilaConElConsenso")}</option>
          <option value="individual">${t("dark-explorers.UI.N1d6PorAtributoMasArriesgado")}</option></select></div>
        <div class="form-group"><label>${t("dark-explorers.UI.FilaElegida")}</label><select name="fila">${filas}</select></div>
        <p class="hint">${t("dark-explorers.UI.DespuesSeRecalculanPv6Cue")}</p></div>`,
      ok: "Obtener", icon: "fa-solid fa-dice"
    });
    if (!data) return;
    let attrs, rolls = [], texto;
    if (data.metodo === "individual") {
      attrs = {};
      const partes = [];
      for (const k of ["cue", "per", "con"]) {
        const r = await new Roll("1d6").evaluate();
        rolls.push(r);
        attrs[k] = DETV.tablaModificador[r.total];
        partes.push(`${DETV.atributos[k].abbr}: ${r.total} → ${signed(attrs[k])}`);
      }
      texto = partes.join("<br>");
    } else {
      let fila = Number(data.fila);
      if (data.metodo === "tabla") {
        const r = await new Roll("1d6").evaluate();
        rolls.push(r); fila = r.total;
      }
      attrs = DETV.tablaAtributos[fila];
      texto = t("dark-explorers.UI.FilaFilaCueCuePerPer", { fila, cue: signed(attrs.cue), per: signed(attrs.per), con: signed(attrs.con) });
    }
    const pvMax = DETV.basePV + attrs.cue + this.system.bonus.pv;
    const emMax = DETV.baseEM + attrs.con + this.system.bonus.em;
    await this.update({
      "system.atributos": attrs, "system.pv.value": pvMax, "system.em.value": emMax
    }, { detvSilencio: true });
    const content = await render("chat/estado.hbs", {
      actor: this, clase: "atributos", titulo: `${this.name}: atributos`,
      texto: `${texto}<br><b>${t("dark-explorers.UI.PvPvmaxEmEmmax", { pvMax, emMax })}</b>`
    });
    return ChatMessage.create({ content, rolls, speaker: ChatMessage.getSpeaker({ actor: this }), sound: rolls.length ? CONFIG.sounds.dice : null });
  }

  /** Recuperación entre casos. */
  async recuperarse() {
    return this.update({
      "system.pv.value": this.system.pv.max, "system.em.value": this.system.em.max,
      "system.estado.panico": false
    }, { detvSilencio: true });
  }

  /** Invoca un rasgo positivo o negativo del arquetipo. */
  async invocarRasgo(texto, positivo = true) {
    const content = await render("chat/estado.hbs", {
      actor: this, clase: positivo ? "positivo" : "negativo",
      titulo: positivo ? t("dark-explorers.UI.RasgoPositivo") : t("dark-explorers.UI.RasgoNegativo"),
      texto: `«${esc(texto)}»<br><span class="detv-hint">${positivo
        ? t("dark-explorers.UI.ElProductorPuedeConcederVentajaO")
        : t("dark-explorers.UI.ElProductorPuedeImponerDesventajaO")}</span>`
    });
    return ChatMessage.create({ content, speaker: ChatMessage.getSpeaker({ actor: this }) });
  }

  /* ------------------------- Fantasma ------------------------- */

  async cambiarFase(fase, { motivo = "" } = {}) {
    if (this.type !== "fantasma" || !DETV.fases[fase]) return;
    const anterior = this.system.fase;
    await this.update({ "system.fase": fase });
    const content = await render("chat/fase.hbs", {
      actor: this, fase, def: DETV.fases[fase], anterior: DETV.fases[anterior]?.label, motivo
    });
    await ChatMessage.create({ content, whisper: gmIds(), speaker: { alias: t("dark-explorers.UI.ProductorControlDelEnte") } });
    if (fase === "caza" && anterior !== "caza" && opt("efectoCazaAuto") && opt("cazaInteractiva")) game.detv.caza.iniciar({ duracion: setting("duracionCaza"), fantasma: this.name });
  }

  async faseAleatoria({ motivo = "" } = {}) {
    const roll = await new Roll("1d6").evaluate();
    const fase = DETV.tablaFaseAleatoria[roll.total];
    const msg = { content: `<div class="detv-card detv-mini"><b>${esc(this.name)}</b>: 1d6 = ${roll.total} → ${DETV.fases[fase].label}</div>`, rolls: [roll], whisper: gmIds(), blind: true, speaker: { alias: t("dark-explorers.UI.Productor") } };
    await ChatMessage.create(msg);
    return this.cambiarFase(fase, { motivo: motivo || `1d6 = ${roll.total}` });
  }

  /**
   * Aplica la plantilla de un ente: características y pruebas para las reglas del manual
   * y para el modo Phasmophobia (cada prueba sabe en qué modo cuenta).
   */
  async aplicarPlantilla(key) {
    const g = DETV.phasmo[key];
    if (!g || this.type !== "fantasma") return;
    const pc = game.packs.get(`${SYSTEM_ID}.caracteristicas`);
    const pp = game.packs.get(`${SYSTEM_ID}.pruebas`);
    const [cars, prs] = await Promise.all([pc?.getDocuments() ?? [], pp?.getDocuments() ?? []]);
    const viejos = this.items.filter(i => ["caracteristica", "prueba"].includes(i.type)).map(i => i.id);
    if (viejos.length) await this.deleteEmbeddedDocuments("Item", viejos);
    const nuevos = [];
    for (const n of g.car ?? []) { const c = cars.find(i => i.name === n); if (c) nuevos.push(c.toObject()); }
    const modos = modosDePruebas(g.evBase ?? g.ev, g.ev);
    for (const [k, modo] of Object.entries(modos)) {
      const p = prs.find(i => i.system.clave === k);
      if (!p) continue;
      const o = p.toObject();
      o.system.modo = modo;
      if (g.forzada === k) o.system.manifestacion = t("dark-explorers.UI.PruebaGarantizadaEsteEnteSiempreLa");
      nuevos.push(o);
    }
    for (const k of g.falsas ?? []) {
      const p = prs.find(i => i.system.clave === k);
      if (!p) continue;
      const o = p.toObject();
      o.name = `${o.name} (falsa)`;
      o.system.modo = "phasmo";
      o.system.manifestacion = t("dark-explorers.UI.PruebaFalsaApareceSiemprePeroNo");
      nuevos.push(o);
    }
    await this.createEmbeddedDocuments("Item", nuevos);
    const upd = {
      "system.tipoPhasmo": key, "system.fortaleza": g.fortaleza, "system.debilidad": g.debilidad,
      "system.comportamiento": g.comportamiento, "system.velocidad": g.velocidad, "system.umbralCaza": g.umbral
    };
    if (!this.name || this.name.startsWith("Ente") || this.name === game.i18n.localize("TYPES.Actor.fantasma")) upd.name = g.name;
    await this.update(upd);
    ui.notifications.info(t("dark-explorers.UI.PlantillaAplicadaNameSusPruebasFuncionan", { name: g.name }));
  }

  /** Inicia una caza: fase de caza y aviso a todos los jugadores. */
  async iniciarCaza({ duracion = null } = {}) {
    if (this.type !== "fantasma" || !game.user.isGM) return;
    if (!opt("cazaInteractiva")) {
      ui.notifications.info(t("dark-explorers.UI.LaAlertaDeCazaInteractivaEsta"));
      return this.cambiarFase("caza", { motivo: t("dark-explorers.UI.CazaIniciadaPorElProductor") });
    }
    if (this.system.fase !== "caza") await this.cambiarFase("caza", { motivo: t("dark-explorers.UI.CazaIniciadaPorElProductor") });
    game.detv.caza.iniciar({ duracion: duracion ?? setting("duracionCaza"), fantasma: this.name });
  }

  /** Encuentro inevitable en fase de caza: el productor lanza 1d6. */
  async encuentroCaza(objetivo = null, modo = "normal") {
    if (!objetivo) {
      const inv = game.actors.filter(a => a.type === "investigador" && !a.system.estado.muerto);
      if (!inv.length) return ui.notifications.warn(t("dark-explorers.UI.NoHayInvestigadoresEnElMundo"));
      const opts = inv.map(a => `<option value="${a.id}">${t("dark-explorers.UI.NameEmValue", { name: esc(a.name), value: a.system.em.value })}</option>`).join("");
      const data = await formDialog({
        title: t("dark-explorers.UI.EncuentroName", { name: this.name }),
        content: `<div class="detv-form"><div class="form-group"><label>${t("dark-explorers.UI.Victima")}</label><select name="id">${opts}</select></div>
          <div class="form-group"><label>${t("dark-explorers.UI.Dados")}</label><select name="modo"><option value="normal">${t("dark-explorers.UI.Normal")}</option><option value="ventaja">${t("dark-explorers.UI.VentajaParaElEnte")}</option><option value="desventaja">${t("dark-explorers.UI.DesventajaParaElEnte")}</option></select></div>
          <p class="hint">${t("dark-explorers.UI.N1PifiaEscapaIleso23")}</p></div>`,
        ok: t("dark-explorers.UI.Lanzar1d6"), icon: "fa-solid fa-skull"
      });
      if (!data) return;
      objetivo = game.actors.get(data.id);
      modo = data.modo;
    }
    const formula = { normal: "1d6", ventaja: "2d6kh", desventaja: "2d6kl" }[modo] ?? "1d6";
    const roll = await new Roll(formula).evaluate();
    const n = roll.total;
    const res = n === 1 ? "pifia" : n <= 3 ? "fallo" : "exito";
    const content = await render("chat/caza.hbs", {
      fantasma: this, objetivo, n, res, def: DETV.caza[res], dados: roll.dice[0].results.map(r => ({ valor: r.result, descartado: !r.active }))
    });
    return ChatMessage.create({
      content, rolls: [roll], sound: CONFIG.sounds.dice,
      speaker: { alias: this.name },
      flags: { [SYSTEM_ID]: { card: "caza", objetivoUuid: objetivo.uuid, fantasmaUuid: this.uuid, res, usado: {} } }
    });
  }
}

export class DetvItem extends Item {

  async _preCreate(data, options, user) {
    if ((await super._preCreate(data, options, user)) === false) return false;
    if (!data.img || data.img === Item.DEFAULT_ICON) this.updateSource({ img: DETV.defaultImg[this.type] });
    const actor = this.parent;
    if (!actor) return;
    const permitidos = {
      investigador: ["gadget", "arquetipo"],
      pnj: ["gadget"],
      fantasma: ["caracteristica", "prueba"],
      canal: ["gadget"]
    }[actor.type] ?? [];
    if (!permitidos.includes(this.type)) {
      ui.notifications.warn(t("dark-explorers.UI.UnPNoPuedeTenerObjetos", { p: game.i18n.localize(`TYPES.Actor.${actor.type}`), p2: game.i18n.localize(`TYPES.Item.${this.type}`) }));
      return false;
    }
    const persistido = !actor.pack && (actor.isToken || game.actors.has(actor.id));
    if (this.type === "arquetipo" && persistido) {
      const viejos = actor.items.filter(i => i.type === "arquetipo" && i.id !== this.id).map(i => i.id);
      if (viejos.length) await actor.deleteEmbeddedDocuments("Item", viejos);
    }
    if (this.type === "prueba") this.updateSource({ "system.obtenida": "" });
  }

  /** Usa el gadget: tirada con el atributo indicado, o efecto directo si es un consumible. */
  async usar({ rapido = false } = {}) {
    if (this.type !== "gadget") return;
    const actor = this.actor;
    const s = this.system;
    if (s.estado === "roto") return ui.notifications.warn(t("dark-explorers.UI.NameEstaRotoHabraQueRepararlo", { name: this.name }));
    const conUsos = s.usos.max > 0 && opt("equipoExtra");
    if (conUsos && s.usos.value <= 0) return ui.notifications.warn(t("dark-explorers.UI.NameEstaAgotado", { name: this.name }));
    const upd = {};
    if (conUsos) upd["system.usos.value"] = s.usos.value - 1;
    if (!s.encendido && ["emf", "termometro", "binario", "texto", "camara", "luz"].includes(s.tipo)) upd["system.encendido"] = true;
    if (!foundry.utils.isEmpty(upd)) await this.update(upd);

    // Consumibles y herramientas sin tirada
    if (s.sinTirada) {
      let extra = "";
      const rolls = [];
      if (s.curaEM && actor?.system?.em && !opt("recuperarEM")) {
        extra = `<i>${t("dark-explorers.UI.LaRecuperacionDeEmDuranteEl")}</i>`;
      } else if (s.curaEM && actor?.system?.em) {
        const r = await new Roll(s.curaEM).evaluate();
        rolls.push(r);
        await actor.update({ "system.em.value": Math.min(actor.system.em.max, actor.system.em.value + r.total), "system.estado.panico": false }, { detvSilencio: true });
        extra = `<b>${t("dark-explorers.UI.TotalEm", { total: r.total })}</b> (${actor.system.em.value}/${actor.system.em.max}).`;
      }
      const content = await render("chat/consumible.hbs", {
        item: this, actor, efecto: s.efecto, extra,
        usos: conUsos ? `${s.usos.value - 1}/${s.usos.max}` : null
      });
      return ChatMessage.create({ content, rolls, speaker: ChatMessage.getSpeaker({ actor }), sound: rolls.length ? CONFIG.sounds.dice : null });
    }

    // Sin tirada: la medición queda pendiente para el productor
    if (!opt("tiradaGadgets")) return tarjetaDispositivo({ actor, gadget: this });

    const modo = s.estado === "averiado" ? "desventaja" : "normal";
    let opts = { atributo: s.atributo, modo, tipo: "basica", bonus: 0 };
    if (!rapido) {
      opts = await opcionesTirada({ actor, atributo: s.atributo, label: t("dark-explorers.UI.UsarName2", { name: this.name }), modo, gadget: this });
      if (!opts) return;
    }
    if (s.tipo === "emf" && setting("efectosSonido") && opt("efectosAmbientales")) fx.sonar("emf");
    return tirada({ actor, ...opts, label: t("dark-explorers.UI.UsaName", { name: this.name }), gadget: this });
  }

  /** Recarga los usos de un consumible. */
  async recargar() {
    if (this.type === "gadget" && this.system.usos.max > 0) return this.update({ "system.usos.value": this.system.usos.max });
  }

  /** Muestra el objeto en el chat. */
  async mostrar() {
    const content = await render("chat/objeto.hbs", {
      item: this,
      descripcion: await foundry.applications.ux.TextEditor.implementation.enrichHTML(this.system.descripcion ?? ""),
      tipoLabel: game.i18n.localize(`TYPES.Item.${this.type}`)
    });
    return ChatMessage.create({ content, speaker: ChatMessage.getSpeaker({ actor: this.actor }) });
  }
}
