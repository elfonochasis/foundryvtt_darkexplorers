/**
 * DataModels de Dark Explorers TV.
 */
import { DETV } from "../config.mjs";
import { pruebaActiva } from "../util.mjs";
import { t as tr } from "../i18n.mjs";

const {
  HTMLField, NumberField, SchemaField, StringField, BooleanField, ArrayField, ObjectField
} = foundry.data.fields;

const int = (initial = 0, opts = {}) => new NumberField({ required: true, nullable: false, integer: true, initial, ...opts });
const str = (initial = "", opts = {}) => new StringField({ required: true, blank: true, initial, ...opts });
const html = () => new HTMLField({ required: true, blank: true, initial: "" });
const bool = (initial = false) => new BooleanField({ required: true, initial });
const recurso = (v = 6) => new SchemaField({ value: int(v, { min: 0 }), max: int(v, { min: 0 }) });
const atributo = () => int(0, { min: -1, max: 3 });

/* -------------------------------------------- */
/*  Actores                                     */
/* -------------------------------------------- */

export class InvestigadorData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      atributos: new SchemaField({ cue: atributo(), per: atributo(), con: atributo() }),
      pv: recurso(DETV.basePV),
      em: recurso(DETV.baseEM),
      bonus: new SchemaField({ pv: int(0), em: int(0) }),
      apariencia: str(),
      motivacion: str(),
      edad: str(),
      ocupacion: str(),
      biografia: html(),
      notas: html(),
      estado: new SchemaField({ muerto: bool(), panico: bool() })
    };
  }

  prepareDerivedData() {
    const a = this.atributos;
    this.pv.max = Math.max(1, DETV.basePV + a.cue + this.bonus.pv);
    this.em.max = Math.max(1, DETV.baseEM + a.con + this.bonus.em);
    this.pv.value = Math.clamp(this.pv.value, 0, this.pv.max);
    this.em.value = Math.clamp(this.em.value, 0, this.em.max);
    // Nivel de cordura (para la ficha y la visibilidad ante el fantasma)
    const ratio = this.em.max ? this.em.value / this.em.max : 0;
    this.cordura = this.em.value <= 0 ? "panico" : ratio <= 0.34 ? "limite" : ratio <= 0.67 ? "alterada" : "estable";
  }

  get arquetipo() {
    return this.parent.items.find(i => i.type === "arquetipo") ?? null;
  }
}

export class FantasmaData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      fase: str("aturdimiento", { choices: () => Object.fromEntries(Object.entries(DETV.fases).map(([k, v]) => [k, v.label])) }),
      actividad: new SchemaField({ value: int(1, { min: 0, max: 5 }), max: int(5) }),
      zona: str(),
      emplazamiento: str(),
      alias: str(),
      tipoPhasmo: str(),
      fortaleza: str(),
      debilidad: str(),
      comportamiento: str(),
      velocidad: str(),
      umbralCaza: int(50, { min: 0, max: 100 }),
      fraude: bool(),
      fraudeDescubierto: bool(),
      subsFraude: int(150, { min: 0 }),
      trasfondo: html(),
      debilidades: html(),
      notas: html()
    };
  }

  prepareDerivedData() {
    this.actividad.max = 5;
  }

  /** EM media del grupo (en %) frente al umbral de caza. */
  get cordura() {
    const inv = game.actors?.filter(a => a.type === "investigador" && !a.system.estado.muerto && a.hasPlayerOwner) ?? [];
    if (!inv.length) return { media: null, umbral: this.umbralCaza, puede: false, n: 0 };
    const media = Math.round(inv.reduce((t, a) => t + (a.system.em.max ? a.system.em.value / a.system.em.max : 0), 0) / inv.length * 100);
    return { media, umbral: this.umbralCaza, puede: media <= this.umbralCaza, n: inv.length };
  }

  /** Suscriptores generados por las pruebas obtenidas. */
  get recuento() {
    const circ = game.settings.get("dark-explorers", "subsCircunstancial");
    const conc = game.settings.get("dark-explorers", "subsConcluyente");
    const pruebas = this.parent.items.filter(i => i.type === "prueba" && pruebaActiva(i));
    const r = { total: pruebas.length, obtenidas: 0, circ: 0, conc: 0, subs: 0 };
    for (const p of pruebas) {
      if (p.system.obtenida === "circunstancial") { r.circ++; r.obtenidas++; }
      else if (p.system.obtenida === "concluyente") { r.conc++; r.obtenidas++; }
    }
    r.subs = r.circ * circ + r.conc * conc;
    if (this.fraude && this.fraudeDescubierto) r.subs += this.subsFraude;
    return r;
  }
}

