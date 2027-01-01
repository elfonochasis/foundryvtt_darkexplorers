/**
 * Menú «Reglas opcionales y extras»: todo lo que no es del manual se activa aquí.
 */
import { SYSTEM_ID, SYSTEM_PATH } from "../config.mjs";
import { abrirGuia } from "../util.mjs";

const { HandlebarsApplicationMixin, ApplicationV2 } = foundry.applications.api;

import { REGLAS } from "../data/reglas-datos.mjs";
import { t } from "../i18n.mjs";

export { REGLAS };

export function registrarReglas(onChange = {}) {
  for (const g of REGLAS) for (const o of g.opciones) {
    game.settings.register(SYSTEM_ID, o.key, {
      name: o.label, hint: o.hint ?? "", scope: "world", config: false,
      type: o.type === "bool" ? Boolean : o.type === "number" ? Number : String,
      default: o.default, ...(o.choices ? { choices: o.choices } : {}),
      onChange: onChange[o.key] ?? onChange["*"]
    });
  }
  game.settings.registerMenu(SYSTEM_ID, "reglasMenu", {
    name: t("dark-explorers.UI.ReglasOpcionalesYExtras"), label: t("dark-explorers.UI.ConfigurarReglasYExtras"), icon: "fa-solid fa-sliders",
    hint: t("dark-explorers.UI.TodoLoQueNoEsDel"),
    type: ReglasConfig, restricted: true
  });
}

export class ReglasConfig extends HandlebarsApplicationMixin(ApplicationV2) {
  static DEFAULT_OPTIONS = {
    id: "detv-reglas", tag: "form", classes: ["detv", "detv-reglas"],
    window: { title: "dark-explorers.UI.ReglasOpcionalesYExtras", icon: "fa-solid fa-sliders", resizable: true },
    position: { width: 620, height: 720 },
    form: { handler: ReglasConfig.#guardar, closeOnSubmit: true },
    actions: { guia: () => abrirGuia(t("dark-explorers.UI.ReglasOpcionalesYExtras")) }
  };
  static PARTS = { form: { template: `${SYSTEM_PATH}/templates/apps/reglas.hbs`, scrollable: [".reglas-scroll"] } };

  async _prepareContext() {
    return {
      grupos: REGLAS.map(g => ({
        ...g, opciones: g.opciones.map(o => ({
          ...o, value: game.settings.get(SYSTEM_ID, o.key),
          isBool: o.type === "bool", isNumber: o.type === "number", isSelect: o.type === "select", isText: o.type === "text",
          choices: o.choices ? Object.entries(o.choices).map(([k, v]) => ({ k, v, sel: k === game.settings.get(SYSTEM_ID, o.key) })) : null
        }))
      }))
    };
  }

  static async #guardar(event, form, formData) {
    const data = formData.object;
    for (const g of REGLAS) for (const o of g.opciones) {
      let v = data[o.key];
      if (o.type === "bool") v = !!v;
      else if (o.type === "number") v = Number(v) || 0;
      else v = String(v ?? "").trim();
      if (v !== game.settings.get(SYSTEM_ID, o.key)) await game.settings.set(SYSTEM_ID, o.key, v);
    }
    ui.notifications.info(t("dark-explorers.UI.ReglasYExtrasActualizados"));
  }
}
