// Contenido de objetos: arquetipos, gadgets, características y pruebas.
const I = n => `systems/dark-explorers/icons/items/${n}.svg`;
const p = (...parr) => parr.map(t => `<p>${t}</p>`).join("");

export const ARQUETIPOS = [
  {
    name: "La Geek", img: I("arq-geek"), key: "geek",
    system: {
      atributoClave: "con", lema: "¡No olvides cargar las baterías!",
      positivos: ["Puedo arreglarlo", "No es más que una interferencia"],
      negativos: ["¿Dónde está mi smartphone?", "Otra vez sin wifi"],
      descripcion: p("Con diez años ya desmontabas cualquier aparato que cayera en tus manos; con once, lo volvías a montar casi con los ojos cerrados. No hay dispositivo electrónico que se te resista.",
        "<b>Necesita puntos en CON.</b> Ideal para manejar y reparar gadgets. Ojo: los fantasmas que <i>odian la tecnología</i> te tendrán en el punto de mira.")
    }
  },
  {
    name: "El Escritor", img: I("arq-escritor"), key: "escritor",
    system: {
      atributoClave: "con", lema: "La inspiración se encuentra en lugares insospechados.",
      positivos: ["Me haré famoso escribiendo esta historia", "Soy arrebatador"],
      negativos: ["¡Mierda! ¿Me he dejado la libreta en casa?", "Nunca escribiré nada creíble"],
      descripcion: p("Buscas escribir la novela perfecta de ocultismo y misterio. Te enfrentas a los casos con curiosidad, mente abierta y tomando buena nota de todo. Tus referentes: Poe, Christie y Doyle.",
        "<b>Necesita puntos en CON.</b>")
    }
  },
  {
    name: "La Reportera", img: I("arq-reportera"), key: "reportera",
    system: {
      atributoClave: "cue", lema: "Fantasmas y apariciones, ¿por qué no?",
      positivos: ["Vamos, no ha sido para tanto", "¿Documentarme? ¡Llevo semanas estudiando el caso!"],
      negativos: ["Debo ver más", "No hay pregunta impertinente"],
      descripcion: p("Audaz y valiente, siempre en primera línea, alerta y con olfato para las buenas historias. Te curtiste como reportera de investigación en zonas complicadas y te tomas lo paranormal tan en serio como cualquier otra investigación.",
        "<b>Necesita puntos en CUE.</b>")
    }
  },
  {
    name: "El Sensitivo", img: I("arq-sensitivo"), key: "sensitivo",
    system: {
      atributoClave: "per", lema: "La segunda vista.",
      positivos: ["En serio, ¿no notáis eso?", "¡Ahora! Ya se ha marchado"],
      negativos: ["Creo que algo me está siguiendo", "No puedo evitar su atracción"],
      descripcion: p("Desde pequeño sentías cosas que los demás no. Tu infancia no fue sencilla, algo que solo entienden quienes tienen «la segunda vista». Ahora comprendes lo que te pasa y lo controlas… más o menos.",
        "<b>Necesita puntos en PER.</b> Los fantasmas que <i>detectan a los sensitivos</i> te convertirán en su objetivo prioritario.")
    }
  },
  {
    name: "La Escéptica", img: I("arq-esceptica"), key: "esceptica",
    system: {
      atributoClave: "per", lema: "La ciencia puede explicarlo.",
      positivos: ["Ha sido el viento", "La ciencia dice…"],
      negativos: ["¡Creí que todo era un montaje!", "¿Para qué vamos a bajar?"],
      descripcion: p("No te crees nada. Estás convencida de que hay una explicación lógica para cada fenómeno que has presenciado. Quizá no sepas qué reacción química ha dejado esa mancha con forma de mano en la pared, pero confías en que la ciencia lo explicará.",
        "<b>Necesita puntos en PER.</b> Perfecta para destapar fraudes.")
    }
  },
  {
    name: "El Conspiranoico", img: I("arq-conspiranoico"), key: "conspiranoico",
    system: {
      atributoClave: "", lema: "Elige tu propio veneno.",
      positivos: ["No miréis ahora, creo que nos vigilan", "¿En serio no sabes rastrear un animal?"],
      negativos: ["Según la deep web esto se debe a…", "De verdad, creo que todo es un burdo montaje"],
      descripcion: p("Para ti todo forma parte de una gran conspiración: preppers del fin del mundo, ovnis, gobiernos en la sombra, terraplanistas, negacionistas…",
        "<b>Sin requisitos</b> de atributo.")
    }
  }
];