export class PnjData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      atributos: new SchemaField({ cue: atributo(), per: atributo(), con: atributo() }),
      pv: recurso(6),
      rol: str(),
      actitud: str(),
      sabe: str(),
      descripcion: html(),
      notas: html()
    };
  }
}

export class CanalData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      suscriptores: int(50, { min: 0 }),
      motivacion: str(),
      lema: str(),
      metas: new ArrayField(new SchemaField({
        subs: int(350, { min: 0 }),
        texto: str(),
        alcanzada: bool()
      })),
      episodios: new ArrayField(new SchemaField({
        titulo: str(),
        fecha: str(),
        tipo: str("periodistico"),
        fantasma: str(),
        circ: int(0),
        conc: int(0),
        extra: int(0),
        subs: int(0),
        censurado: bool(),
        hipotesis: str(),
        acierto: bool(),
        notas: str()
      })),
      diario: new ObjectField({ initial: {} }),
      hipotesis: str(),
      notasCaso: html(),
      casoActual: str()
    };
  }

  prepareDerivedData() {
    const s = this.suscriptores;
    this.nivel = s >= 2000 ? "partner" : s >= 500 ? "afiliado" : "inicio";
    // Progreso en la barra: 0→500 ocupa el 50 %, 500→2000 el otro 50 %.
    this.progreso = s >= 2000 ? 100 : s >= 500 ? 50 + ((s - 500) / 1500) * 50 : (s / 500) * 50;
    this.siguiente = s >= 2000 ? null : s >= 500 ? 2000 : 500;
  }
}

/* -------------------------------------------- */
/*  Objetos                                     */
/* -------------------------------------------- */

export class GadgetData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      categoria: str("basico", { choices: () => DETV.categoriasGadget }),
      tipo: str("generico", { choices: () => DETV.tiposGadget }),
      atributo: str("per", { choices: { cue: "CUE", per: "PER", con: "CON" } }),
      fuenteLuz: bool(),
      enMano: bool(),
      encendido: bool(),
      estado: str("ok", { choices: () => DETV.estadosGadget }),
      usos: new SchemaField({ value: int(0, { min: 0 }), max: int(0, { min: 0 }) }),
      sinTirada: bool(),
      desplegado: bool(),
      ubicacion: str(),
      curaEM: str(),
      efecto: str(),
      detecta: str(),
      interfiere: str(),
      descripcion: html()
    };
  }
}

export class ArquetipoData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      atributoClave: str("", { choices: { "": tr("dark-explorers.UI.SinRequisitos"), cue: "CUE", per: "PER", con: "CON" } }),
      lema: str(),
      positivos: new ArrayField(new StringField({ blank: true })),
      negativos: new ArrayField(new StringField({ blank: true })),
      descripcion: html()
    };
  }
}

export class CaracteristicaData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      tabla: int(0, { min: 0, max: 12 }),
      opuesta: str(),
      efecto: str(),
      descripcion: html()
    };
  }
}

export class PruebaData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      clave: str(),
      tipo: str("circunstancial", { choices: () => DETV.tiposPrueba }),
      tabla: int(0, { min: 0, max: 12 }),
      gadgets: str(),
      ejemplos: str(),
      manifestacion: str(),
      obtenida: str("", { choices: { "": tr("dark-explorers.UI.NoObtenida"), circunstancial: tr("dark-explorers.UI.Circunstancial"), concluyente: tr("dark-explorers.UI.Concluyente") } }),
      modo: str("", { choices: { "": tr("dark-explorers.UI.AmbasReglas"), base: tr("dark-explorers.UI.SoloReglasDelManual"), phasmo: tr("dark-explorers.UI.SoloModoPhasmophobia") } }),
      descripcion: html()
    };
  }

  get subs() {
    const circ = game.settings.get("dark-explorers", "subsCircunstancial");
    const conc = game.settings.get("dark-explorers", "subsConcluyente");
    if (this.tipo === "concluyente") return conc;
    if (this.tipo === "mixta") return `${circ} / ${conc}`;
    return circ;
  }
}
