import { registraDatos } from "../i18n.mjs";
/**
 * Opciones del menú «Reglas opcionales y extras» (compartido con el generador de compendios).
 * origen: manual | adicional | ambientacion
 */
/** type: bool | number | select | text */
export const REGLAS = [
  {
    grupo: "Reglas del manual", icon: "fa-solid fa-book",
    hint: "Opciones contempladas por el propio manual de DETV.",
    opciones: [
      { key: "pdeInicio", type: "select", default: "productor", label: "Reparto inicial de los Puntos de Escalofrío",
        choices: { productor: "Todos para el productor (regla básica)", comun: "Reserva común: mitad para el grupo (regla opcional del manual)" } },
      { key: "tiradaGadgets", type: "bool", default: true, label: "Tirada al usar gadgets", hint: "El investigador tira 1d6 al usar un dispositivo; el resultado orienta al productor." },
      { key: "botonMitigar", type: "bool", default: true, label: "Ofrecer «mitigar con PdE» al perder EM" },
      { key: "metasIntermedias", type: "bool", default: true, label: "Metas intermedias del canal (regla opcional)" },
      { key: "sumarModificador", type: "bool", default: false, label: "Sumar el atributo al dado en tiradas básicas", hint: "El manual usa el atributo para modular el resultado; con esto se suma (1 y 6 naturales siguen siendo pifia y crítico)." }
    ]
  },
  {
    grupo: "Reglas adicionales", icon: "fa-solid fa-flask",
    hint: "Añadidos de esta adaptación que cambian cómo se juega.",
    opciones: [
      { key: "modoPhasmo", type: "bool", default: false, label: "Modo Phasmophobia",
        hint: "Pruebas EMF 5 y D.O.T.S., tres pruebas por ente, deducción de entes en el diario, hipótesis con bonificación y umbral de caza. Sin activar, todos los entes usan las pruebas del manual." },
      { key: "subsIdentificacion", type: "number", default: 100, label: "Suscriptores por identificar el ente (modo Phasmophobia)" },
      { key: "equipoExtra", type: "bool", default: true, label: "Consumibles con usos", hint: "Sal, crucifijo, incienso, cámara de fotos, velas… gastan usos al utilizarse." },
      { key: "recuperarEM", type: "bool", default: false, label: "Recuperar EM durante el caso", hint: "Permite que objetos como las pastillas de cordura devuelvan EM. El manual solo permite recuperarla entre casos." },
      { key: "controlLecturas", type: "bool", default: true, label: "El productor decide las lecturas de los dispositivos",
        hint: "Cuando un jugador usa un gadget, la medición queda pendiente hasta que el productor la activa (EMF, termómetro, LEDs, voces, cámaras…). Sin activar, el EMF marca el resultado del dado." }
    ]
  },
  {
    grupo: "Herramientas y ambientación", icon: "fa-solid fa-ghost",
    hint: "Ayudas para la mesa que no alteran las reglas.",
    opciones: [
      { key: "efectosAmbientales", type: "bool", default: true, label: "Efectos ambientales para toda la mesa", hint: "Parpadeo, interferencia, escalofrío, golpe, pitido EMF." },
      { key: "cazaInteractiva", type: "bool", default: true, label: "Alerta de caza interactiva", hint: "Cuenta atrás y opciones de reacción en la pantalla de los jugadores." },
      { key: "efectoCazaAuto", type: "bool", default: false, label: "Lanzar la alerta al pasar un ente a fase de caza", hint: "Revela algo a los jugadores: el manual pide que solo lo intuyan." },
      { key: "duracionCaza", type: "number", default: 30, label: "Duración de la alerta de caza (segundos)" },
      { key: "relojREC", type: "bool", default: true, label: "Reloj REC de la grabación" },
      { key: "directoChat", type: "bool", default: true, label: "Chat del directo", hint: "Panel de chat para los episodios en streaming: público simulado, el chat real de tu canal de Twitch o ambos." },
      { key: "directoFuente", type: "select", default: "simulado", label: "Origen de los mensajes del directo",
        choices: { simulado: "Público simulado", twitch: "Chat real de Twitch", mixto: "Twitch + público simulado" } },
      { key: "twitchCanal", type: "text", default: "", label: "Canal de Twitch", hint: "Nombre del canal (o su URL). Solo lectura y sin contraseña: el productor se conecta y reenvía los mensajes a la mesa." },
      { key: "twitchComandos", type: "bool", default: true, label: "Comandos del público de Twitch",
        hint: "!luces, !golpe, !frio, !radio, !emf y !caza se agrupan cada 20 s y te llegan como propuesta: tú decides si lanzar el efecto." },
      { key: "directoRitmo", type: "select", default: "normal", label: "Ritmo del público simulado",
        choices: { tranquilo: "Tranquilo", normal: "Normal", frenetico: "Frenético" } },
      { key: "eventosParanormales", type: "bool", default: true, label: "Eventos paranormales aleatorios (1d12)" },
      { key: "herramientasProductor", type: "bool", default: true, label: "Herramientas del productor", hint: "Sala de control, pérdida colectiva de EM y susurros privados." },
      { key: "recordatorioMin", type: "number", default: 0, label: "Recordatorio de actividad cada N minutos de grabación (0 = nunca)",
        hint: "Te recuerda que el ente se vuelve más activo con el tiempo, con botones para subir su actividad o drenar EM." }
    ]
  }
];

registraDatos({ REGLAS });
