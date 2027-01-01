import { registraDatos } from "../i18n.mjs";
// Entes inspirados en Phasmophobia (Kinetic Games), adaptados a las reglas de DETV.
// Claves de prueba: emf5, tci (spirit box), marcas (UV), orbes, escritura, temperatura, dots.
// Textos propios: resumen de comportamiento adaptado a una partida de rol, no copia del juego.

export const PHASMO = [
  { key: "espiritu", name: "Espíritu", en: "Spirit", icon: "spectre", color: "#cfe3ff",
    ev: ["emf5", "tci", "escritura"], umbral: 50, velocidad: "Normal",
    car: ["Interactúa con el grupo"],
    fortaleza: "Ninguna en particular: es el ente «de manual», constante y previsible.",
    debilidad: "El incienso lo calma durante el doble de tiempo que a otros entes: tras purificar la zona no podrá iniciar una caza durante un buen rato.",
    comportamiento: "Actividad moderada y regular. Ideal para un primer episodio." },
  { key: "espectro", name: "Espectro errante", en: "Wraith", icon: "hooded-figure", color: "#c7a2ff",
    ev: ["emf5", "tci", "dots"], umbral: 50, velocidad: "Normal",
    car: ["De avance rápido"],
    fortaleza: "Puede desvanecerse y reaparecer junto a un investigador concreto, sin recorrer el camino.",
    debilidad: "Nunca pisa la sal: no deja huellas en ella. La sal tampoco lo frena.",
    comportamiento: "Aparece de la nada al lado de alguien. La sal esparcida permanece intacta aunque haya pasado por allí." },
  { key: "fantasma", name: "Fantasma", en: "Phantom", icon: "floating-ghost", color: "#e8e8ff",
    ev: ["tci", "marcas", "dots"], umbral: 50, velocidad: "Normal",
    car: ["Interactúa con el grupo"],
    fortaleza: "Mirarlo directamente durante una manifestación hace perder EM al instante (1 EM adicional).",
    debilidad: "Si se le fotografía, desaparece de inmediato (fuera de la caza).",
    comportamiento: "Durante la caza se vuelve casi invisible y parpadea muy poco. Le gusta acercarse a un investigador al azar." },
  { key: "poltergeist", name: "Poltergeist", en: "Poltergeist", icon: "spark-spirit", color: "#ffb627",
    ev: ["tci", "marcas", "escritura"], umbral: 50, velocidad: "Normal",
    car: ["Es muy ruidoso", "Interactúa con el grupo"],
    fortaleza: "Puede lanzar varios objetos a la vez y con violencia; quien presencie el estallido pierde EM.",
    debilidad: "En una habitación vacía de objetos pierde casi todo su poder.",
    comportamiento: "Objetos que vuelan, cajones abiertos, cosas apiladas que caen. Muy fácil de grabar." },
  { key: "banshee", name: "Banshee", en: "Banshee", icon: "screaming", color: "#ff8ad8",
    ev: ["marcas", "orbes", "dots"], umbral: 50, velocidad: "Normal",
    car: ["Interactúa en solitario"],
    fortaleza: "Elige una víctima y solo la persigue a ella. Su umbral se mide con la EM de esa persona, no con la del grupo.",
    debilidad: "Su grito o su canto quedan registrados en un micrófono parabólico o en una grabadora.",
    comportamiento: "Siempre se manifiesta cerca de la misma persona. Canta o tararea más que ningún otro ente." },
  { key: "jinn", name: "Djinn", en: "Jinn", icon: "djinn", color: "#7fd8ff",
    ev: ["emf5", "marcas", "temperatura"], umbral: 50, velocidad: "Rápida si hay corriente",
    car: ["De avance rápido", "Le gusta la luz"],
    fortaleza: "Con la luz eléctrica encendida se lanza a toda velocidad sobre quien vea a lo lejos.",
    debilidad: "Si se corta la luz del edificio pierde su habilidad (y nunca corta la corriente él mismo).",
    comportamiento: "Puede drenar de golpe EM a quien esté cerca de él. Jamás hace saltar los plomos." },
  { key: "pesadilla", name: "Pesadilla", en: "Mare", icon: "sleepy", color: "#9aa4ff",
    ev: ["tci", "orbes", "escritura"], umbral: 60, velocidad: "Normal",
    car: ["Es más agresivo en la oscuridad"],
    fortaleza: "En la oscuridad caza antes (umbral 60 %).",
    debilidad: "Con la luz encendida su umbral baja al 40 %. Nunca enciende una luz; apaga las que se encienden.",
    comportamiento: "Apaga las luces nada más encenderlas y revienta bombillas." },
  { key: "aparecido", name: "Aparecido", en: "Revenant", icon: "dead-head", color: "#ff5a4e",
    ev: ["orbes", "escritura", "temperatura"], umbral: 50, velocidad: "Muy lenta / muy rápida",
    car: ["De avance lento", "De avance rápido"],
    fortaleza: "Cuando detecta a alguien durante la caza corre muchísimo: huir es casi imposible (desventaja al huir si te ve).",
    debilidad: "Mientras no detecta a nadie se arrastra con una lentitud exasperante. Esconderse funciona.",
    comportamiento: "Pasos lentos que de pronto se aceleran al ver a alguien." },
  { key: "sombra", name: "Sombra", en: "Shade", icon: "shadow-follower", color: "#8d968f",
    ev: ["emf5", "escritura", "temperatura"], umbral: 35, velocidad: "Normal",
    car: ["Interactúa en solitario"],
    fortaleza: "Su timidez la hace muy difícil de encontrar: poca actividad.",
    debilidad: "No caza ni interactúa si hay alguien en su habitación. Solo caza con la EM muy baja (35 %).",
    comportamiento: "Se manifiesta como una silueta oscura o una nube de humo más a menudo que como figura." },
  { key: "demonio", name: "Demonio", en: "Demon", icon: "horned-skull", color: "#ff3b30",
    ev: ["marcas", "escritura", "temperatura"], umbral: 70, velocidad: "Normal",
    car: ["Es más agresivo en la oscuridad"],
    fortaleza: "El más agresivo: empieza a cazar con la EM alta (70 %) y, muy de vez en cuando, a cualquier nivel.",
    debilidad: "El crucifijo es mucho más eficaz contra él (alcance mayor).",
    comportamiento: "Cazas frecuentes y seguidas. El productor puede gastar un PdE para iniciar una caza sin importar la EM." },
  { key: "yurei", name: "Yūrei", en: "Yurei", icon: "nun-face", color: "#b8e0ff",
    ev: ["orbes", "temperatura", "dots"], umbral: 50, velocidad: "Normal",
    car: ["Interactúa con el grupo"],
    fortaleza: "Puede cerrar una puerta lentamente y en silencio: quien esté cerca pierde 2 EM.",
    debilidad: "El incienso lo encierra en su habitación favorita un tiempo.",
    comportamiento: "Puertas que se cierran del todo, despacio, sin ruido. Drena EM más rápido de lo normal." },
  { key: "oni", name: "Oni", en: "Oni", icon: "devil-mask", color: "#ff7a3d",
    ev: ["emf5", "temperatura", "dots"], umbral: 50, velocidad: "Normal",
    car: ["Interactúa con el grupo", "Es muy ruidoso"],
    fortaleza: "Muy activo cuando hay gente cerca: lanza objetos con fuerza.",
    debilidad: "Durante la caza es más visible, así que es más fácil verlo venir. No genera vaho ni niebla.",
    comportamiento: "Se aparece de cuerpo entero con frecuencia." },
  { key: "yokai", name: "Yōkai", en: "Yokai", icon: "fox-head", color: "#ffd27f",
    ev: ["tci", "orbes", "dots"], umbral: 50, velocidad: "Normal",
    car: ["Detecta a los sensitivos", "No puede oír"],
    fortaleza: "Hablar cerca de él lo enfurece: con conversación cerca caza con la EM al 80 %.",
    debilidad: "Durante la caza solo oye voces y aparatos a muy corta distancia (2-3 metros).",
    comportamiento: "Reacciona a cada palabra. En la caza, el silencio y apagar los aparatos salvan vidas." },
  { key: "hantu", name: "Hantu", en: "Hantu", icon: "frozen-body", color: "#9fe8ff",
    ev: ["marcas", "orbes", "temperatura"], forzada: "temperatura", umbral: 50, velocidad: "Según la temperatura",
    car: ["De avance rápido"],
    fortaleza: "Cuanto más frío hace, más rápido se mueve.",
    debilidad: "En zonas cálidas se vuelve lento. Nunca enciende la calefacción ni la luz general.",
    comportamiento: "Su aliento se vuelve visible en el aire durante la caza si la luz está cortada. Siempre deja temperaturas bajo cero." },
  { key: "goryo", name: "Goryō", en: "Goryo", icon: "two-shadows", color: "#b0b0ff",
    ev: ["emf5", "marcas", "dots"], forzada: "dots", umbral: 50, velocidad: "Normal",
    car: ["Interactúa en solitario"],
    fortaleza: "Su silueta en el proyector D.O.T.S. solo aparece en cámara y con la habitación vacía.",
    debilidad: "No se aleja de su habitación favorita y apenas deambula.",
    comportamiento: "Hay que dejar la cámara grabando y salir de la habitación para cazarlo con el D.O.T.S." },
  { key: "myling", name: "Myling", en: "Myling", icon: "imp", color: "#e0ffa0",
    ev: ["emf5", "marcas", "escritura"], umbral: 50, velocidad: "Normal",
    car: ["Es muy ruidoso"],
    fortaleza: "Durante la caza sus pasos apenas se oyen hasta que está encima.",
    debilidad: "Produce sonidos paranormales (lamentos, risas) en grabadoras y micrófonos con mucha frecuencia.",
    comportamiento: "Un niño que llora o ríe en el micro parabólico. En la caza: silencio absoluto… y de repente." },
  { key: "onryo", name: "Onryō", en: "Onryo", icon: "candle-flame", color: "#ffcf3a",
    ev: ["tci", "orbes", "temperatura"], umbral: 60, velocidad: "Normal",
    car: ["Le gusta la luz"],
    fortaleza: "Apagar llamas lo irrita: si apaga varias velas puede cazar sin importar la EM.",
    debilidad: "Teme el fuego: una vela encendida cerca le impide iniciar una caza (actúa como un crucifijo).",
    comportamiento: "Velas y mecheros que se apagan solos. Su umbral cae al 40 % si hay una llama cerca." },
  { key: "gemelos", name: "Los Gemelos", en: "The Twins", icon: "gemini", color: "#a0fff0",
    ev: ["emf5", "tci", "temperatura"], umbral: 50, velocidad: "Uno lento, otro rápido",
    car: ["Interactúa con el grupo", "De avance rápido"],
    fortaleza: "Pueden actuar en dos lugares a la vez.",
    debilidad: "Las interacciones dobles y casi simultáneas los delatan.",
    comportamiento: "Dos fenómenos a la vez en sitios distintos. En la caza, uno se mueve más rápido que el otro." },
  { key: "raiju", name: "Raijū", en: "Raiju", icon: "lightning-helix", color: "#fff27a",
    ev: ["emf5", "orbes", "dots"], umbral: 65, velocidad: "Rápida cerca de aparatos",
    car: ["Odia la tecnología", "De avance rápido"],
    fortaleza: "Se alimenta de los aparatos encendidos: cerca de ellos corre más y caza antes (65 %).",
    debilidad: "Su interferencia afecta a más distancia, así que es fácil de rastrear con el EMF.",
    comportamiento: "Los gadgets fallan a varios metros de él. Apagar el equipo es vital en la caza." },
  { key: "obake", name: "Obake", en: "Obake", icon: "cracked-mask", color: "#e9dcc0",
    ev: ["emf5", "orbes", "marcas"], forzada: "marcas", umbral: 50, velocidad: "Normal",
    car: ["Interactúa con el grupo"],
    fortaleza: "Deja menos huellas y desaparecen antes.",
    debilidad: "A veces cambia de forma y puede dejar huellas de manos con seis dedos.",
    comportamiento: "En la caza su silueta se transforma un instante. Una mano de seis dedos bajo la luz UV es definitiva." },
  { key: "mimico", name: "El Mímico", en: "The Mimic", icon: "duality-mask", color: "#d0a0ff",
    ev: ["tci", "marcas", "temperatura"], falsas: ["orbes"], umbral: 50, velocidad: "La del ente que imita",
    car: ["Interactúa con el grupo"],
    fortaleza: "Imita el comportamiento, la velocidad y las rarezas de otros entes.",
    debilidad: "Siempre muestra orbes como cuarta prueba falsa.",
    comportamiento: "Cambia de «personalidad» durante el caso. Orbes + otras tres pruebas = Mímico." },
  { key: "moroi", name: "Moroi", en: "Moroi", icon: "vampire-dracula", color: "#c04060",
    ev: ["tci", "escritura", "temperatura"], forzada: "tci", umbral: 50, velocidad: "Más rápido con poca EM",
    car: ["No puede ver"],
    fortaleza: "Maldice a quien oye su voz por el spiritbox: esa persona pierde EM el doble de rápido.",
    debilidad: "El incienso lo ciega más tiempo; las pastillas de cordura levantan la maldición.",
    comportamiento: "Cuanto menor es la EM del grupo, más rápido se mueve durante la caza." },
  { key: "deogen", name: "Deogen", en: "Deogen", icon: "tentacle-strike", color: "#9cff9c",
    ev: ["tci", "escritura", "dots"], forzada: "tci", umbral: 40, velocidad: "Rapidísimo lejos / lentísimo cerca",
    car: ["De avance rápido", "De avance lento"],
    fortaleza: "Siempre sabe dónde está cada investigador: esconderse no sirve.",
    debilidad: "Al acercarse a su víctima se vuelve lentísimo: se le puede esquivar dando vueltas.",
    comportamiento: "Por el spiritbox responde con una respiración de toro. Corre como un tren y frena en seco al llegar." },
  { key: "thaye", name: "Thaye", en: "Thaye", icon: "hourglass", color: "#ffe0a0",
    ev: ["orbes", "escritura", "dots"], umbral: 75, velocidad: "Rápido de joven, lento de viejo",
    car: ["De avance rápido"],
    fortaleza: "Recién despierto es rápido, activo y caza muy pronto (75 %).",
    debilidad: "Envejece mientras hay gente cerca: cada vez es más lento, menos activo y caza más tarde (hasta 15 %).",
    comportamiento: "El productor baja su actividad y su umbral a medida que pasa tiempo con el grupo." },
  { key: "aswang", name: "Aswang", en: "Aswang", icon: "bat", color: "#d05050",
    ev: ["escritura", "temperatura", "dots"], umbral: 50, velocidad: "Lenta, pero acelera muchísimo si te ve",
    car: ["De avance rápido"],
    fortaleza: "Si te mantiene a la vista acelera más que ningún otro ente.",
    debilidad: "Su velocidad base es baja y esconderse en un armario o taquilla termina su caza.",
    comportamiento: "Hay que romper la línea de visión y meterse en un escondite cerrado." },
  { key: "kormos", name: "Kormos", en: "Kormos", icon: "beast-eye", color: "#a0a0a0",
    ev: ["tci", "orbes", "marcas"], umbral: 50, velocidad: "Rápido hacia los ruidos",
    car: ["No puede ver"],
    fortaleza: "Oye pasos a gran distancia, sobre todo si alguien corre (umbral 70 % si se corre en su sala).",
    debilidad: "Casi ciego: solo ve a quien se mueve a unos pocos metros.",
    comportamiento: "Quedarse quieto y en silencio es la mejor defensa. Correr es una invitación." },
  { key: "gallu", name: "Gallu", en: "Gallu", icon: "daemon-skull", color: "#ff6040",
    ev: ["emf5", "marcas", "tci"], umbral: 50, velocidad: "Normal / enfurecido / debilitado",
    car: ["Odia la tecnología"],
    fortaleza: "El crucifijo, el incienso o la sal lo enfurecen: caza antes (60 %) y más rápido.",
    debilidad: "Si termina una caza estando enfurecido queda debilitado: más lento y caza más tarde (40 %).",
    comportamiento: "Usar herramientas de protección tiene consecuencias. Tres estados: normal, enfurecido, debilitado." },
  { key: "dayan", name: "Dayan", en: "Dayan", icon: "witch-face", color: "#ff9fd0",
    ev: ["emf5", "orbes", "tci"], umbral: 50, velocidad: "Según te muevas",
    car: ["Interactúa en solitario"],
    fortaleza: "Cerca de alguien que se mueve se vuelve más rápido y caza antes (65 %).",
    debilidad: "Cerca de alguien quieto es lenta y caza más tarde (45 %).",
    comportamiento: "Quedarse inmóvil cerca de ella es contraintuitivo… y eficaz." },
  { key: "obambo", name: "Obambo", en: "Obambo", icon: "tribal-mask", color: "#c8a060",
    ev: ["escritura", "marcas", "dots"], umbral: 65, velocidad: "Lenta en calma, rápida agresiva",
    car: ["Interactúa con el grupo"],
    fortaleza: "En estado agresivo es rápido y caza con la EM alta (65 %).",
    debilidad: "En calma solo caza con la EM bajísima (10 %) y es lento.",
    comportamiento: "Alterna entre calma y agresividad. El productor tira 1d6 cada hora de juego: 4-6 agresivo." },
  { key: "deildegast", name: "Deildegast", en: "Deildegast", icon: "grim-reaper", color: "#80c0ff",
    ev: ["emf5", "escritura", "dots"], umbral: 50, velocidad: "Arranca muy rápido",
    car: ["De avance rápido", "Es muy ruidoso"],
    fortaleza: "Empieza sus cazas a toda velocidad.",
    debilidad: "Cada objeto distinto que ha movido lo frena un poco: mover cosas por la casa lo agota.",
    comportamiento: "No acelera al verte, pero sale disparado desde el principio. Los objetos desordenados son tu aliado." }
];

