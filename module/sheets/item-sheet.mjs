/**
 * Ficha genérica de objetos (gadget, arquetipo, característica, prueba).
 */
import { DETV, SYSTEM_PATH } from "../config.mjs";
import { enrich } from "../util.mjs";
import { t } from "../i18n.mjs";

import { delFormulario } from "../guardado.mjs";
const { HandlebarsApplicationMixin } = foundry.applications.api;
const { ItemSheetV2 } = foundry.applications.sheets;

export class DetvItemSheet extends HandlebarsApplicationMixin(ItemSheetV2) {
  static DEFAULT_OPTIONS = {
    classes: ["detv", "sheet", "item"],
    position: { width: 560, height: 640 },
    form: { submitOnChange: true },
    window: { resizable: true },
    actions: {
      editarImagen: DetvItemSheet.#editarImagen,
      usar: DetvItemSheet.#usar,
      mostrar: DetvItemSheet.#mostrar
    }
  };

  static PARTS = { sheet: { template: `${SYSTEM_PATH}/templates/item/item.hbs`, scrollable: [".detv-scroll"] } };

  get title() {
    return `${game.i18n.localize(`TYPES.Item.${this.document.type}`)}: ${this.document.name}`;
  }

  async _prepareContext(options) {
    const ctx = await super._prepareContext(options);
    const item = this.document;
    Object.assign(ctx, {
      item, system: item.system, systemFields: item.system.schema.fields, config: DETV,
      isGM: game.user.isGM, editable: this.isEditable, tipo: item.type,
      tipoLabel: game.i18n.localize(`TYPES.Item.${item.type}`),
      [`es_${item.type}`]: true,
      enriched: { descripcion: await enrich(item.system.descripcion, { secrets: item.isOwner, relativeTo: item }) }
    });
    if (item.type === "arquetipo") {
      ctx.positivosTexto = item.system.positivos.join("\n");
      ctx.negativosTexto = item.system.negativos.join("\n");
    }
    if (item.type === "prueba") ctx.subs = item.system.subs;
    ctx.opciones = {
      categoria: DETV.categoriasGadget,
      tipoGadget: DETV.tiposGadget,
      estado: DETV.estadosGadget,
      atributo: { cue: t("dark-explorers.UI.CuerpoCue"), per: t("dark-explorers.UI.PercepcionPer"), con: t("dark-explorers.UI.ConocimientoCon") },
      atributoClave: { "": t("dark-explorers.UI.SinRequisitos"), cue: t("dark-explorers.UI.CuerpoCue"), per: t("dark-explorers.UI.PercepcionPer"), con: t("dark-explorers.UI.ConocimientoCon") },
      tipoPrueba: DETV.tiposPrueba,
      obtenida: { "": t("dark-explorers.UI.NoObtenida"), circunstancial: t("dark-explorers.UI.Circunstancial"), concluyente: t("dark-explorers.UI.Concluyente") },
      modo: { "": t("dark-explorers.UI.AmbasReglas"), base: t("dark-explorers.UI.SoloReglasDelManual"), phasmo: t("dark-explorers.UI.SoloModoPhasmophobia") }
    };
    return ctx;
  }

  _processFormData(event, form, formData) {
    // Lo que el esquema rechazaría se ajusta o se queda como estaba: un solo valor malo no puede dejar la hoja sin guardar.
    const data = delFormulario(this, super._processFormData(event, form, formData));
    for (const k of ["positivos", "negativos"]) {
      if (typeof data[`${k}Texto`] === "string") {
        data.system ??= {};
        data.system[k] = data[`${k}Texto`].split("\n").map(s => s.trim()).filter(Boolean);
        delete data[`${k}Texto`];
      }
    }
    return data;
  }

  static async #editarImagen() {
    if (!this.isEditable) return;
    const FP = foundry.applications.apps.FilePicker.implementation;
    return new FP({ type: "image", current: this.document.img, callback: path => this.document.update({ img: path }) }).browse();
  }

  static #usar(event) { return this.document.usar({ rapido: event.shiftKey }); }
  static #mostrar() { return this.document.mostrar(); }
}
