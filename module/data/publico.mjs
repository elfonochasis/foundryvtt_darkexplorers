import { registraDatos } from "../i18n.mjs";
/**
 * Público simulado del directo: nombres, plantillas y reacciones.
 * Las plantillas admiten {inv} (un investigador), {canal}, {ciudad}, {num}, {hora}, {emoji}, {risa}, {grito}.
 */

export const NICK_A = [
  "Ghost", "Sombra", "Luna", "Txus", "Mari", "Pakito", "Nerea", "Dani", "Cris", "Lore", "Iker", "Alba", "Paranormal", "Cazador",
  "Ouija", "Espectro", "Brujita", "Miedica", "Nocturno", "Gallego", "Maño", "Andaluza", "Vasco", "Canario", "Ectoplasma", "Psicofonia",
  "Bruja", "Lechuza", "Murcielago", "Vampira", "Calabaza", "Cuervo", "Niebla", "Velita", "Cementerio", "Medianoche", "Insomne",
  "Tarotista", "Linterna", "Abuela", "Primo", "Tito", "Rocio", "Pablo", "Laura", "Sergio", "Irene", "Javi", "Noa", "Hugo", "Vega",
  "Carmen", "Toni", "Ruth", "Kike", "Ainhoa", "Gorka", "Lucia", "Manolo", "Sandra", "Raul", "Eli", "Nacho", "Paula", "Marcos",
  "Fantasmita", "SinMiedo", "ConMiedo", "Escalofrio", "Susurro", "Crujido", "Sotano", "Desvan", "Pasillo", "Tiovivo", "Muñeca",
  "Exorcista", "Medium", "Esceptico", "Creyente", "Sabueso", "Detective", "Ufologo", "Conspira", "Gamer", "Streamer", "Lurker"
];
export const NICK_B = [
  "_666", "TV", "_88", "Hunter", "Fan", "_xD", "_oficial", "_ES", "2004", "_99", "Lover", "_Tarot", "_Misterio", "Explorer",
  "_Noche", "", "", "", "_13", "_1987", "Gamer", "_mx", "_ar", "_cl", "_co", "_uy", "Sin_Sueño", "_de_Cuenca", "_de_Lugo",
  "Paranormal", "_real", "_tv", "Twitch", "_777", "0", "1", "_lol", "_uwu", "Rex", "_Luz", "_Oscura", "XL", "Pro", "Noob", "_bcn",
  "_mad", "_sev", "_val", "_bilbo", "_zgz"
];

export const CIUDADES = [
  "Cuenca", "Lugo", "Zaragoza", "Bilbao", "Sevilla", "Cádiz", "Albacete", "Soria", "Teruel", "Valladolid", "Murcia", "Oviedo",
  "Gijón", "Tenerife", "Las Palmas", "Palma", "Girona", "Lleida", "Badajoz", "Cáceres", "Jaén", "Almería", "Burgos", "León",
  "Pamplona", "Logroño", "Santander", "Vigo", "A Coruña", "Toledo", "Ciudad Real", "Huesca", "Ávila", "Segovia", "Zamora",
  "Buenos Aires", "Ciudad de México", "Bogotá", "Santiago de Chile", "Montevideo", "Lima", "Caracas", "Quito", "Miami", "París", "Berlín"
];

export const EMOJIS = ["😱", "👻", "💀", "😨", "🙈", "🕯️", "🔦", "😂", "🤣", "😬", "😳", "🫣", "🥶", "👀", "🔥", "💯", "🙏", "😰", "🤡", "👏", "⚰️", "🧂", "📻", "🎥"];
export const RISAS = ["jajaja", "JAJAJAJA", "jsjsjs", "xD", "XDDD", "jajajajaja", "lol", "jajaj", "JAJSJAJ", "jeje"];
export const GRITOS = ["AAAAAA", "AAAAAAAH", "NOOOO", "QUÉ", "OSTRAS", "MADRE MÍA", "HOSTIA", "DIOS", "OMG", "SOCORRO"];