/** Pruebas añadidas para jugar al estilo Phasmophobia. */
export const PRUEBAS_EXTRA = [
  { tabla: 0, clave: "emf5", name: "Lectura EMF de nivel 5", tipo: "circunstancial", icon: "prueba-emf5",
    gadgets: "Medidor EMF, medidor MEL", ejemplos: "El medidor se dispara al máximo",
    desc: ["El medidor marca el máximo de su escala junto a una interacción del ente.", "<b>En Foundry:</b> una tirada con el EMF que saque un 6 natural (crítico) puede contar como lectura de nivel 5 si el ente deja esta prueba.", "Prueba adicional para partidas al estilo Phasmophobia."] },
  { tabla: 0, clave: "dots", name: "Silueta en el proyector D.O.T.S.", tipo: "concluyente", icon: "prueba-dots",
    gadgets: "Proyector D.O.T.S., cámara de vídeo", ejemplos: "Una figura que atraviesa la malla de puntos verdes",
    desc: ["Una figura translúcida cruza la malla de puntos verdes del proyector, a veces solo visible a través de una cámara.", "Prueba adicional para partidas al estilo Phasmophobia."] }
];

/** Gadgets añadidos (equipo de Phasmophobia). */
export const GADGETS_EXTRA = [
  { name: "Proyector D.O.T.S.", icon: "dots", cat: "extra", tipo: "camara", at: "per", detecta: "Silueta D.O.T.S.",
    desc: "Proyecta una malla de puntos de luz verde. Si algo la atraviesa, se recorta su silueta." },
  { name: "Cámara de fotos", icon: "foto", cat: "basico", tipo: "camara", at: "per", detecta: "Cualquier prueba visual (foto de evidencia)", usos: 5,
    desc: "Cámara instantánea con flash. Cada foto de una prueba es material para el episodio. Fotografiar a ciertos entes los hace desvanecerse." },
  { name: "Micrófono parabólico", icon: "parabolico", cat: "extra", tipo: "texto", at: "per", detecta: "Raps, lamentos, mimofonías a distancia",
    desc: "Capta sonidos lejanos a través de las paredes. Útil para localizar la zona de influencia." },
  { name: "Crucifijo", icon: "crucifijo", cat: "extra", tipo: "consumible", at: "con", usos: 2, sinTirada: true,
    efecto: "Colocado en la zona del ente, impide que inicie una caza cerca de él. Se consume con cada caza evitada.",
    desc: "Un crucifijo bendecido. El productor gasta un uso cada vez que el ente intentaría iniciar una caza a su alcance." },
  { name: "Sal", icon: "sal", cat: "basico", tipo: "consumible", at: "per", usos: 3, sinTirada: true,
    efecto: "Una línea de sal en el suelo: si el ente la pisa, deja huellas (marcas y huellas).",
    desc: "Un salero de cocina de toda la vida. Las huellas en la sal se ven mejor con luz UV." },
  { name: "Incienso / atado de salvia", icon: "incienso", cat: "extra", tipo: "consumible", at: "con", usos: 1, sinTirada: true,
    efecto: "Quemado cerca del ente: interrumpe su caza unos instantes o, fuera de ella, le impide cazar durante un tiempo.",
    desc: "Purificar la zona con humo. Algunos entes reaccionan de forma especial." },
  { name: "Pastillas de cordura", icon: "pastillas", cat: "extra", tipo: "consumible", at: "con", usos: 1, sinTirada: true, curaEM: "1d3",
    efecto: "Recupera 1d3 EM. (Regla opcional: el manual solo permite recuperar EM entre casos.)",
    desc: "Un bote de pastillas tranquilizantes sin receta. Uso opcional, a criterio del productor." },
  { name: "Vela", icon: "vela", cat: "basico", tipo: "luz", at: "per", fuenteLuz: true, usos: 1,
    desc: "Luz tenue y temblorosa. Algunos entes temen el fuego; otros lo apagan en cuanto pueden." },
  { name: "Mechero", icon: "mechero", cat: "basico", tipo: "luz", at: "per", fuenteLuz: true,
    desc: "Para encender velas e incienso. En una emergencia, una llama pequeña es mejor que nada." },
  { name: "Cámara de cabeza", icon: "headcam", cat: "extra", tipo: "camara", at: "per", detecta: "Registro en primera persona",
    desc: "Cámara de casco con visión nocturna. Permite grabar con las manos libres (no ocupa una de las dos manos)." },
  { name: "Trípode", icon: "tripode", cat: "basico", tipo: "generico", at: "con", detecta: "Plano fijo para cualquier cámara",
    desc: "Para dejar una cámara grabando una zona sin nadie delante." }
];

