// Diario «Guía del productor y configuración».
import { REGLAS } from "../../module/data/reglas-datos.mjs";

const tabla = (head, rows) => `<table><thead><tr>${head.map(h => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
const aviso = t => `<blockquote><p>${t}</p></blockquote>`;

const valorDefecto = o => o.type === "bool" ? (o.default ? "Activada" : "Desactivada")
  : o.type === "select" ? (o.choices?.[o.default] ?? o.default) : o.type === "text" ? "—" : String(o.default);

const tablaOpciones = REGLAS.map(g => `<h2>${g.grupo}</h2><p>${g.hint}</p>${tabla(["Opción", "Qué hace", "Por defecto"],
  g.opciones.map(o => [`<b>${o.label}</b>`, o.hint ?? (o.choices ? Object.values(o.choices).join(" · ") : ""), valorDefecto(o)]))}`).join("");

export const GUIA = {
  name: "DETV · Guía del productor y configuración",
  pages: [
    { name: "Primeros pasos", content: `
<p>Esta guía explica cómo se juega Dark Explorers TV en Foundry: qué hace el sistema por ti, qué decide siempre el productor y cómo se activan las reglas opcionales y los extras. El reglamento completo está en el diario <b>DETV · Manual de referencia</b>.</p>
<h2>Antes de la primera sesión</h2>
<ol>
<li><b>Canal.</b> Importa un canal del compendio <i>DETV · Canal de YouVideo</i> o crea un actor de tipo Canal. El primero que exista será el canal activo; puedes cambiarlo desde su ficha.</li>
<li><b>Investigadores.</b> Cada jugador crea un Investigador (o importa un pregenerado), arrastra un <b>arquetipo</b> a la ficha y pulsa <i>Obtener atributos</i>. PV y EM se calculan solos. Asigna a cada jugador su investigador en la configuración de usuario: así puede reaccionar a las cazas y gastar PdE con su nombre.</li>
<li><b>Equipo.</b> Arrastra gadgets del compendio. La pestaña Equipo avisa si se superan los límites del nivel del canal o lo que se puede llevar en las manos.</li>
<li><b>Fantasma.</b> Importa uno del <i>Bestiario</i> o de <i>Entes</i>, aplica una plantilla o pulsa <i>Ente</i> en el panel de PdE para generarlo al azar. Las fichas de fantasma son privadas por defecto.</li>
<li><b>Reglas.</b> Revisa <i>Configurar ajustes → Dark Explorers TV → Configurar reglas y extras</i>. Por defecto se juega con las reglas del manual.</li>
<li><b>Seguridad.</b> Repasad juntos líneas, velos y la tarjeta X (página «Herramientas de seguridad» del manual).</li>
</ol>
<h2>Al empezar cada episodio</h2>
<ol><li>En el panel de PdE pulsa <i>Reiniciar</i> o <i>Ajustar a conectados</i>: habrá tantos PdE como integrantes de la mesa.</li>
<li>Si usáis el reloj, pulsa <i>Grabar</i>. Si es un streaming, activa <i>Directo</i>.</li>
<li>Limpia el diario del canal con <i>Nuevo caso</i>.</li></ol>
<h2>Al terminar</h2>
<p>Desde la ficha del canal o el panel, <i>Publicar episodio</i>: el sistema suma los suscriptores de las pruebas obtenidas, aplica la censura si hubo un accidente grave y anuncia los cambios de nivel. Después, cada investigador puede usar <i>Recuperarse entre casos</i>.</p>` },

    { name: "Qué automatiza el sistema", content: `
${tabla(["Regla del manual", "En Foundry"], [
      ["Tirada de 1d6: pifia (1), fallo (2-3), éxito (4-5), crítico (6)", "Clic en el valor de un atributo o en <i>Usar</i> de un gadget. Mayús + clic tira sin diálogo. La tarjeta muestra el sello del resultado y su consecuencia."],
      ["Ventaja y desventaja (2d6, el mejor o el peor)", "Opción del diálogo de tirada. Un gadget averiado tira con desventaja."],
      ["Tiradas enfrentadas (atributo + PdE)", "Opción «Enfrentada» del diálogo, con bonificador."],
      ["PV = 6 + CUE, EM = 6 + CON", "Se recalculan al cambiar atributos. Los ajustes manuales están en la ficha (solo productor)."],
      ["EM a 0: pánico", "Tarjeta con <i>Tirar en la tabla de pánico</i>; el resultado se aplica solo y luego recupera 1 EM (2 con «Disposición inquebrantable»)."],
      ["PV a 0: inconsciente", "Se marca el estado y avisa en el chat."],
      ["Mitigar daño mental con un PdE", "Botón <i>Mitigar</i> en la tarjeta de pérdida de EM."],
      ["Repetir una tirada con un PdE", "Botón <i>Repetir (1 PdE)</i> en la tarjeta de tirada."],
      ["Éxito: un PdE pasa al grupo. Fracaso: vuelve al productor", "Botones <i>PdE → grupo</i> y <i>PdE → productor</i> en cada tirada (solo productor). Nunca es automático."],
      ["Fases del fantasma y cambio con PdE (1d6)", "Botones de fase en la ficha del fantasma y <i>Cambiar fase</i> en el panel. Los avisos se susurran al productor."],
      ["Encuentro inevitable en caza (1d6)", "<i>Encuentro inevitable</i> en la sala de control del fantasma, con botones para aplicar la pérdida de EM o el destino fatal."],
      ["Suscriptores: 50 por prueba circunstancial, 100 por concluyente", "Se calculan con las pruebas marcadas como obtenidas en el fantasma."],
      ["Niveles del canal (afiliado 500, partner 2.000) y límite de gadgets", "Barra de progreso en el canal y avisos en la pestaña Equipo."]
    ])}
