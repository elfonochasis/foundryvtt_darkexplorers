/**
 * Dark Explorers TV — constantes y configuración del sistema.
 */
export const SYSTEM_ID = "dark-explorers";
export const SYSTEM_PATH = `systems/${SYSTEM_ID}`;
export const SOCKET = `system.${SYSTEM_ID}`;

export const DETV = {};

DETV.atributos = {
  cue: { label: "Cuerpo", abbr: "CUE", hint: "Esfuerzos físicos: correr, escalar, cargar peso. +1 PV por punto." },
  per: { label: "Percepción", abbr: "PER", hint: "Sensibilidad ante los fenómenos paranormales." },
  con: { label: "Conocimiento", abbr: "CON", hint: "Horas de radio de misterio, libros y foros. +1 EM por punto." }
};

/** Descriptor del modificador según el manual. */
DETV.nivelAtributo = { "-1": "Pésimo", "0": "Promedio", "1": "Bueno", "2": "Experto", "3": "Legendario" };

/** Tabla de atributos por fila (1d6). */
DETV.tablaAtributos = {
  1: { cue: 2, per: 0, con: 1 },
  2: { cue: 2, per: 1, con: 0 },
  3: { cue: 1, per: 0, con: 2 },
  4: { cue: 0, per: 1, con: 2 },
  5: { cue: 1, per: 2, con: 0 },
  6: { cue: 0, per: 2, con: 1 }
};

/** Método alternativo: 1d6 por atributo. */
DETV.tablaModificador = { 1: -1, 2: 0, 3: 0, 4: 0, 5: 1, 6: 2 };

DETV.basePV = 6;
DETV.baseEM = 6;

DETV.resultados = {
  pifia: {
    label: "Pifia", css: "pifia",
    texto: "Has fallado, y bien. Las acciones contra ti en los próximos turnos tendrán ventaja o el productor decidirá otras consecuencias (perder EM, una lesión…)."
  },
  fallo: {
    label: "Fallo", css: "fallo",
    texto: "¡Estuvo cerca! No consigues lo que pretendías, aunque según tus atributos quizá encuentres algo que no esperabas."
  },
  exito: { label: "Éxito", css: "exito", texto: "Consigues lo que te propones." },
  critico: {
    label: "Crítico", css: "critico",
    texto: "Lo consigues de forma tan contundente que el productor puede otorgarte una ventaja adicional."
  }
};

DETV.fases = {
  aturdimiento: {
    label: "Aturdimiento", icon: "dormido",
    texto: "El ente está en letargo. No hay manifestaciones hasta que algo las desencadene (una sensitiva, entrar en su zona de influencia, manipular un objeto ligado a él…)."
  },
  alerta: {
    label: "Alerta", icon: "alerta",
    texto: "El ente está activo y produce fenomenología leve, no letal, moviéndose por su zona de influencia. Exponerse aún puede costar EM o PV."
  },
  caza: {
    label: "Caza", icon: "caza",
    texto: "La actividad se sale de la escala. Su único objetivo es acabar, uno por uno, con los investigadores. Huid o esconderos."
  }
};

DETV.tablaFaseAleatoria = { 1: "aturdimiento", 2: "aturdimiento", 3: "alerta", 4: "alerta", 5: "caza", 6: "caza" };

DETV.caza = {
  pifia: { label: "Pifia del ente", texto: "El ente no consigue su objetivo: el investigador escapa ileso física y mentalmente." },
  fallo: { label: "Fallo del ente", texto: "Ha ido por poco. El investigador pierde puntos de Estabilidad Mental (a elección del productor)." },
  exito: { label: "Éxito del ente", texto: "El fantasma consigue lo que se propone… lo que viene a ser un eufemismo para decir que acaba con la vida del investigador." }
};

DETV.panico = {
  1: { label: "Colapso total", texto: "Sufre un ataque (cardíaco, convulsivo…) que reduce sus PV a cero.", efecto: "pv0" },
  2: { label: "Visión de túnel", texto: "Intenta huir sin importarle nada ni nadie. Pierde 1d6 PV en la desastrosa huida.", efecto: "pv1d6" },
  3: { label: "Respuesta violenta", texto: "Ataca a quien tenga al lado o se hiere a sí mismo si no hay nadie cerca (1d6 PV).", efecto: "violento" },
  4: { label: "Enajenación", texto: "Corre en busca del ente.", efecto: "ninguno" },
  5: { label: "Colapso menor", texto: "Queda inconsciente y pierde 3 PV.", efecto: "pv3" },
  6: { label: "Disposición inquebrantable", texto: "Mantiene la compostura (+1 EM).", efecto: "em1" }
};

DETV.categoriasGadget = {
  basico: "Básico",
  extra: "Extra",
  situacional: "Situacional"
};

DETV.estadosGadget = { ok: "Operativo", averiado: "Averiado", roto: "Roto" };

DETV.tiposGadget = {
  generico: "Genérico",
  emf: "Medidor EMF (lectura 1-5)",
  termometro: "Termómetro",
  binario: "Respuesta binaria (Sí/No)",
  texto: "Comunicación (respuesta escrita)",
  camara: "Registro visual",
  luz: "Fuente de luz",
  consumible: "Consumible / herramienta de protección"
};

DETV.tiposPrueba = {
  circunstancial: "Circunstancial",
  concluyente: "Concluyente",
  mixta: "Circunstancial / Concluyente"
};

/**
 * Pruebas canónicas (para el diario de investigación del canal).
 * La clave coincide con system.clave de los objetos «prueba» del compendio.
 */