/** Eventos paranormales aleatorios (1d12). */
export const EVENTOS = [
  "Alguien oye su nombre susurrado al oído. Pierde 1 EM.",
  "Una silueta aparece un instante al final del pasillo y se desvanece.",
  "Una puerta se cierra de golpe detrás del grupo.",
  "Las luces parpadean y una bombilla estalla.",
  "Un objeto sale despedido de una estantería.",
  "Pasos lentos en el piso de arriba… donde no hay nadie.",
  "Una respiración fría en la nuca del investigador más aislado.",
  "Un juguete o aparato se enciende solo y suena.",
  "Vaho al respirar: la temperatura cae de golpe en la habitación.",
  "El grifo se abre y el lavabo se llena de agua turbia.",
  "En la imagen de una cámara aparece una sombra que nadie ve en persona.",
  "Por el walkie-talkie se oye una voz que no es de ningún miembro del grupo."
];

/* ------------------------------------------------------------------ */
/*  Compatibilidad con las reglas base de DETV                         */
/* ------------------------------------------------------------------ */

/** Pruebas exclusivas del modo Phasmophobia y su equivalente en las reglas base. */
export const EQUIVALENTE_BASE = { emf5: "electricas", dots: "fantasmogenesis" };

/** Características (al menos tres, como pide el manual) para jugar cada ente con las reglas base. */
const CARACTERISTICAS_BASE = {
  espiritu: ["Interactúa con el grupo", "Es más agresivo en la oscuridad", "Es muy ruidoso"],
  espectro: ["De avance rápido", "Interactúa en solitario", "Es más agresivo en la oscuridad"],
  fantasma: ["Interactúa con el grupo", "Detecta a los sensitivos", "Es más agresivo en la oscuridad"],
  poltergeist: ["Es muy ruidoso", "Interactúa con el grupo", "Odia la tecnología"],
  banshee: ["Interactúa en solitario", "Detecta a los sensitivos", "Es más agresivo en la oscuridad"],
  jinn: ["De avance rápido", "Le gusta la luz", "Interactúa en solitario"],
  pesadilla: ["Es más agresivo en la oscuridad", "Odia la tecnología", "Interactúa en solitario"],
  aparecido: ["De avance lento", "De avance rápido", "Es más agresivo en la oscuridad"],
  sombra: ["Interactúa en solitario", "De avance lento", "Es más agresivo en la oscuridad"],
  demonio: ["Es más agresivo en la oscuridad", "De avance rápido", "Interactúa con el grupo"],
  yurei: ["Interactúa con el grupo", "De avance lento", "Es más agresivo en la oscuridad"],
  oni: ["Interactúa con el grupo", "Es muy ruidoso", "De avance rápido"],
  yokai: ["Detecta a los sensitivos", "No puede oír", "Interactúa con el grupo"],
  hantu: ["De avance rápido", "Es más agresivo en la oscuridad", "No puede «hablar»"],
  goryo: ["Interactúa en solitario", "De avance lento", "No puede «hablar»"],
  myling: ["Es muy ruidoso", "Interactúa con el grupo", "De avance rápido"],
  onryo: ["Le gusta la luz", "Interactúa con el grupo", "De avance rápido"],
  gemelos: ["Interactúa con el grupo", "De avance rápido", "De avance lento"],
  raiju: ["Odia la tecnología", "De avance rápido", "Interactúa con el grupo"],
  obake: ["Interactúa con el grupo", "No puede «hablar»", "Es más agresivo en la oscuridad"],
  mimico: ["Interactúa con el grupo", "De avance rápido", "Detecta a los sensitivos"],
  moroi: ["No puede ver", "Detecta a los sensitivos", "Es más agresivo en la oscuridad"],
  deogen: ["De avance rápido", "De avance lento", "Detecta a los sensitivos"],
  thaye: ["De avance rápido", "Interactúa con el grupo", "Es muy ruidoso"],
  aswang: ["De avance rápido", "De avance lento", "Es más agresivo en la oscuridad"],
  kormos: ["No puede ver", "Es más agresivo en la oscuridad", "De avance rápido"],
  gallu: ["Odia la tecnología", "Es muy ruidoso", "De avance rápido"],
  dayan: ["Interactúa en solitario", "De avance rápido", "Detecta a los sensitivos"],
  obambo: ["Interactúa con el grupo", "De avance lento", "De avance rápido"],
  deildegast: ["De avance rápido", "Es muy ruidoso", "Interactúa con el grupo"]
};