${aviso("El sistema nunca decide por el productor: los resultados se muestran, pero las consecuencias narrativas, los PdE y las lecturas de los dispositivos los activas tú.")}` },

    { name: "Reglas opcionales y extras", content: `
<p>Todo lo que no forma parte del manual base se activa en <b>Configurar ajustes → Dark Explorers TV → Configurar reglas y extras</b> (también desde el botón <i class="fa-solid fa-sliders"></i> del panel de PdE). Al desactivar algo, sus botones desaparecen de fichas, panel y sala de control.</p>
${tablaOpciones}
<h2>Ajustes de cada jugador</h2>
<p>En <i>Configurar ajustes</i> cada usuario puede, para su propia pantalla: ocultar el panel de PdE, el reloj REC o el chat del directo; activar los <b>efectos suaves</b> (fotosensibilidad); quitar los sonidos sintetizados; y quitar el grano y las líneas de escaneo de las fichas.</p>` },

    { name: "Dispositivos y lecturas", content: `
<p>Con <b>«El productor decide las lecturas de los dispositivos»</b> activado (por defecto), los gadgets funcionan así:</p>
<ol>
<li>El jugador pulsa <i>Usar</i>. Si está activa la <i>Tirada al usar gadgets</i>, tira 1d6 con el atributo del gadget: el resultado te orienta (¿lo ha usado bien?, ¿ha fallado?).</li>
<li>En el chat aparece la tarjeta con la <b>medición pendiente</b> (la pantalla parpadea).</li>
<li>Solo tú ves los controles de la tarjeta y decides lo que marca:
<ul><li><b>EMF / MEL:</b> nivel 1 a 5. Con 4 o 5 suena el pitido para toda la mesa.</li>
<li><b>Termómetro:</b> la temperatura. Bajo cero lanza el escalofrío.</li>
<li><b>DRB y varillas:</b> SÍ, NO o nada.</li>
<li><b>Grabadora, spiritbox, libro, ouija:</b> el texto que se oye o aparece escrito (con interferencia).</li>
<li><b>Cámaras:</b> lo que capta la imagen.</li>
<li><b>Sensores y otros:</b> su reacción.</li></ul></li>
<li><b>Registrar prueba:</b> desde la misma tarjeta marcas la prueba del ente como obtenida (eliges si cuenta como circunstancial o concluyente), pasas un PdE al grupo y, si quieres, la anotas en el diario del canal.</li>
</ol>
<h2>Dispositivos desplegados</h2>
<p>En la pestaña Equipo, <i class="fa-solid fa-location-dot"></i> deja un gadget en un sitio (cámara en un trípode, sensor en la puerta, sal en el umbral) y se anota dónde. No ocupa las manos y aparece en tu <b>Sala de control</b>, desde donde puedes provocar una lectura en cualquier momento, aunque no haya nadie delante. También tienes un botón de lectura en cada gadget de la ficha del investigador.</p>
<h2>Consumibles</h2>
<p>Con <i>Consumibles con usos</i> activado, la sal, el crucifijo, el incienso, la cámara de fotos o las velas gastan un uso cada vez; se reponen con <i class="fa-solid fa-rotate"></i>. Las pastillas solo devuelven EM si activas <i>Recuperar EM durante el caso</i> (el manual solo permite recuperarla entre casos).</p>` },

    { name: "Sala de control y herramientas", content: `