const G = (name, icon, cat, tipo, atributo, detecta, desc, extra = {}) => ({
  name, img: I(`gadget-${icon}`),
  system: { categoria: cat, tipo, atributo, detecta, descripcion: p(...[].concat(desc)), fuenteLuz: false, enMano: false, encendido: false, estado: "ok", interfiere: "", ...extra }
});

export const GADGETS = [
  // Básicos
  G("Linterna", "linterna", "basico", "luz", "per", "—", "Imprescindible: muchos emplazamientos están abandonados. Sin una buena linterna poca investigación se podrá realizar.", { fuenteLuz: true }),
  G("Cámara de vídeo", "camara", "basico", "camara", "per", "Orbes, fantasmogénesis, psicoquinesis (cualquier prueba visual)",
    ["El gadget imprescindible, con «modo noche» para grabar casi a oscuras.", "Sin cámaras grabando no hay episodio que subir a YouVideo. Necesaria para registrar las manifestaciones visuales."]),
  G("Walkie-Talkies", "walkie", "basico", "generico", "con", "Comunicación del grupo (y alguna voz que no es del grupo)",
    "Transmisores en la banda libre PMR446, muy útiles cuando la situación obliga al grupo a separarse."),
  G("Medidor electromagnético (EMF)", "emf", "basico", "emf", "per", "Casi cualquier manifestación: lectura 4 o superior = prueba válida",
    ["Identifica variaciones electromagnéticas de alto nivel (50 Hz – 20.000 Hz). Sirve como brújula para encontrar los puntos calientes.", "<b>En Foundry:</b> la tarjeta muestra una lectura 1-5 según el dado; con 4 o más la lectura es una prueba válida."],
    { interfiere: "Su pitido puede arruinar una grabación de audio" }),
  G("Grabadora de sonido", "grabadora", "basico", "texto", "per", "Transcomunicación instrumental (psicofonías, circunstancial)",
    ["De la cinta magnética al formato digital: la utilidad sigue siendo la misma, que las manifestaciones dejen su impronta en la grabación.", "<b>En Foundry:</b> el productor puede revelar lo que se oye al revisar la grabación con el botón «Responder»."]),
  G("Libro de escritura automática", "libro", "basico", "texto", "con", "Escritura automática",
    "Un cuaderno forrado en piel sintética negra, hojas amarillentas de papel robusto y rugoso y un lápiz de carboncillo para las sesiones de interacción."),
  G("Linterna UV", "linterna_uv", "basico", "luz", "per", "Marcas y huellas", "Con la luz ultravioleta se comprueba si el ente ha dejado huellas o marcas en sus interacciones.", { fuenteLuz: true }),
  G("Dispositivo de respuesta binaria (DRB)", "drb", "basico", "binario", "con", "Respuestas Sí / No",
    ["Permite hacer preguntas sencillas: un LED verde para el SÍ y uno rojo para el NO. Como una ouija, pero mucho más limitada.", "<b>En Foundry:</b> el productor enciende el LED desde la tarjeta del chat."]),
  // Extra
  G("Escáner de radio (spiritbox)", "spiritbox", "extra", "texto", "con", "Transcomunicación instrumental (concluyente)",
    "Barre todo el espectro de radiofrecuencia en segundos generando ruido blanco. A través de él se escuchan en tiempo real voces lejanas, lamentos o frases completas."),
  G("Eterófono (theremin)", "eterofono", "extra", "generico", "per", "Proximidad de presencias",
    "El primer instrumento electrónico. Se toca moviendo las manos entre dos antenas; algunos investigadores lo usan como sensor de presencias."),
  G("Termómetro digital", "termometro", "extra", "termometro", "per", "Descenso pronunciado de temperaturas",
    "Detecta por infrarrojos los cambios bruscos de temperatura. El productor puede revelar la lectura desde la tarjeta."),
  G("Cámara termográfica", "termografica", "extra", "camara", "per", "Descenso de temperaturas; preludio de fantasmogénesis",
    "Muestra el calor en un espectro del azul (frío) al amarillo anaranjado (calor). A menudo capta la forma de una aparición en los instantes previos."),
  G("Cámara SLS", "sls", "extra", "camara", "per", "Fantasmogénesis (figuras de palo)",
    "Su software e infrarrojos detectan cuerpos y los representan como figuras de nodos unidos por las articulaciones."),
  G("Sensor de sonido", "sensor_sonido", "extra", "generico", "per", "Raps, lamentos y mimofonías",
    "Se activa con cualquier ruido que supere el umbral fijado. Guarda los datos hasta volcarlos o los envía al MultiReceptor."),
  G("Sensor de movimiento", "sensor_movimiento", "extra", "generico", "per", "Movimiento, psicoquinesis",
    "Barre su ángulo de visión, pita al detectar movimiento y avisa al instante al MultiReceptor."),
  G("Medidor MEL", "mel", "extra", "emf", "per", "EMF + temperatura", "Combina en una sola unidad el medidor EMF y el termómetro digital."),
  G("Cartas Zenner", "zenner", "extra", "generico", "per", "Percepción extrasensorial",
    "Mazo de veinticinco cartas con cinco figuras geométricas para potenciar la percepción extrasensorial."),
  G("Matriz láser", "matriz_laser", "extra", "camara", "per", "Fantasmogénesis, movimiento",
    "Proyecta una malla de puntos: si algo pasa por delante, sea de este mundo o no, los puntos se distorsionan o parpadean."),
  G("Muñeco de investigación", "muneco", "extra", "generico", "per", "Psicoquinesis, interacción",
    "Parece un peluche, pero lleva sensores de presión y movimiento que reproducen preguntas al azar: «¿quieres jugar conmigo?», «¿cómo te llamas?»…"),
  G("Cámara fija con sensor de luz infrarroja", "camara_ir", "extra", "camara", "per", "Cualquier prueba visual en su rango",
    "La cámara de los guardas forestales: colocada y activada, se dispara cada vez que algo pasa por su campo de visión."),
  G("Barras de luz química", "barras", "extra", "luz", "per", "Marcas y huellas (alcance menor que la UV)",
    "Luz de un solo uso sin electricidad. Hacen las veces de linterna UV, aunque con menos alcance y potencia.", { fuenteLuz: true }),
  G("Varillas de radiestesia", "varillas", "extra", "binario", "per", "Energía del lugar; preguntas Sí / No",
    "Dos varillas de cobre en L. Si se cruzan en X la zona tiene energía (o agua subterránea). En preguntas: X significa NO; si se abren, SÍ."),
  G("Gafas de visión nocturna", "gafas_nv", "extra", "luz", "per", "Ver en la oscuridad", "De origen militar: permiten ver en la oscuridad y amplían el rango del espectro visible.", { fuenteLuz: true }),
  G("MultiReceptor", "multireceptor", "extra", "generico", "con", "Recibe en directo los datos de sensores y cámaras",
    "Equipo informático portátil que sustituye a la vieja furgoneta llena de monitores para recibir y almacenar los datos."),
  // Situacionales
  G("Tabla de ouija", "ouija", "situacional", "texto", "con", "Comunicación con el ente", "Gadget situacional que puede encontrarse en ciertos escenarios. Usar con mucho cuidado."),
  G("Muñeco vudú", "vudu", "situacional", "generico", "con", "Vínculo con el ente", "Objeto ligado a la entidad; manipularlo puede despertarla."),
  G("Extrañas inscripciones", "inscripciones", "situacional", "generico", "con", "Pistas sobre el trasfondo", "Símbolos en el suelo o en las paredes. Estudiarlos puede revelar quién o qué está atado al lugar."),
  G("Tiovivo de juguete", "tiovivo", "situacional", "generico", "per", "Mimofonías (Canción de cuna)",
    "Caja de música de madera con forma de carrusel. Al girar la rueda de caballitos deja escapar una melodía llena de melancolía. Pieza clave del caso «Canción de cuna».")
];