export const PLANTILLAS = {
  saludo: [
    "Hola desde {ciudad} 👋", "Buenas noches a todos {emoji}", "Llego tarde, ¿qué me he perdido?", "Primera vez en el canal, qué ambientazo",
    "Saludos desde {ciudad}, aquí son las {hora}", "Holaaa {canal} {emoji}", "Vengo del clip de TikTok", "Me lo ha pasado mi prima, hola",
    "Presente desde {ciudad}", "Buenas, ¿ya habéis entrado?", "Hola {inv}!!", "Hola chat", "Ya estoy en la cama con las luces encendidas",
    "Recién llegado del curro, a ver qué tal", "Llevo toda la semana esperando este directo", "Holi desde {ciudad} 🕯️"
  ],
  pregunta: [
    "¿Qué sitio es este?", "¿Cuánto lleva abandonado?", "¿Habéis pedido permiso para entrar?", "¿Por qué no encendéis la luz del techo?",
    "¿Qué marca el EMF?", "¿Alguien sabe qué pasó aquí?", "{inv}, ¿estás bien? Te veo pálido", "¿Cuánta batería os queda?",
    "¿Eso es sal en el suelo?", "¿Vais a usar la ouija?", "¿Y si preguntáis su nombre?", "¿Por qué siempre os separáis?",
    "¿Ese ruido era de la calle?", "¿Hay alguien más en la casa?", "¿Grabáis también con la térmica?", "¿Cuántos sois hoy?",
    "{inv}, ¿qué llevas en la mano?", "¿A qué hora termina el directo?", "¿Es el mismo sitio del vídeo de la semana pasada?"
  ],
  consejo: [
    "No os separéis por favor", "Preguntadle si quiere jugar", "Apagad la linterna a ver qué pasa", "Poned la grabadora en el pasillo",
    "Id al sótano, ahí es donde siempre pasa todo", "{inv} no vayas sola", "{inv} no vayas solo", "Dejad la cámara fija en la habitación",
    "Usad la UV en la puerta", "Mirad detrás de vosotros", "Que alguien vigile la escalera", "Decid su nombre tres veces (no lo hagáis)",
    "Probad con el spiritbox", "Callad todos un momento", "Volved a la habitación del principio", "Encended una vela",
    "Si se cierra la puerta salid corriendo", "Llevad sal, por si acaso", "No le deis la espalda al espejo", "Tocad la pared fría"
  ],
  esceptico: [
    "Esto es más falso que un billete de 7 €", "Seguro que es el viento", "Eso son ratas, fijo", "Todo guionizado",
    "El cámara lo ha movido con el pie", "Pareidolia de manual", "Las casas viejas crujen, no hay más", "Venga ya {risa}",
    "Mucha linterna y poco fantasma", "Yo ahí dormía tan tranquilo", "Eso es humedad, mi abuelo era fontanero",
    "Esto lo he visto en 20 canales ya", "Spoiler: no hay nada", "Se nota que {inv} está actuando"
  ],
  miedo: [
    "Yo no entraría ahí ni de broma", "Me estoy cagando de miedo", "Lo estoy viendo con la manta hasta los ojos", "Qué mal rollo {emoji}",
    "Esto lo veo con todas las luces encendidas", "Mañana no duermo", "Tengo la piel de gallina", "Mi perro se ha puesto a ladrar",
    "Mi gato está mirando a la esquina 😨", "No puedo con esa habitación", "Esa puerta me da muy mala espina", "Siento que me observan a mí también",
    "Tengo el corazón a mil", "Me he tapado los ojos y aun así me da miedo", "Por qué hago esto a estas horas"
  ],
  humor: [
    "{inv} corre más que el fantasma {risa}", "El fantasma pidiendo que bajéis el volumen", "Ese fantasma tiene más vida social que yo",
    "Pedidle que pague la luz", "Le falta un café al ente", "Si el fantasma sabe hacer la declaración de la renta, que me ayude",
    "El EMF pitando como mi madre cuando llego tarde", "Fantasma: existe. {inv}: ¿hola? {risa}", "Más miedo da mi factura de la luz",
    "¿El fantasma acepta Bizum?", "Saludos al fantasma de parte de mi suegra", "Lo único paranormal aquí es el pelo de {inv} {risa}"
  ],
  meta: [
    "Activad la campanita!!", "¡¡Dadle like para que salga el fantasma!!", "Compartid el directo", "Clip it, clip it",
    "Esto va al Top 10 del canal", "Ojalá lleguéis a afiliados pronto", "Este canal merece más subs", "El mejor directo del mes",
    "Me suscribo ya mismo", "Recomendado por el algoritmo y no me arrepiento", "Que alguien recorte eso", "Subidlo entero a YouVideo luego",
    "La calidad de imagen ha mejorado un montón", "Se escucha un poco bajo", "Se os oye entrecortado", "Bitrate llorando"
  ],
  tecnico: [
    "La cámara se ve borrosa", "Poned la visión nocturna", "Se ha congelado la imagen", "Bajad la ganancia del micro",
    "La térmica no se ve en directo", "Se os va el audio a ratos", "¿Qué cámara usáis?", "El walkie hace interferencias en el stream",
    "Cambiad de plano, no se ve nada", "Enfoca a la izquierda", "Ahora sí se ve bien", "La imagen tiembla mucho"
  ],
  lore: [
    "Mi abuela decía que ahí pasaron cosas", "Dicen que en esa casa murió alguien en los años 70", "Mi tío trabajó ahí y nunca volvió a hablar de ello",
    "Leí en un foro que se oyen campanas por la noche", "Hay una leyenda de una niña que sale a las tres", "En mi pueblo hay una casa igual",
    "La Santa Compaña también pasaba por un sitio así", "Eso me recuerda al caso de la casa de las caras", "En los 80 cerraron ese sitio por algo",
    "Un amigo entró ahí de joven y salió llorando", "Mi bisabuela veía cosas, de verdad", "Las ouijas abren puertas, cuidado"
  ]
};