/** Prueba base adicional que encaja con el comportamiento de algunos entes. */
const EXTRA_BASE = {
  espiritu: "raps", poltergeist: "psicoquinesis", banshee: "raps", pesadilla: "electricas", demonio: "posesion",
  oni: "psicoquinesis", myling: "raps", onryo: "combustion", fantasma: "fantasmogenesis", moroi: "dermografias",
  gallu: "psicoquinesis", deildegast: "psicoquinesis", raiju: "electricas", kormos: "raps"
};

for (const g of PHASMO) {
  g.car = CARACTERISTICAS_BASE[g.key] ?? g.car;
  const base = g.ev.map(k => EQUIVALENTE_BASE[k] ?? k);
  if (EXTRA_BASE[g.key]) base.push(EXTRA_BASE[g.key]);
  g.evBase = [...new Set(base)];
}

/**
 * Reparte las pruebas de un ente según el modo de juego:
 * "" = ambas reglas, "base" = solo reglas del manual, "phasmo" = solo modo Phasmophobia.
 */
export function modosDePruebas(evBase, evPhasmo = []) {
  const out = {};
  for (const k of evBase) out[k] = evPhasmo.includes(k) ? "" : "base";
  for (const k of evPhasmo) if (!(k in out)) out[k] = "phasmo";
  return out;
}

/** Equivalencia Phasmophobia de los expedientes del bestiario original. */
export const BESTIARIO_PHASMO = {
  "Mister Karussell": "onryo",
  "La Santa Compaña": "yurei",
  "El Duende del Patio de Luces": "poltergeist",
  "La Niña del Pabellón C": "banshee",
  "El Fraile Descabezado": "aparecido",
  "La Lavandera del Río": "hantu",
  "El Inquilino de la 4B": "raiju",
  "La Novia del Pantano": "fantasma"
};

registraDatos({ PHASMO, PRUEBAS_EXTRA, GADGETS_EXTRA, EVENTOS, CARACTERISTICAS_BASE });
