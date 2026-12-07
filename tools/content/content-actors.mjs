// Actores: investigadores pregenerados, bestiario, PNJ y canales.
const ART = n => `systems/dark-explorers/assets/art/${n}.webp`;
const I = n => `systems/dark-explorers/icons/items/${n}.svg`;
const p = (...a) => a.map(t => `<p>${t}</p>`).join("");
const ORIGINAL = "<p><i>Expediente original creado para esta adaptación a Foundry (no aparece en el manual de DETV). Úsalo, cámbialo o ignóralo.</i></p>";

export const INVESTIGADORES = [
  { name: "Pilar Vidal", arq: "geek", img: ART("geek"), at: { cue: 0, per: 1, con: 2 }, gadgets: ["Medidor electromagnético (EMF)", "Cámara de vídeo", "Dispositivo de respuesta binaria (DRB)"],
    ocupacion: "Técnica de sonido freelance", edad: "27", motivacion: "Demostrar que su equipo puede registrar lo que nadie más consigue.",
    bio: "Monta y desmonta los gadgets del canal en el maletero de la furgoneta. Nunca sale sin power banks… y siempre se le olvida cargarlos." },
  { name: "Ángel Robles", arq: "escritor", img: ART("escritor"), at: { cue: 1, per: 0, con: 2 }, gadgets: ["Libro de escritura automática", "Grabadora de sonido", "Linterna"],
    ocupacion: "Novelista sin publicar", edad: "41", motivacion: "Material de primera mano para su novela de ocultismo.",
    bio: "Lleva tres libretas llenas de notas de casos y ninguna novela terminada. Su poca afición por el gimnasio ya le ha costado algún tirón." },
  { name: "Eva Ochoa", arq: "reportera", img: ART("reportera"), at: { cue: 2, per: 0, con: 1 }, gadgets: ["Cámara de vídeo", "Walkie-Talkies", "Linterna"],
    ocupacion: "Reportera de investigación", edad: "34", motivacion: "Con trece años vio algo que no pudo explicar. Esta vez quiere documentarlo.",
    bio: "Fundadora del canal. Presenta los episodios y siempre va la primera. «Bienvenidos a Buscadores en el Velo, deseadnos suerte.»" },
  { name: "Pedro Lasarte", arq: "sensitivo", img: ART("sensitivo"), at: { cue: 0, per: 2, con: 1 }, gadgets: ["Libro de escritura automática", "Dispositivo de respuesta binaria (DRB)", "Linterna"],
    ocupacion: "Camarero de noche", edad: "23", motivacion: "Entender qué es lo que lleva sintiendo desde niño.",
    bio: "Nota los cambios en las habitaciones antes que cualquier aparato. A veces desearía no hacerlo." },
  { name: "Noelia Campos", arq: "esceptica", img: ART("esceptica"), at: { cue: 1, per: 2, con: 0 }, gadgets: ["Medidor electromagnético (EMF)", "Linterna UV", "Grabadora de sonido"],
    ocupacion: "Química de laboratorio", edad: "30", motivacion: "Destapar fraudes y explicar lo inexplicable.",
    bio: "Sigue yendo a rehabilitación por la rodilla que se lesionó huyendo de una cripta. Sostiene que fue una corriente de aire." },
  { name: "Álvaro Ferrer", arq: "conspiranoico", img: ART("conspiranoico"), at: { cue: 2, per: 1, con: 0 }, gadgets: ["Walkie-Talkies", "Linterna UV", "Cámara de vídeo"],
    ocupacion: "Prepper a tiempo parcial", edad: "38", motivacion: "Encontrar la prueba que conecte todos los puntos.",
    bio: "Tiene una teoría para cada fenómeno y un búnker para cada teoría. Sabe rastrear animales y no deja que nadie lo olvide." }
];

const g = (car, pr, extra) => ({ car, pr, ...extra });