const C = (tabla, name, icon, opuesta, efecto, desc) => ({ name, img: I(`car-${icon}`), system: { tabla, opuesta, efecto, descripcion: p(...[].concat(desc)) } });

export const CARACTERISTICAS = [
  C(1, "De avance rápido", "rapido", "De avance lento", "Parece teletransportarse; muy peligroso en la fase de caza.",
    "No todos los entes se mueven igual. Uno rápido parece teletransportarse. Su velocidad es determinante al buscar pruebas y cuando entra en fase de caza y persigue a los investigadores."),
  C(2, "Interactúa en solitario", "solitario", "Interactúa con el grupo", "Solo se manifiesta cuando su víctima está a solas.",
    "Las entidades más esquivas, y quizá las más peligrosas, solo interactúan cuando su víctima se encuentra a solas."),
  C(3, "No puede ver", "ciego", "", "Si se guarda silencio no puede localizar a los investigadores.",
    "No se vale de la vista. Mientras se permanezca en silencio no tendrá forma de localizar a los investigadores (ni de alejarse conscientemente de ellos)."),
  C(4, "Interactúa con el grupo", "grupo", "Interactúa en solitario", "Se manifiesta sin importar cuánta gente haya; le gusta el público.",
    "Algunas criaturas son «más sociables»: se manifiestan sin importar el número de personas que haya en su zona de influencia."),
  C(5, "Detecta a los sensitivos", "sensitivos", "", "El arquetipo Sensitivo se convierte en su objetivo prioritario.",
    "Quienes tienen «la segunda vista» desprenden un aura que atrae como un imán a algunas entidades. Un investigador sensitivo será su objetivo prioritario."),
  C(6, "Odia la tecnología", "tecnologia", "", "Estropea aparatos; ataca primero a quien maneja tecnología (la Geek).",
    "Siente verdadera aversión por la tecnología: los equipos se estropean o fallan. Marcará como objetivo prioritario a quien la maneje, sobre todo a la Geek."),
  C(7, "Es más agresivo en la oscuridad", "oscuridad", "Le gusta la luz", "Más activo y peligroso a oscuras.",
    "El ente clásico: una masa sombría al final de un pasillo en penumbra. Define su zona de influencia y sus horas de mayor actividad."),
  C(8, "No puede oír", "sordo", "", "Fuera de su vista se está más o menos a salvo.",
    "No se orienta por el sonido. Mientras se esté fuera de su vista se estará más o menos a salvo… salvo que entre justo en esa habitación."),
  C(9, "Le gusta la luz", "luz", "Es más agresivo en la oscuridad", "La luz lo atrae.",
    "Hay fantasmas a los que la luz atrae. Define su zona de influencia y sus horas de mayor actividad."),
  C(10, "De avance lento", "lento", "De avance rápido", "Lentitud desesperante; difícil de localizar en áreas grandes.",
    "Se mueve con una lentitud desesperante. En un área grande puede ser difícil localizar su zona de influencia."),
  C(11, "No puede «hablar»", "mudo", "", "No deja impresiones en dispositivos de audio (sin psicofonías).",
    "El habla (psicofonías, ondas de radio, pistas de audio) es una de las primeras evidencias que se buscan. Si el fantasma no genera impresiones en los dispositivos de audio, la cosa se complica."),
  C(12, "Es muy ruidoso", "ruidoso", "", "Poltergeist o duende: quiere que se le note.",
    "Entidades revoltosas como poltergeists o duendes: enredan todo lo que pueden y les encanta que nos enteremos.")
];