<p>La <b>Sala de control</b> (torre en los controles de tokens, botón del panel de PdE o atajo de teclado) reúne en una ventana:</p>
<ul>
<li><b>Investigadores:</b> PV y EM con botones +/−, estados y su jugador.</li>
<li><b>Susurros <i class="fa-solid fa-ear-listen"></i>:</b> un mensaje que solo ve ese jugador, con efecto opcional solo en su pantalla y pérdida de EM. Ideal para sensitivos y para entes que interactúan en solitario.</li>
<li><b>Entes:</b> fase, actividad, pruebas obtenidas y, en modo Phasmophobia, la EM media del grupo frente al umbral de caza.</li>
<li><b>Dispositivos</b> desplegados o encendidos, con su botón de lectura.</li>
<li><b>Herramientas:</b> PdE, pérdida colectiva de EM, evento paranormal, caza, REC, directo, generar caso y publicar episodio, más los efectos ambientales.</li>
</ul>
<h2>Recordatorio de actividad</h2>
<p>Si pones un número de minutos en <i>Recordatorio de actividad</i>, mientras el reloj REC esté grabando recibirás un aviso cada ese tiempo con botones para subir la actividad del ente o drenar EM: el manual pide que el ente gane fuerza cuanto más tiempo pasan en su zona.</p>
<h2>Eventos paranormales</h2>
<p>Una tabla de 1d12 con sucesos breves (un susurro con el nombre de alguien, pasos arriba, un grifo que se abre…). El resultado solo lo ves tú.</p>` },

    { name: "La caza", content: `
<p>Con las reglas del manual, la fase de caza se resuelve con <b>Encuentro inevitable</b> (1d6). La <b>alerta de caza interactiva</b> es un extra que lo hace más tenso:</p>
<ol><li>Pulsa <i>Iniciar caza</i> (ficha del fantasma, panel o sala). El ente pasa a fase de caza.</li>
<li>Todos los jugadores ven una alerta con cuenta atrás, latidos y parpadeo, y eligen: <b>esconderse</b> (PER), <b>huir</b> (CUE), <b>contener la respiración</b> (CON) o <b>usar una protección</b>.</li>
<li>Tú ves sus reacciones y decides quién se encuentra con el ente (y entonces usas el encuentro de 1d6).</li>
<li>La alerta termina sola o con <i>Terminar caza</i>.</li></ol>
${aviso("La opción «Lanzar la alerta al pasar un ente a fase de caza» revela la fase a los jugadores. El manual prefiere que solo la intuyan, así que viene desactivada.")}` },

    { name: "Grabación, directo y Twitch", content: `
