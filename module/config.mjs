import { registraDatos, D } from "./i18n.mjs";
/**
 * Dark Explorers TV — constantes y configuración del sistema.
 */
export const SYSTEM_ID = "dark-explorers";
export const SYSTEM_PATH = `systems/${SYSTEM_ID}`;
export const SOCKET = `system.${SYSTEM_ID}`;

export const DETV = {};

DETV.atributos = {
  cue: { label: D("dark-explorers.Datos._.Cuerpo", "Cuerpo"), abbr: "CUE", hint: D("dark-explorers.Datos._.EsfuerzosFisicosCorrerEscalarCargarPeso", "Esfuerzos físicos: correr, escalar, cargar peso. +1 PV por punto.") },
  per: { label: D("dark-explorers.Datos._.Percepcion", "Percepción"), abbr: "PER", hint: D("dark-explorers.Datos._.SensibilidadAnteLosFenomenosParanormales", "Sensibilidad ante los fenómenos paranormales.") },
  con: { label: D("dark-explorers.Datos._.Conocimiento", "Conocimiento"), abbr: "CON", hint: D("dark-explorers.Datos._.HorasDeRadioDeMisterioLibros", "Horas de radio de misterio, libros y foros. +1 EM por punto.") }
};

/** Descriptor del modificador según el manual. */
DETV.nivelAtributo = { "-1": D("dark-explorers.Datos._.Pesimo", "Pésimo"), "0": D("dark-explorers.Datos._.Promedio", "Promedio"), "1": D("dark-explorers.Datos._.Bueno", "Bueno"), "2": D("dark-explorers.Datos._.Experto", "Experto"), "3": D("dark-explorers.Datos._.Legendario", "Legendario") };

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
    label: D("dark-explorers.Datos._.Pifia", "Pifia"), css: "pifia",
    texto: D("dark-explorers.Datos._.HasFalladoYBienLasAcciones", "Has fallado, y bien. Las acciones contra ti en los próximos turnos tendrán ventaja o el productor decidirá otras consecuencias (perder EM, una lesión…).")
  },
  fallo: {
    label: D("dark-explorers.Datos._.Fallo", "Fallo"), css: "fallo",
    texto: D("dark-explorers.Datos._.EstuvoCercaNoConsiguesLoQue", "¡Estuvo cerca! No consigues lo que pretendías, aunque según tus atributos quizá encuentres algo que no esperabas.")
  },
  exito: { label: D("dark-explorers.Datos._.Exito", "Éxito"), css: "exito", texto: D("dark-explorers.Datos._.ConsiguesLoQueTePropones", "Consigues lo que te propones.") },
  critico: {
    label: D("dark-explorers.Datos._.Critico", "Crítico"), css: "critico",
    texto: D("dark-explorers.Datos._.LoConsiguesDeFormaTanContundente", "Lo consigues de forma tan contundente que el productor puede otorgarte una ventaja adicional.")
  }
};

DETV.fases = {
  aturdimiento: {
    label: D("dark-explorers.Datos._.Aturdimiento", "Aturdimiento"), icon: "dormido",
    texto: D("dark-explorers.Datos._.ElEnteEstaEnLetargoNo", "El ente está en letargo. No hay manifestaciones hasta que algo las desencadene (una sensitiva, entrar en su zona de influencia, manipular un objeto ligado a él…).")
  },
  alerta: {
    label: D("dark-explorers.Datos._.Alerta", "Alerta"), icon: "alerta",
    texto: D("dark-explorers.Datos._.ElEnteEstaActivoYProduce", "El ente está activo y produce fenomenología leve, no letal, moviéndose por su zona de influencia. Exponerse aún puede costar EM o PV.")
  },
  caza: {
    label: D("dark-explorers.UI.Caza", "Caza"), icon: "caza",
    texto: D("dark-explorers.Datos._.LaActividadSeSaleDeLa", "La actividad se sale de la escala. Su único objetivo es acabar, uno por uno, con los investigadores. Huid o esconderos.")
  }
};

DETV.tablaFaseAleatoria = { 1: "aturdimiento", 2: "aturdimiento", 3: "alerta", 4: "alerta", 5: "caza", 6: "caza" };

DETV.caza = {
  pifia: { label: D("dark-explorers.Datos._.PifiaDelEnte", "Pifia del ente"), texto: D("dark-explorers.Datos._.ElEnteNoConsigueSuObjetivo", "El ente no consigue su objetivo: el investigador escapa ileso física y mentalmente.") },
  fallo: { label: D("dark-explorers.Datos._.FalloDelEnte", "Fallo del ente"), texto: D("dark-explorers.Datos._.HaIdoPorPocoElInvestigador", "Ha ido por poco. El investigador pierde puntos de Estabilidad Mental (a elección del productor).") },
  exito: { label: D("dark-explorers.Datos._.ExitoDelEnte", "Éxito del ente"), texto: D("dark-explorers.Datos._.ElFantasmaConsigueLoQueSe", "El fantasma consigue lo que se propone… lo que viene a ser un eufemismo para decir que acaba con la vida del investigador.") }
};