DETV.pruebas = {
  psicoquinesis: { label: "Psicoquinesis", tipo: "concluyente", icon: "prueba-psicoquinesis" },
  escritura: { label: "Escritura automática", tipo: "concluyente", icon: "prueba-escritura" },
  tci: { label: "Transcomunicación instrumental", tipo: "mixta", icon: "prueba-tci" },
  marcas: { label: "Marcas y huellas", tipo: "circunstancial", icon: "prueba-marcas" },
  electricas: { label: "Anomalías eléctricas", tipo: "circunstancial", icon: "prueba-electricas" },
  orbes: { label: "Bolas de luz / Orbes", tipo: "concluyente", icon: "prueba-orbes" },
  raps: { label: "Raps, lamentos y mimofonías", tipo: "circunstancial", icon: "prueba-raps" },
  dermografias: { label: "Dermografías", tipo: "concluyente", icon: "prueba-dermografias" },
  temperatura: { label: "Descenso de temperatura", tipo: "concluyente", icon: "prueba-temperatura" },
  fantasmogenesis: { label: "Fantasmogénesis", tipo: "concluyente", icon: "prueba-fantasmogenesis" },
  posesion: { label: "Posesión", tipo: "concluyente", icon: "prueba-posesion" },
  combustion: { label: "Combustión espontánea", tipo: "concluyente", icon: "prueba-combustion" },
  emf5: { label: "Lectura EMF 5", tipo: "circunstancial", icon: "prueba-emf5", phasmo: true },
  dots: { label: "Silueta D.O.T.S.", tipo: "concluyente", icon: "prueba-dots", phasmo: true }
};

/** Pruebas que usa la deducción de entes de Phasmophobia (orden del diario). */
DETV.pruebasPhasmo = ["emf5", "tci", "marcas", "orbes", "escritura", "temperatura", "dots"];

/** Entes de Phasmophobia para la deducción (se rellena en init desde data/phasmo.mjs). */
DETV.phasmo = {};

DETV.nivelesCanal = {
  inicio: { label: "Canal novato", min: 0, basicos: 3, extra: 0 },
  afiliado: { label: "Afiliado", min: 500, basicos: 3, extra: 1 },
  partner: { label: "Partner", min: 2000, basicos: Infinity, extra: Infinity }
};

DETV.tiposEpisodio = {
  periodistico: "Documental periodístico",
  streaming: "Streaming en directo",
  testimonial: "Documental testimonial",
  metraje: "Metraje encontrado",
  observacion: "Documental de observación",
  participativo: "Documental participativo"
};

DETV.usosPdE = {
  mitigar: "Mitigar daño mental",
  repetir: "Repetir una tirada",
  narrar: "Introducir algo en la narración",
  enfrentada: "Sumar +1 a una tirada enfrentada",
  caza: "Forzar una caza (productor, entes agresivos)"
};

DETV.statusEffects = [
  { id: "inconsciente", name: "Inconsciente", img: `${SYSTEM_PATH}/icons/ui/inconsciente.svg` },
  { id: "panico", name: "En pánico", img: `${SYSTEM_PATH}/icons/ui/panico.svg` },
  { id: "muerto", name: "Muerto", img: `${SYSTEM_PATH}/icons/ui/muerto.svg` },
  { id: "poseido", name: "Poseído", img: `${SYSTEM_PATH}/icons/ui/poseido.svg` },
  { id: "escondido", name: "Escondido", img: `${SYSTEM_PATH}/icons/ui/escondido.svg` },
  { id: "aislado", name: "A solas", img: `${SYSTEM_PATH}/icons/ui/aislado.svg` },
  { id: "herido", name: "Herido", img: `${SYSTEM_PATH}/icons/ui/herido.svg` },
  { id: "asustado", name: "Aterrado", img: `${SYSTEM_PATH}/icons/ui/asustado.svg` },
  { id: "ventaja", name: "Con ventaja", img: `${SYSTEM_PATH}/icons/ui/ventaja.svg` }
];

DETV.defaultImg = {
  investigador: `${SYSTEM_PATH}/icons/items/tipo-investigador.svg`,
  fantasma: `${SYSTEM_PATH}/icons/items/tipo-fantasma.svg`,
  pnj: `${SYSTEM_PATH}/icons/items/tipo-pnj.svg`,
  canal: `${SYSTEM_PATH}/icons/items/tipo-canal.svg`,
  gadget: `${SYSTEM_PATH}/icons/items/gadget-emf.svg`,
  arquetipo: `${SYSTEM_PATH}/icons/items/arq-geek.svg`,
  caracteristica: `${SYSTEM_PATH}/icons/items/car-oscuridad.svg`,
  prueba: `${SYSTEM_PATH}/icons/items/prueba-fantasmogenesis.svg`
};

/** Etiqueta de un modificador con signo. */
/** Entes compatibles con las pruebas confirmadas (1) y descartadas (2) del diario. */
export function deducirEntes(diario = {}) {
  const conf = Object.entries(diario).filter(([, v]) => Number(v) === 1).map(([k]) => k);
  const desc = Object.entries(diario).filter(([, v]) => Number(v) === 2).map(([k]) => k);
  return Object.values(DETV.phasmo).filter(g => {
    const posibles = [...g.ev, ...(g.falsas ?? [])];
    if (conf.some(k => !posibles.includes(k))) return false;
    if (desc.some(k => g.ev.includes(k))) return false;
    if (conf.filter(k => g.ev.includes(k)).length > 3) return false;
    return true;
  });
}

export function signed(n) {
  n = Number(n) || 0;
  return n >= 0 ? `+${n}` : `${n}`;
}

/** Resultado (pifia/fallo/éxito/crítico) a partir del dado natural y el total. */
export function resultadoDe(natural, total) {
  if (natural === 1) return "pifia";
  if (natural === 6) return "critico";
  return total >= 4 ? "exito" : "fallo";
}