<h2>Reloj REC</h2>
<p>Pulsa <i>Grabar</i> en el panel o en la sala: todos ven arriba el tiempo de grabación, como en el visor de una cámara. Clic en el reloj (productor) para pausar.</p>
<h2>Chat del directo</h2>
<p>Pensado para los episodios de <i>streaming en directo</i>. Actívalo con <i>Directo</i> y elige el origen de los mensajes en las reglas:</p>
<ul><li><b>Público simulado:</b> espectadores ficticios que saludan, preguntan, aconsejan, se burlan, se asustan, se suscriben y donan. Reaccionan a los efectos, a las lecturas, a las pifias y críticos y a las cazas. El número de espectadores depende de los suscriptores del canal. Hay tres ritmos: tranquilo, normal y frenético.</li>
<li><b>Chat real de Twitch:</b> el panel muestra el chat de tu canal de Twitch, con emotes.</li>
<li><b>Twitch + público simulado:</b> ambos a la vez.</li></ul>
<h2>Conectar Twitch paso a paso</h2>
<ol><li>En <i>Reglas opcionales y extras</i> activa <b>Chat del directo</b>, elige <b>Chat real de Twitch</b> (o mixto) y escribe el <b>Canal de Twitch</b> (por ejemplo <code>micanal</code> o <code>https://twitch.tv/micanal</code>).</li>
<li>Activa <i>Directo</i> en el panel. La etiqueta morada del chat indica el estado: parpadea mientras conecta y se vuelve sólida al entrar.</li>
<li>Emite la partida en Twitch como siempre (OBS, etc.). Los mensajes que escriban tus espectadores aparecerán en el panel de todos los jugadores.</li></ol>
<p>La conexión es de <b>solo lectura y anónima</b>: no hace falta contraseña ni dar permisos, y nada se publica en Twitch. Se conecta el navegador del productor y reenvía los mensajes a la mesa; si el productor se desconecta, el chat se detiene.</p>
<h2>Comandos del público</h2>
<p>Con <i>Comandos del público de Twitch</i> activado, los espectadores pueden escribir <code>!luces</code>, <code>!golpe</code>, <code>!frio</code>, <code>!radio</code>, <code>!emf</code> o <code>!caza</code>. Cada 20 segundos recibes un resumen privado con los votos y un botón por efecto: <b>tú decides</b> si se lanza. <code>!caza</code> nunca inicia una caza por sí solo.</p>` },

    { name: "Modo Phasmophobia", content: `
<p>Regla adicional inspirada en el juego que inspiró el manual. Actívala en <i>Reglas opcionales y extras → Modo Phasmophobia</i>.</p>
${tabla(["", "Reglas del manual", "Modo Phasmophobia"], [
      ["Pruebas de un ente", "Al menos tres de las doce del manual", "Exactamente tres de siete: EMF 5, spirit box, huellas UV, orbes, escritura, bajo cero y D.O.T.S."],
      ["Pruebas EMF 5 y D.O.T.S.", "No existen (equivalen a anomalías eléctricas y fantasmogénesis)", "Existen y cuentan para identificar al ente"],
      ["Diario del canal", "Rodear o tachar pruebas", "Además, lista de entes compatibles e hipótesis del grupo"],
      ["Al publicar", "Suscriptores por pruebas", "Más bonificación si la hipótesis acierta"],
      ["Inicio de la caza", "Lo decide el productor (fases y PdE)", "Ayuda: umbral de caza frente a la EM media del grupo"]
    ])}
<h2>Todos los entes funcionan con ambas reglas</h2>
<p>Cada prueba de un fantasma indica si cuenta con <b>ambas reglas</b>, <b>solo con las del manual</b> o <b>solo en modo Phasmophobia</b> (se puede cambiar en la ficha de la prueba). La ficha del fantasma muestra solo las que valen con las reglas activas y lista las ocultas. Los 30 entes y el bestiario original traen ambos juegos de pruebas, y cada ente tiene al menos tres características para jugarlo con el manual.</p>
<p>La plantilla de ente (ficha del fantasma) aplica de una vez características, pruebas de ambos modos, fortaleza, debilidad, pistas y umbral.</p>` },

    { name: "Panel de PdE, atajos y macros", content: `
<h2>Panel de Puntos de Escalofrío</h2>
<p>Se arrastra por su cabecera y se pliega. Los jugadores ven las reservas y pueden <i>Gastar (grupo)</i> eligiendo el uso. El productor además mueve puntos, ajusta el total, reinicia, cambia fases y accede a la sala de control, el reloj, el directo, la caza, los efectos y los generadores. El copo de nieve de los controles de tokens lo muestra u oculta.</p>
<h2>Atajos de teclado</h2>
<p>En <i>Configurar controles → Dark Explorers TV</i> puedes asignar teclas a: mostrar el panel, gastar un PdE, abrir la sala de control, grabar/pausar, parpadeo, golpe y evento paranormal. Vienen sin tecla asignada para no chocar con otros módulos.</p>
<h2>Macros</h2>
<p>El compendio <i>DETV · Macros</i> trae macros para tiradas rápidas, PdE, generadores, caza, efectos, REC y directo. Para las tuyas: <code>game.detv.tirada()</code>, <code>game.detv.fx.emitir("parpadeo")</code>, <code>game.detv.caza.iniciar({duracion: 30})</code>, <code>game.detv.salaControl()</code>, <code>game.detv.drenaje()</code>, <code>game.detv.eventoAleatorio()</code>, <code>game.detv.rec("toggle")</code>, <code>game.detv.publicarEpisodio()</code>.</p>
<h2>Dice So Nice</h2>
<p>Si tienes el módulo, hay dos colores de dados: <i>Visión nocturna</i> y <i>Cinta roja</i>.</p>` },

    { name: "Preguntas frecuentes", content: `
<h3>Un jugador no puede gastar PdE</h3><p>Los PdE se guardan en el mundo y solo el productor puede modificarlos: hace falta que esté conectado.</p>
<h3>Los jugadores no pueden reaccionar a la caza</h3><p>Cada jugador necesita tener asignado su investigador (Configuración de usuario → Personaje).</p>
<h3>No veo las pruebas EMF 5 o D.O.T.S. en el diario</h3><p>Son del modo Phasmophobia: actívalo en las reglas.</p>
<h3>Un fantasma muestra «Ocultas por el otro modo»</h3><p>Es normal: esas pruebas solo cuentan con el otro juego de reglas. Puedes cambiar el modo de cada prueba en su ficha.</p>
<h3>El chat de Twitch no conecta</h3><p>Comprueba el nombre del canal, que el directo esté activado y que el productor esté conectado. Algunas redes o extensiones bloquean las conexiones WebSocket con Twitch.</p>
<h3>Los efectos molestan o marean</h3><p>Cada jugador puede activar <i>Efectos visuales suaves</i> o quitar los sonidos en sus ajustes, y el productor puede desactivar los efectos para toda la mesa.</p>
<h3>¿Funciona en Foundry v13 y v14?</h3><p>Sí. El sistema detecta la versión y usa la API de cada una (por ejemplo, los modos de visibilidad de los mensajes de la v14). En el diálogo de tirada puedes elegir la visibilidad: pública, solo productor, a ciegas o solo para ti.</p>
<h3>¿Cómo actualizo el sistema?</h3><p>Desde <i>Configuración → Sistemas de juego → Actualizar</i>: cada cambio publicado en el repositorio genera una versión nueva.</p>` }
  ]
};