DETV.panico = {
  1: { label: D("dark-explorers.Datos._.ColapsoTotal", "Colapso total"), texto: D("dark-explorers.Datos._.SufreUnAtaqueCardiacoConvulsivoQue", "Sufre un ataque (cardíaco, convulsivo…) que reduce sus PV a cero."), efecto: "pv0" },
  2: { label: D("dark-explorers.Datos._.VisionDeTunel", "Visión de túnel"), texto: D("dark-explorers.Datos._.IntentaHuirSinImportarleNadaNi", "Intenta huir sin importarle nada ni nadie. Pierde 1d6 PV en la desastrosa huida."), efecto: "pv1d6" },
  3: { label: D("dark-explorers.Datos._.RespuestaViolenta", "Respuesta violenta"), texto: D("dark-explorers.Datos._.AtacaAQuienTengaAlLado", "Ataca a quien tenga al lado o se hiere a sí mismo si no hay nadie cerca (1d6 PV)."), efecto: "violento" },
  4: { label: D("dark-explorers.Datos._.Enajenacion", "Enajenación"), texto: D("dark-explorers.Datos._.CorreEnBuscaDelEnte", "Corre en busca del ente."), efecto: "ninguno" },
  5: { label: D("dark-explorers.Datos._.ColapsoMenor", "Colapso menor"), texto: D("dark-explorers.Datos._.QuedaInconscienteYPierde3Pv", "Queda inconsciente y pierde 3 PV."), efecto: "pv3" },
  6: { label: D("dark-explorers.Datos._.DisposicionInquebrantable", "Disposición inquebrantable"), texto: D("dark-explorers.Datos._.MantieneLaCompostura1Em", "Mantiene la compostura (+1 EM)."), efecto: "em1" }
};

DETV.categoriasGadget = {
  basico: D("dark-explorers.Datos._.Basico", "Básico"),
  extra: D("dark-explorers.Datos._.Extra", "Extra"),
  situacional: D("dark-explorers.Datos._.Situacional", "Situacional")
};

DETV.estadosGadget = { ok: D("dark-explorers.Datos._.Operativo", "Operativo"), averiado: D("dark-explorers.UI.Averiado", "Averiado"), roto: D("dark-explorers.Datos._.Roto", "Roto") };

DETV.tiposGadget = {
  generico: D("dark-explorers.Datos._.Generico", "Genérico"),
  emf: D("dark-explorers.Datos._.MedidorEmfLectura15", "Medidor EMF (lectura 1-5)"),
  termometro: D("dark-explorers.Datos._.Termometro", "Termómetro"),
  binario: D("dark-explorers.Datos._.RespuestaBinariaSiNo", "Respuesta binaria (Sí/No)"),
  texto: D("dark-explorers.Datos._.ComunicacionRespuestaEscrita", "Comunicación (respuesta escrita)"),
  camara: D("dark-explorers.Datos._.RegistroVisual", "Registro visual"),
  luz: D("dark-explorers.UI.FuenteDeLuz", "Fuente de luz"),
  consumible: D("dark-explorers.Datos._.ConsumibleHerramientaDeProteccion", "Consumible / herramienta de protección")
};

DETV.tiposPrueba = {
  circunstancial: D("dark-explorers.UI.Circunstancial", "Circunstancial"),
  concluyente: D("dark-explorers.UI.Concluyente", "Concluyente"),
  mixta: D("dark-explorers.Datos._.CircunstancialConcluyente", "Circunstancial / Concluyente")
};

/**
 * Pruebas canónicas (para el diario de investigación del canal).
 * La clave coincide con system.clave de los objetos «prueba» del compendio.
 */
DETV.pruebas = {
  psicoquinesis: { label: D("dark-explorers.Datos._.Psicoquinesis", "Psicoquinesis"), tipo: "concluyente", icon: "prueba-psicoquinesis" },
  escritura: { label: D("dark-explorers.Datos._.EscrituraAutomatica", "Escritura automática"), tipo: "concluyente", icon: "prueba-escritura" },
  tci: { label: D("dark-explorers.Datos._.TranscomunicacionInstrumental", "Transcomunicación instrumental"), tipo: "mixta", icon: "prueba-tci" },
  marcas: { label: D("dark-explorers.Datos._.MarcasYHuellas", "Marcas y huellas"), tipo: "circunstancial", icon: "prueba-marcas" },
  electricas: { label: D("dark-explorers.Datos._.AnomaliasElectricas", "Anomalías eléctricas"), tipo: "circunstancial", icon: "prueba-electricas" },
  orbes: { label: D("dark-explorers.Datos._.BolasDeLuzOrbes", "Bolas de luz / Orbes"), tipo: "concluyente", icon: "prueba-orbes" },
  raps: { label: D("dark-explorers.Datos._.RapsLamentosYMimofonias", "Raps, lamentos y mimofonías"), tipo: "circunstancial", icon: "prueba-raps" },
  dermografias: { label: D("dark-explorers.Datos._.Dermografias", "Dermografías"), tipo: "concluyente", icon: "prueba-dermografias" },
  temperatura: { label: D("dark-explorers.Datos._.DescensoDeTemperatura", "Descenso de temperatura"), tipo: "concluyente", icon: "prueba-temperatura" },
  fantasmogenesis: { label: D("dark-explorers.Datos._.Fantasmogenesis", "Fantasmogénesis"), tipo: "concluyente", icon: "prueba-fantasmogenesis" },
  posesion: { label: D("dark-explorers.Datos._.Posesion", "Posesión"), tipo: "concluyente", icon: "prueba-posesion" },
  combustion: { label: D("dark-explorers.Datos._.CombustionEspontanea", "Combustión espontánea"), tipo: "concluyente", icon: "prueba-combustion" },
  emf5: { label: D("dark-explorers.Datos._.LecturaEmf5", "Lectura EMF 5"), tipo: "circunstancial", icon: "prueba-emf5", phasmo: true },
  dots: { label: D("dark-explorers.Datos._.SiluetaDOTS", "Silueta D.O.T.S."), tipo: "concluyente", icon: "prueba-dots", phasmo: true }
};