export const BESTIARIO = [
  {
    name: "Mister Karussell", img: I("ghost-karussell"), alias: "Gilberto Estrada Schmidt",
    emplazamiento: "Casa baja adosada en Algodonales (Cádiz)", zona: "El dormitorio de Saúl", actividad: 2,
    car: ["Es más agresivo en la oscuridad", "Odia la tecnología", "Interactúa en solitario"],
    efectos: {
      "Es más agresivo en la oscuridad": "Tratará de raptar al miembro más joven del grupo: puede desaparecer segundos, minutos u horas.",
      "Odia la tecnología": "Chamusca los aparatos electrónicos, sobre todo si se usan contra él, o los golpea con el bastón.",
      "Interactúa en solitario": "Si hay más de dos personas en la habitación no se manifiesta."
    },
    pr: {
      "Raps, lamentos y mimofonías": "Mimofonías: suena la música del tiovivo de juguete (y de otros juguetes). Lamentos: una respiración cercana.",
      "Psicoquinesis": "Un broche o mariposa azul que parece aparecer de la nada.",
      "Combustión espontánea": "Olor a quemado o a llama recién extinguida.",
      "Fantasmogénesis (aparición)": "Aparece Mr. Karussell: capa negra con mariposas celestes y azules, bastón con algo plateado, un encendedor y dientes negros."
    },
    trasfondo: p("El recuerdo o reflejo de <b>Gilberto Estrada Schmidt</b>, feriante del siglo XIX de madre alemana y padre castellano-manchego. Un descuido suyo hizo que su carrusel ardiera con su hijo Joseph dentro.",
      "Su fantasma, capturado en el tiovivo de juguete, lleva más de un siglo buscando niños que sean la viva imagen de Joseph. Cree que Saúl lo es y defenderá a toda costa que se quede con él, dando vueltas en su tiovivo en una dimensión propia."),
    debilidades: p("Se le vence si alguien conoce la letra o el título de la nana que suena en el tiovivo y la canta con el mismo sentimiento con que se le cantaría a un hijo: es lo que él le cantaba a Joseph cada noche."),
    notas: p("Caso «Canción de cuna», de Ángel Delgado (ver el compendio de casos). Fases sugeridas:",
      "<b>Aturdimiento:</b> silencios, una nota aguda de un piano de juguete.",
      "<b>Alerta:</b> olor a quemado, la nana del tiovivo, la sombra de una capa en la pared.",
      "<b>Caza:</b> todos los juguetes suenan; la habitación se transforma en el tiovivo de Mr. Karussell con los investigadores a lomos de caballos, junto a niños perdidos y Saúl.")
  },
  {
    name: "La Santa Compaña", img: I("ghost-compana"), alias: "A Estadea",
    emplazamiento: "Corredoiras y cruceiros de una aldea gallega", zona: "El cruce de caminos junto al cruceiro", actividad: 1,
    car: ["De avance lento", "Interactúa con el grupo", "Es más agresivo en la oscuridad"],
    efectos: { "De avance lento": "La procesión avanza al paso, pero nunca se detiene." },
    pr: {
      "Raps, lamentos y mimofonías": "Cánticos fúnebres lejanos y el tañido de una campanilla.",
      "Descenso pronunciado de temperaturas": "La niebla trae un frío que cala hasta los huesos.",
      "Bolas de luz / Orbes": "Luces de vela que flotan en fila entre los árboles.",
      "Fantasmogénesis (aparición)": "Una hilera de figuras encapuchadas encabezada por un vivo que porta una cruz."
    },
    trasfondo: p("Procesión de almas en pena que recorre de noche los caminos anunciando la muerte. La encabeza un vivo condenado a portar la cruz y el caldero de agua bendita hasta que logre pasárselo a otro.") + ORIGINAL,
    debilidades: p("Trazar un círculo en el suelo y quedarse dentro, tumbarse boca abajo o no aceptar jamás la vela que te ofrecen. Si un investigador la acepta… se convierte en el nuevo portador.")
  },
  {
    name: "El Duende del Patio de Luces", img: I("ghost-duende"), alias: "La voz de la cocina",
    emplazamiento: "Bloque de viviendas de los años 30 en el casco viejo", zona: "Las cocinas que dan al patio de luces", actividad: 3,
    car: ["Es muy ruidoso", "Odia la tecnología", "Interactúa con el grupo"],
    efectos: { "Es muy ruidoso": "Responde a las preguntas con carcajadas y portazos." },
    pr: {
      "Transcomunicación instrumental": "Una voz ronca que sale por el respiradero del fogón e insulta a los presentes por su nombre.",
      "Psicoquinesis": "Cacerolas que caen, grifos que se abren solos.",
      "Anomalías eléctricas": "Los plomos saltan cada vez que alguien enciende un aparato.",
      "Raps, lamentos y mimofonías": "Golpes rítmicos en las tuberías de todo el edificio."
    },
    trasfondo: p("Hace casi un siglo una voz sin cuerpo puso en vilo a un vecindario entero y a la prensa del país. Nunca se aclaró del todo. Ahora, con el edificio a punto de ser rehabilitado, la voz ha vuelto… y está enfadada.") + ORIGINAL,
    debilidades: p("Se calla cuando alguien consigue hacerle reír o cuando nadie le presta atención. Detesta que lo graben: ¿o lo adora?")
  },
  {
    name: "La Niña del Pabellón C", img: I("ghost-nina"), alias: "Rosarito",
    emplazamiento: "Sanatorio antituberculoso abandonado en la sierra", zona: "Pabellón C, sala de juegos infantil", actividad: 2,
    car: ["Le gusta la luz", "Interactúa en solitario", "Detecta a los sensitivos"],
    efectos: { "Le gusta la luz": "Se acerca a las linternas encendidas como una polilla." },
    pr: {
      "Marcas y huellas": "Huellas de manos pequeñas en los cristales, visibles con luz UV.",
      "Escritura automática": "Dibujos infantiles: siempre la misma casa con una ventana tapiada.",
      "Bolas de luz / Orbes": "Un orbe que salta como si jugase a la rayuela."
    },
    trasfondo: p("Ingresó en el sanatorio con nueve años y nunca salió. Busca a alguien que juegue con ella antes de que apaguen las luces. No es malvada… pero no entiende que los vivos tienen que irse.") + ORIGINAL,
    debilidades: p("Devolverle la muñeca que perdió (escondida en el sótano del pabellón) y despedirse de ella con la luz encendida.")
  },
  {
    name: "El Fraile Descabezado", img: I("ghost-fraile"), alias: "Fray Anselmo",
    emplazamiento: "Monasterio desamortizado en ruinas", zona: "El claustro y la cripta", actividad: 2,
    car: ["No puede ver", "De avance lento", "Es más agresivo en la oscuridad"],
    efectos: { "No puede ver": "Se guía por el sonido: el silencio absoluto es la única protección." },
    pr: {
      "Raps, lamentos y mimofonías": "Pasos de sandalias y el arrastrar de un rosario de cuentas gruesas.",
      "Descenso pronunciado de temperaturas": "La cripta baja de cero en segundos.",
      "Fantasmogénesis (aparición)": "Un hábito que camina sin cabeza, buscándola a tientas.",
      "Posesión": "Quien lo provoque puede ponerse a recitar en latín."
    },
    trasfondo: p("Durante la desamortización un fraile se negó a abandonar el monasterio y defendió el relicario hasta el final. Su cabeza nunca apareció.") + ORIGINAL,
    debilidades: p("Encontrar su cabeza (en un nicho tapiado de la cripta) y enterrarla en tierra consagrada.")
  },
  {
    name: "La Lavandera del Río", img: I("ghost-lavandera"), alias: "La Lavandeira",
    emplazamiento: "Fuente y lavadero junto al río, a la salida del pueblo", zona: "El lavadero de piedra", actividad: 1,
    car: ["Interactúa en solitario", "No puede «hablar»", "De avance rápido"],
    efectos: { "No puede «hablar»": "Ninguna grabadora ni spiritbox recoge nada: solo agua corriendo." },
    pr: {
      "Marcas y huellas": "Huellas de pies descalzos y mojados que llevan hasta el agua.",
      "Descenso pronunciado de temperaturas": "Escarcha sobre las piedras en pleno verano.",
      "Dermografías / marcas físicas": "Marcas de dedos fríos alrededor de las muñecas.",
      "Fantasmogénesis (aparición)": "Una mujer de espaldas que lava sábanas blancas… o mortajas."
    },
    trasfondo: p("Lava de noche las mortajas de quienes van a morir y pide ayuda a quien pasa a solas para escurrirlas. Si la ayudas girando la sábana en el mismo sentido que ella, te quedas sin fuerzas… para siempre.") + ORIGINAL,
    debilidades: p("Retorcer la sábana en sentido contrario. Nunca darle la espalda al agua.")
  },
  {
    name: "El Inquilino de la 4B", img: I("ghost-inquilino"), alias: "El Señor del Cigarrillo",
    emplazamiento: "Hotel de carretera de los años 70", zona: "Habitación 4B", actividad: 3,
    car: ["No puede oír", "Odia la tecnología", "De avance rápido"],
    efectos: { "No puede oír": "Mientras no te vea, puedes gritar lo que quieras." },
    pr: {
      "Anomalías eléctricas": "El televisor de tubo se enciende solo con carta de ajuste.",
      "Psicoquinesis": "La puerta se cierra con llave desde dentro.",
      "Combustión espontánea": "Un cenicero que arde sin nada dentro y un intenso olor a tabaco negro.",
      "Transcomunicación instrumental": "Una voz pide «otra noche más, por favor»."
    },
    trasfondo: p("Un huésped que nunca hizo el check-out. Murió en la habitación durante un incendio que los dueños taparon. No sabe que está muerto y le molestan los ruidos de los aparatos modernos.") + ORIGINAL,
    debilidades: p("Mostrarle la hoja de registro con su salida firmada. Darle una «factura» y acompañarlo hasta la puerta.")
  },
  {
    name: "La Novia del Pantano", img: I("ghost-novia"), alias: "Clara",
    emplazamiento: "Pueblo sumergido que asoma en tiempo de sequía", zona: "El campanario de la iglesia anegada", actividad: 2,
    car: ["De avance lento", "Le gusta la luz", "No puede ver"],
    efectos: { "Le gusta la luz": "Las linternas reflejadas en el agua la atraen." },
    pr: {
      "Raps, lamentos y mimofonías": "Campanas que tañen bajo el agua.",
      "Transcomunicación instrumental": "Voces de una boda: risas, un «sí, quiero».",
      "Bolas de luz / Orbes": "Luces que emergen del fondo del embalse.",
      "Posesión": "Quien entra en el agua puede salir con su vestido… y su pena."
    },
    trasfondo: p("El pueblo fue anegado la semana de su boda. Ella se negó a marcharse. Cuando el agua baja, la iglesia vuelve a asomar y ella vuelve a esperar al novio.") + ORIGINAL,
    debilidades: p("Tocar las campanas de la iglesia a mediodía, como si la boda se celebrara por fin.")
  },
  {
    name: "El Espectro del Cortijo", img: I("ghost-fraude"), alias: "(FRAUDE) Don Fermín, el propietario",
    emplazamiento: "Cortijo en venta en la campiña", zona: "El granero", actividad: 1, fraude: true,
    car: ["Es muy ruidoso", "Interactúa con el grupo", "Es más agresivo en la oscuridad"],
    pr: {
      "Raps, lamentos y mimofonías": "Golpes de un martillo neumático escondido en el altillo.",
      "Marcas y huellas": "Huellas pintadas con pintura fluorescente comprada en internet.",
      "Anomalías eléctricas": "Un mando a distancia en el bolsillo del sobrino."
    },
    trasfondo: p("El propietario quiere vender el cortijo a una cadena de televisión como «la casa más encantada de Andalucía». Su sobrino le ayuda con los efectos.", "<b>Cómo destaparlo:</b> tiradas de PER con desventaja revelan cables, el olor a pintura fresca o el móvil del sobrino vibrando justo antes de cada «fenómeno».") + ORIGINAL,
    debilidades: p("Cualquier investigador que compruebe el altillo, siga los cables o encare al sobrino. Destaparlo da subs: márcalo como «destapado» antes de publicar.")
  }
];