const P = (tabla, clave, name, tipo, gadgets, ejemplos, desc) => ({ name, img: I(`prueba-${clave}`), system: { clave, tipo, tabla, gadgets, ejemplos, manifestacion: "", obtenida: "", descripcion: p(...[].concat(desc)) } });

export const PRUEBAS = [
  P(1, "psicoquinesis", "Psicoquinesis", "concluyente", "Cámara de vídeo, sensor de movimiento, muñeco de investigación", "Objetos que se mueven o cambian de sitio; devolver un objeto lanzado",
    ["Influir físicamente en nuestro mundo desde el otro lado: mover objetos, cambiarlos de sitio o devolver lo que lanza un investigador.", "En los casos más coléricos puede agarrar y empujar a los investigadores (encerrarlos, arrojarlos por unas escaleras…)."]),
  P(2, "escritura", "Escritura automática", "concluyente", "Libro de escritura automática, cámara de vídeo", "Mensajes en el cuaderno; garabatos; símbolos",
    ["Psicografía: escritura en la que no interviene la mente consciente del «transmisor», que recibe un mensaje de un ente.", "En los casos extremos aparece escrito en un cuaderno dejado en una zona de mucha actividad, sin intervención de nadie."]),
  P(3, "tci", "Transcomunicación instrumental", "mixta", "Grabadora (circunstancial); spiritbox o escáner de radio (concluyente)", "Psicofonías / EVP",
    ["Sonidos sin causa física aparente, normalmente inaudibles en el momento, que solo quedan registrados en dispositivos electrónicos. La psicofonía es la reina de la fenomenología.",
      "Con grabadora cuenta como <b>circunstancial</b>; con spiritbox como <b>concluyente</b>."]),
  P(4, "marcas", "Marcas y huellas", "circunstancial", "Linterna UV, barras de luz química", "Huellas en puertas, ventanas, interruptores",
    "Marcas y huellas en puertas, ventanas u objetos que solo se ven con luz ultravioleta."),
  P(5, "electricas", "Anomalías eléctricas", "circunstancial", "Medidor EMF, MEL, cualquier aparato", "Luces que parpadean, saltan los plomos, gadgets que fallan",
    "El fantasma manipula la corriente: enciende y apaga luces, las hace parpadear, hace saltar los plomos o estropea gadgets de forma temporal o definitiva."),
  P(6, "orbes", "Bolas de luz / Orbes", "concluyente", "Cámara de vídeo, cámara fija IR", "Luminiscencias que flotan desafiando las leyes físicas",
    "Pequeñas anomalías registradas en fotos y vídeos: luces que flotan, cambian de trayectoria y velocidad o se mueven a contraviento."),
  P(7, "raps", "Raps, lamentos y mimofonías", "circunstancial", "Oído humano, sensor de sonido", "Golpes secos, susurros, un piano, cadenas, una campana",
    ["Raps: golpes secos sin explicación. Lamentos: sonidos que parecen transportar una voz. Mimofonías: sonidos que imitan algo concreto (un piano, cadenas, una campana).",
      "A diferencia de las psicofonías, se oyen sin necesidad de dispositivos."]),
  P(8, "dermografias", "Dermografías / marcas físicas", "concluyente", "Cámara de vídeo (para documentarlas)", "Marcas de manos, arañazos, mordeduras",
    "Tras estar en zonas de actividad intensa algunos sujetos presentan marcas de manos, arañazos o mordeduras. A veces notan el contacto al instante, otras no."),
  P(9, "temperatura", "Descenso pronunciado de temperaturas", "concluyente", "Termómetro digital, MEL, cámara termográfica", "Bajadas bruscas, incluso bajo cero",
    "No un par de grados: descensos bruscos y repentinos que pueden llegar muy por debajo de cero. Signo casi inequívoco de actividad paranormal."),
  P(10, "fantasmogenesis", "Fantasmogénesis (aparición)", "concluyente", "Cámara de vídeo, SLS, termográfica, matriz láser", "Aparición total o parcial, definida o brumosa",
    "Manifestación corpórea de un ente, de cuerpo entero o parcial, definida o brumosa. Captarla asegura muchas visitas… si se sobrevive al evento."),
  P(11, "posesion", "Posesión", "concluyente", "Cámara de vídeo", "Conducta extraña, idiomas desconocidos, rasgos que cambian",
    "Una entidad se apodera momentáneamente del cuerpo y la mente de un investigador: actúa de forma extraña, siente que el entorno ha cambiado, habla idiomas que no conoce o sus rasgos se alteran."),
  P(12, "combustion", "Combustión espontánea", "concluyente", "Cámara de vídeo, cámara termográfica", "Olor a quemado, fogonazo, cenizas",
    "Un cuerpo u objeto estalla en llamas sin fuente de ignición. Violento, muy localizado; empieza y acaba enseguida. A veces lo precede un intenso olor a quemado.")
];