/** Pruebas que usa la deducción de entes de Phasmophobia (orden del diario). */
DETV.pruebasPhasmo = ["emf5", "tci", "marcas", "orbes", "escritura", "temperatura", "dots"];

/** Entes de Phasmophobia para la deducción (se rellena en init desde data/phasmo.mjs). */
DETV.phasmo = {};

DETV.nivelesCanal = {
  inicio: { label: D("dark-explorers.Datos._.CanalNovato", "Canal novato"), min: 0, basicos: 3, extra: 0 },
  afiliado: { label: D("dark-explorers.Datos._.Afiliado", "Afiliado"), min: 500, basicos: 3, extra: 1 },
  partner: { label: D("dark-explorers.Datos._.Partner", "Partner"), min: 2000, basicos: Infinity, extra: Infinity }
};

DETV.tiposEpisodio = {
  periodistico: D("dark-explorers.Datos._.DocumentalPeriodistico", "Documental periodístico"),
  streaming: D("dark-explorers.Datos._.StreamingEnDirecto", "Streaming en directo"),
  testimonial: D("dark-explorers.Datos._.DocumentalTestimonial", "Documental testimonial"),
  metraje: D("dark-explorers.Datos._.MetrajeEncontrado", "Metraje encontrado"),
  observacion: D("dark-explorers.Datos._.DocumentalDeObservacion", "Documental de observación"),
  participativo: D("dark-explorers.Datos._.DocumentalParticipativo", "Documental participativo")
};

DETV.usosPdE = {
  mitigar: D("dark-explorers.Datos._.MitigarDanoMental", "Mitigar daño mental"),
  repetir: D("dark-explorers.Datos._.RepetirUnaTirada", "Repetir una tirada"),
  narrar: D("dark-explorers.Datos._.IntroducirAlgoEnLaNarracion", "Introducir algo en la narración"),
  enfrentada: D("dark-explorers.Datos._.Sumar1AUnaTiradaEnfrentada", "Sumar +1 a una tirada enfrentada"),
  caza: D("dark-explorers.Datos._.ForzarUnaCazaProductorEntesAgresivos", "Forzar una caza (productor, entes agresivos)")
};

DETV.statusEffects = [
  { id: "inconsciente", name: D("dark-explorers.Datos._.Inconsciente", "Inconsciente"), img: `${SYSTEM_PATH}/icons/ui/inconsciente.svg` },
  { id: "panico", name: D("dark-explorers.Datos._.EnPanico", "En pánico"), img: `${SYSTEM_PATH}/icons/ui/panico.svg` },
  { id: "muerto", name: D("dark-explorers.Datos._.Muerto", "Muerto"), img: `${SYSTEM_PATH}/icons/ui/muerto.svg` },
  { id: "poseido", name: D("dark-explorers.Datos._.Poseido", "Poseído"), img: `${SYSTEM_PATH}/icons/ui/poseido.svg` },
  { id: "escondido", name: D("dark-explorers.Datos._.Escondido", "Escondido"), img: `${SYSTEM_PATH}/icons/ui/escondido.svg` },
  { id: "aislado", name: "A solas", img: `${SYSTEM_PATH}/icons/ui/aislado.svg` },
  { id: "herido", name: D("dark-explorers.Datos._.Herido", "Herido"), img: `${SYSTEM_PATH}/icons/ui/herido.svg` },
  { id: "asustado", name: D("dark-explorers.Datos._.Aterrado", "Aterrado"), img: `${SYSTEM_PATH}/icons/ui/asustado.svg` },
  { id: "ventaja", name: D("dark-explorers.Datos._.ConVentaja", "Con ventaja"), img: `${SYSTEM_PATH}/icons/ui/ventaja.svg` }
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

registraDatos({ DETV });