/** Reacciones a eventos de la partida. */
export const REACCIONES = {
  parpadeo: ["¡¡LAS LUCES!!", "¿¿Habéis visto el parpadeo??", "Eso no es el cableado, chavales", "Uuuuh {emoji}", "Corred 😱", "Me he caído de la silla",
    "{grito}", "Se han apagado solas", "Ha sido justo cuando ha preguntado {inv}", "Eso ha sido una respuesta", "Las luces 👀👀", "Ni de broma ha sido casualidad"],
  interferencia: ["¿Se ha ido la imagen?", "¿Qué ha sido esa estática?", "¡¡Ha dicho algo en la radio!!", "Rebobinad eso", "Lo he oído, ha dicho «fuera»",
    "Ha dicho un nombre", "Eso era una voz de niño", "{grito} la radio", "Subid el volumen", "Psicofonía en directo, brutal", "Me he quitado los cascos"],
  escalofrio: ["¡¡Se ve el vaho!!", "Qué frío debe de hacer ahí", "Mirad la cara de {inv}", "Eso es el ente, seguro", "Brrr 🥶", "Bajo cero en una habitación cerrada…",
    "Está justo al lado", "{inv} está temblando", "El termómetro no miente"],
  golpe: ["¿Qué ha sido ese golpe?", "¡¡ARRIBA!!", "Hay alguien más en la casa", "Os juro que he saltado", "Clip it, clip it", "{grito}", "Ha sonado en la pared",
    "Ha contestado con un golpe", "Otro golpe y me voy", "Eso ha sido un SÍ", "Me ha sonado en los cascos y casi me muero"],
  emf: ["¡¡CINCO!! ¡¡EL EMF A CINCO!!", "Está justo ahí", "Le está pitando todo", "Eso es prueba sí o sí", "El EMF se ha vuelto loco", "Ahí, ahí, AHÍ",
    "Nivel máximo 👀", "No os mováis de esa habitación", "Preguntadle algo ahora"],
  caza: ["SALID DE AHÍ", "CORRED CORRED CORRED", "ESCONDEOS", "😱😱😱", "No respiréis", "¡¡Apagad la linterna!!", "Se acabó el canal", "Llamad a alguien",
    "NO MIRÉIS ATRÁS", "{inv} ESCÓNDETE", "AL ARMARIO", "No hagáis ruido", "Está cazando, está cazando", "Me tiemblan las manos", "Que alguien llame a la policía",
    "{grito}", "Por favor que salgan vivos", "No grabéis, CORRED"],
  pifia: ["{risa} qué torpe", "Se ha caído {risa}", "F", "Eso va al vídeo de fails", "{inv} 💀", "Pobre {inv}", "Lo de {inv} es arte {risa}", "Ese golpe ha dolido hasta aquí"],
  critico: ["¡¡Qué crack!!", "BRUTAL", "Eso es contenido", "Toma ya", "GOAT", "{inv} MVP", "Qué nivelazo", "Lo ha clavado", "Esto es lo que vine a ver"],
  exito: ["Bien visto", "¡Eso es!", "Muy bien {inv}", "👏👏", "Buena esa", "Así se hace", "Bien jugado"],
  fallo: ["Uff casi", "Otra vez", "Nada…", "Vaya", "La próxima sale", "Paciencia", "Mala suerte {inv}"],
  lectura: ["¿Qué ha marcado?", "Lo he visto en la pantalla", "Hacedle zoom", "Eso no es normal", "Repetid la medición", "Es una prueba, ¿no?"]
};

/** Eventos especiales del directo (suscripciones, donaciones, incursiones). */
export const ESPECIALES = {
  sub: ["{nick} se ha suscrito", "{nick} se ha suscrito durante {num} meses", "{nick} regala una suscripción a {nick2}", "{nick} se ha hecho miembro del canal"],
  donacion: [
    "{nick} ha donado {euros}: «Entrad al sótano»", "{nick} ha donado {euros}: «Saludos a {inv}»", "{nick} ha donado {euros}: «Preguntadle su nombre»",
    "{nick} ha donado {euros}: «Para pilas nuevas»", "{nick} ha donado {euros}: «Apagad todas las luces»", "{nick} ha donado {euros}: «Que {inv} vaya sola»",
    "{nick} ha donado {euros}: «Para el café de después»", "{nick} ha donado {euros}: «Sois los mejores»"
  ],
  incursion: ["¡{nick} llega de incursión con {num} espectadores!"]
};

registraDatos({ NICK_A, NICK_B, CIUDADES, GRITOS, PLANTILLAS, REACCIONES, ESPECIALES });
