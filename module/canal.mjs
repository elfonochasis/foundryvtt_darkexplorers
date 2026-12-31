/**
 * El canal de YouVideo: episodios, suscriptores y generador de casos.
 */
import { DETV, SYSTEM_ID } from "./config.mjs";
import { render, setting, formDialog, esc, opt, modoPhasmo } from "./util.mjs";

export function canalActivo() {
  const id = setting("canalActivo");
  return game.actors.get(id) ?? game.actors.find(a => a.type === "canal") ?? null;
}

/** Límites de gadgets según el nivel del canal. */
export function limitesGadgets() {
  const canal = canalActivo();
  const nivel = canal?.system.nivel ?? "inicio";
  return { nivel, ...DETV.nivelesCanal[nivel] };
}

/** Publica un episodio: calcula suscriptores a partir de las pruebas del fantasma. */
export async function publicarEpisodio(canal = null) {
  if (!game.user.isGM) return ui.notifications.warn("Solo el productor puede publicar episodios.");
  canal ??= canalActivo();
  if (!canal) return ui.notifications.warn("Crea primero un actor de tipo Canal.");
  const fantasmas = game.actors.filter(a => a.type === "fantasma");
  const tipos = Object.entries(DETV.tiposEpisodio).map(([k, v]) => `<option value="${k}">${v}</option>`).join("");
  const opts = fantasmas.map(f => {
    const r = f.system.recuento;
    return `<option value="${f.id}">${esc(f.name)} — ${r.circ} circ. / ${r.conc} concl.${f.system.fraude ? " (fraude)" : ""}</option>`;
  }).join("");
  const n = canal.system.episodios.length + 1;
  const hipos = Object.values(DETV.phasmo).sort((a, b) => a.name.localeCompare(b.name)).map(g =>
    `<option value="${g.key}" ${canal.system.hipotesis === g.key ? "selected" : ""}>${esc(g.name)}</option>`).join("");
  const data = await formDialog({
    title: `Publicar episodio en «${canal.name}»`,
    width: 480,
    content: `<div class="detv-form">
      <div class="form-group"><label>Título</label><input type="text" name="titulo" value="Episodio ${n}"></div>
      <div class="form-group"><label>Tipo</label><select name="tipo">${tipos}</select></div>
      <div class="form-group"><label>Caso / fantasma</label><select name="fantasma"><option value="">— Sin fantasma (manual) —</option>${opts}</select></div>
      <div class="form-group"><label>Pruebas circunstanciales extra</label><input type="number" name="circ" value="0" min="0"></div>
      <div class="form-group"><label>Pruebas concluyentes extra</label><input type="number" name="conc" value="0" min="0"></div>
      <div class="form-group"><label>Suscriptores extra (espectacularidad)</label><input type="number" name="extra" value="0" step="10"></div>
      ${modoPhasmo() ? `<div class="form-group"><label>Hipótesis del grupo</label><select name="hipotesis"><option value="">— Sin identificar —</option>${hipos}</select></div>` : ""}
      <div class="form-group"><label>Censurado por la plataforma</label><input type="checkbox" name="censurado"></div>
      <p class="hint">Circunstancial: ${setting("subsCircunstancial")} subs · Concluyente: ${setting("subsConcluyente")} subs.
        Un accidente grave (demasiada sangre, una muerte…) impide publicar el episodio: márcalo como censurado.</p>
      <div class="form-group stacked"><label>Notas</label><input type="text" name="notas"></div></div>`,
    ok: "Publicar", icon: "fa-solid fa-upload"
  });
  if (!data) return;
  const f = data.fantasma ? game.actors.get(data.fantasma) : null;
  const r = f?.system.recuento ?? { circ: 0, conc: 0, subs: 0 };
  const circ = r.circ + (Number(data.circ) || 0);
  const conc = r.conc + (Number(data.conc) || 0);
  let subs = r.subs + (Number(data.circ) || 0) * setting("subsCircunstancial") + (Number(data.conc) || 0) * setting("subsConcluyente") + (Number(data.extra) || 0);
  // Identificación del ente (estilo Phasmophobia)
  const tipoReal = f?.system.tipoPhasmo || "";
  if (!modoPhasmo()) data.hipotesis = "";
  const acierto = !!(data.hipotesis && tipoReal && data.hipotesis === tipoReal);
  if (acierto) subs += setting("subsIdentificacion");
  if (data.censurado) subs = 0;
  const antes = canal.system.suscriptores;
  const nivelAntes = canal.system.nivel;
  const despues = Math.max(0, antes + subs);
  const episodio = {
    titulo: data.titulo, fecha: new Date().toLocaleDateString("es-ES"), tipo: data.tipo,
    fantasma: f?.name ?? "", circ, conc, extra: Number(data.extra) || 0, subs, censurado: !!data.censurado, notas: data.notas ?? "",
    hipotesis: data.hipotesis ? DETV.phasmo[data.hipotesis]?.name ?? "" : "", acierto
  };
  const metas = canal.system.metas.map(m => ({ ...m }));
  const nuevasMetas = [];
  for (const m of opt("metasIntermedias") ? metas : []) {
    if (!m.alcanzada && despues >= m.subs) { m.alcanzada = true; nuevasMetas.push(m); }
  }
  await canal.update({
    "system.suscriptores": despues,
    "system.episodios": [...canal.system.episodios, episodio],
    "system.metas": metas,
    "system.hipotesis": ""
  });
  const nivelDespues = canal.system.nivel;
  const content = await render("chat/episodio.hbs", {
    canal, episodio, antes, despues, tipo: DETV.tiposEpisodio[data.tipo], fraude: f?.system.fraude && f?.system.fraudeDescubierto,
    subida: nivelDespues !== nivelAntes ? DETV.nivelesCanal[nivelDespues] : null, nivelKey: nivelDespues, nuevasMetas,
    identificacion: data.hipotesis && tipoReal ? { acierto, hipotesis: DETV.phasmo[data.hipotesis]?.name, real: DETV.phasmo[tipoReal]?.name, bonus: setting("subsIdentificacion") } : null
  });
  await ChatMessage.create({ content, speaker: { alias: `YouVideo · ${canal.name}` } });
  if (nivelDespues !== nivelAntes) game.detv.fx.emitir("emf");
}