export const PNJS = [
  { name: "Roberto", rol: "Padre de Saúl", actitud: "Colaborador, nervioso, controla la conversación", sabe: "Todo… quizá demasiado",
    desc: "Escribió el email desesperado al canal. Contesta a todas las preguntas sobre la aparición y la noche de la desaparición. Compró el tiovivo de juguete en un anticuario.",
    notas: "Si se usa el Giro Chungo™, es quien está detrás del montaje y tiene el disfraz de Mr. Karussell en el armario.", at: { cue: 1, per: 0, con: 1 } },
  { name: "Sara", rol: "Madre de Saúl", actitud: "En estado de shock, ensimismada", sabe: "Fragmentos inconexos; dice que su hijo está en las paredes",
    desc: "Sentada en un butacón, difícil de sacarle algo en claro (tiradas de PER o CON y mucho tacto).", notas: "Giro Chungo™: nunca tuvieron un hijo; Saúl nació de su necesidad.", at: { cue: -1, per: 1, con: 0 } },
  { name: "La anciana de la calle", rol: "Vecina a dos casas", actitud: "Habladora", sabe: "Oye de madrugada una música como de campanillas que viene de la casa",
    desc: "Vive en la misma calle y no se pierde una.", notas: "", at: { cue: -1, per: 1, con: 1 } },
  { name: "La adolescente", rol: "Vecina", actitud: "Morbosa, le encanta contarlo", sabe: "La madre ha enloquecido: rasca las paredes con las uñas para sacar a su hijo",
    desc: "Lo graba todo con el móvil. Quizá sea suscriptora del canal.", notas: "", at: { cue: 0, per: 1, con: 0 } },
  { name: "El sereno", rol: "Sereno del pueblo (sí, aún existen)", actitud: "Serio, desconfiado", sabe: "La semana de la desaparición oyó gritos, una pelea y a un niño llamando a su madre",
    desc: "Recorre las calles cada noche con su linterna y su manojo de llaves.", notas: "", at: { cue: 1, per: 1, con: 0 } }
];

export const CANALES = [
  { name: "Dark Explorers TV", lema: "Historias paranormales cada quince días en la red", motivacion: "Hacer crecer el canal hasta ser uno de los más conocidos de la escena." },
  { name: "Buscadores en el Velo", lema: "Deseadnos suerte", motivacion: "Eva vio una aparición con trece años. Ahora el grupo quiere encontrarse con lo paranormal y documentarlo." }
];