/* -------------------------------------------- */
/*  Generador de casos en 4d6                   */
/* -------------------------------------------- */

export const GENERADOR = {
  tipo: { label: "Tipo de episodio", valores: Object.values(DETV.tiposEpisodio) },
  gancho: {
    label: "El gancho",
    valores: ["La llamada de un conocido", "Contacto de las autoridades", "Un correo electrónico anónimo",
      "Una noticia en la sección de sucesos", "Una leyenda urbana", "Comentarios en redes sociales"]
  },
  localizacion: {
    label: "Localización",
    valores: ["Exploración urbana; lugares en ruinas", "Castillos; edificaciones antiguas", "Monasterios; centros religiosos",
      "Colegios; institutos", "Hoteles; apartamentos; casas habitadas", "Hospitales; morgues; cementerios"]
  },
  mecha: {
    label: "Encendiendo la mecha",
    valores: ["Alguien desapareció / murió hace tiempo", "Extrañas marcas en las paredes", "Sonidos / lamentos fuera de lugar",
      "Nadie quiere volver a entrar allí", "Apariciones", "Movimiento de objetos sin control"]
  }
};

export async function generarCaso({ whisper = true } = {}) {
  const roll = await new Roll("4d6").evaluate();
  const res = roll.dice[0].results.map(r => r.result);
  const filas = Object.entries(GENERADOR).map(([k, def], i) => ({ label: def.label, n: res[i], valor: def.valores[res[i] - 1] }));
  const content = await render("chat/caso.hbs", { filas });
  const msg = { content, rolls: [roll], speaker: { alias: "Generador de casos" }, sound: CONFIG.sounds.dice };
  if (whisper && game.user.isGM) msg.whisper = game.users.filter(u => u.isGM).map(u => u.id);
  return ChatMessage.create(msg);
}

/** Genera un fantasma aleatorio (3 características y 3 pruebas) a partir de los compendios. */
export async function generarFantasma() {
  if (!game.user.isGM) return;
  if (modoPhasmo()) {
    const lista = Object.values(DETV.phasmo);
    const r = await new Roll(`1d${lista.length}`).evaluate();
    const g = lista[r.total - 1];
    const actor = await Actor.create({ name: g.name, type: "fantasma" });
    await actor.aplicarPlantilla(g.key);
    await ChatMessage.create({
      whisper: game.users.filter(u => u.isGM).map(u => u.id), rolls: [r], speaker: { alias: "Generador de fantasmas" },
      content: `<div class="detv-card detv-mini"><b>Nuevo ente (modo Phasmophobia):</b> ${esc(g.name)} (1d${lista.length} = ${r.total}). Elige su zona de influencia y su trasfondo.</div>`
    });
    actor.sheet.render({ force: true });
    return actor;
  }
  const pc = game.packs.get(`${SYSTEM_ID}.caracteristicas`);
  const pp = game.packs.get(`${SYSTEM_ID}.pruebas`);
  if (!pc || !pp) return ui.notifications.error("No se encuentran los compendios del sistema.");
  const [cars, prs] = await Promise.all([pc.getDocuments(), pp.getDocuments()]);
  const pick = async (lista, n) => {
    const out = [];
    const tiradas = [];
    let guard = 0;
    while (out.length < n && guard++ < 50) {
      const r = await new Roll("1d12").evaluate();
      tiradas.push(r.total);
      const it = lista.find(i => i.system.tabla === r.total);
      if (it && !out.includes(it)) out.push(it);
    }
    return { out, tiradas };
  };
  const c = await pick(cars, 3);
  const p = await pick(prs, 3);
  const actor = await Actor.create({
    name: "Ente sin identificar", type: "fantasma",
    items: [...c.out, ...p.out].map(i => i.toObject())
  });
  await ChatMessage.create({
    whisper: game.users.filter(u => u.isGM).map(u => u.id),
    speaker: { alias: "Generador de fantasmas" },
    content: `<div class="detv-card detv-mini"><b>Nuevo fantasma creado</b><br>Características (1d12: ${c.tiradas.join(", ")}): ${c.out.map(i => i.name).join(", ")}<br>
      Pruebas (1d12: ${p.tiradas.join(", ")}): ${p.out.map(i => i.name).join(", ")}<br>No olvides elegir su zona de influencia y su trasfondo.</div>`
  });
  actor.sheet.render({ force: true });
  return actor;
}
