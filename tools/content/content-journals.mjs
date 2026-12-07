// Diarios: manual de referencia y caso «Canción de cuna».
const ART = n => `systems/dark-explorers/assets/art/${n}.webp`;
const banner = (n) => `<p><img src="${ART("banner-" + n)}" style="width:100%;border:none" alt=""></p>`;
const table = (head, rows) => `<table><thead><tr>${head.map(h => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table>`;

export const REGLAS = {
  name: "DETV · Manual de referencia",
  pages: [
    { name: "Qué es DETV", content: banner("que-es") + `
<p><b>Dark Explorers TV</b> es un juego narrativo de terror sobrenatural para sesiones cortas. Entre todos contáis una investigación paranormal al estilo documental, ambientada en la actualidad, en una España mágica de baja fantasía donde lo paranormal existe pero casi nadie lo toma en serio.</p>
<p>Los jugadores encarnan a un grupo de amigos que explora lugares abandonados, cementerios, hoteles o casas en busca de actividad paranormal para su canal de <b>YouVideo</b>, que por ahora tiene pocos suscriptores. La meta: hacerlo crecer hasta ser uno de los más conocidos de la escena.</p>
<p>Está pensado para 2-4 investigadores y un <b>productor</b> (el director de juego). Las reglas están reducidas a su mínima expresión: la conversación manda y casi todo se resuelve con un dado de seis caras (a veces dos).</p>
<h2>Cómo leer este manual</h2>
<p>El productor debe conocerlo entero. A los investigadores les basta con «Creando un grupo», «Gadgets» y «Herramientas de seguridad».</p>` },

    { name: "Creando un grupo", content: banner("grupo") + `
<p>Usad los primeros minutos de la sesión (o una sesión cero) para:</p>
<ol><li>Crear vuestro <b>canal</b>.</li><li>Elegir cada uno, productor incluido, el <b>arquetipo</b> de investigador, con sus rasgos positivos y negativos.</li>
<li>Obtener los <b>atributos</b> y anotar <b>Puntos de Vida</b> y <b>Estabilidad Mental</b>.</li><li>Escoger los <b>gadgets</b> más útiles para el caso.</li>
<li>Dar nombre, apariencia y un pequeño trasfondo a cada investigador.</li></ol>
<h2>El canal</h2>
<p>Empezáis con no más de <b>50 suscriptores</b>. Con <b>500</b> y contenido reciente se obtiene el estatus de <b>afiliado</b> (monetización, mejor equipo, reconocimiento). Con <b>2.000</b> llega el ansiado <b>partner</b>.</p>
<p>Anotad la motivación que os unió (experiencias pasadas, curiosidad, dinero, fama… o destapar fraudes) y elegid un nombre para el canal.</p>
<p><b>Regla opcional:</b> añadid metas intermedias, como una colaboración con otro canal a los 350 subs o la llamada de un programa de misterio a los 700. Pueden dar pie a futuras sesiones.</p>
<h2>Arquetipos</h2>
${table(["Arquetipo", "Necesita", "Positivos", "Negativos"], [
      ["La Geek", "CON", "Puedo arreglarlo · No es más que una interferencia", "¿Dónde está mi smartphone? · Otra vez sin wifi"],
      ["El Escritor", "CON", "Me haré famoso escribiendo esta historia · Soy arrebatador", "¿Me he dejado la libreta en casa? · Nunca escribiré nada creíble"],
      ["La Reportera", "CUE", "Vamos, no ha sido para tanto · ¡Llevo semanas estudiando el caso!", "Debo ver más · No hay pregunta impertinente"],
      ["El Sensitivo", "PER", "En serio, ¿no notáis eso? · ¡Ahora! Ya se ha marchado", "Creo que algo me está siguiendo · No puedo evitar su atracción"],
      ["La Escéptica", "PER", "Ha sido el viento · La ciencia dice…", "¡Creí que todo era un montaje! · ¿Para qué vamos a bajar?"],
      ["El Conspiranoico", "—", "No miréis ahora, creo que nos vigilan · ¿No sabes rastrear un animal?", "Según la deep web… · Creo que todo es un burdo montaje"]
    ])}
<p>También podéis crear un arquetipo nuevo con el consenso de toda la mesa.</p>
<h2>Consejos para investigadores</h2>
<ul><li>Diviértete, escucha e interactúa con toda la mesa.</li><li>Establece lazos y sé generoso con el tiempo.</li><li>Reta a tus compañeros y dales su momento de gloria (o de peligro).</li>
<li>Piensa en el miedo que sentirías en el lugar de tu investigador y haz que lo viva.</li><li>Interpreta según el tipo de emisión (directo, grabado…).</li><li>Si no estás de acuerdo con una decisión del grupo, debátela con respeto.</li></ul>` },

    { name: "Atributos, PV y EM", content: `
<h2>Atributos</h2>
<ul><li><b>Cuerpo (CUE):</b> esfuerzos físicos (correr, escalar, cargar peso). Cada punto da +1 PV.</li>
<li><b>Percepción (PER):</b> sensibilidad ante los fenómenos paranormales; sin ella muchos eventos leves pasan desapercibidos.</li>
<li><b>Conocimiento (CON):</b> horas de radio de misterio, revistas, libros y foros. Cada punto da +1 EM.</li></ul>
<h3>Tabla de atributos (1d6)</h3>
${table(["1d6", "CUE", "PER", "CON"], [["1", "+2", "+0", "+1"], ["2", "+2", "+1", "+0"], ["3", "+1", "+0", "+2"], ["4", "+0", "+1", "+2"], ["5", "+1", "+2", "+0"], ["6", "+0", "+2", "+1"]])}
<p>Si quieres un tipo de investigador concreto, elige la fila con el consenso de la mesa. Alternativa más arriesgada: 1d6 por atributo.</p>
${table(["1d6", "Modificador"], [["1", "−1"], ["2-4", "+0"], ["5", "+1"], ["6", "+2"]])}
<p>Los modificadores indican lo bueno que es el personaje: −1 pésimo, 0 promedio, +1 bueno, +2 experto. El productor los usa para modular éxitos y fracasos, e incluso para decidir si hace falta tirar.</p>
<h2>Puntos de Vida y Estabilidad Mental</h2>
<p>Todos empiezan con <b>6 PV</b> y <b>6 EM</b>, más los modificadores de CUE y CON.</p>
<ul><li><b>PV a 0:</b> el investigador queda inconsciente; si no se le rescata y trata pronto, muere.</li>
<li><b>EM:</b> cada encuentro con una prueba paranormal puede costar EM. Cuanta menos EM, más visible eres para el fantasma y más agresivo se vuelve.</li>
<li><b>EM a 0:</b> pánico. Se pierde por completo la razón. Tira en la tabla de pánico.</li></ul>
<h3>Tabla de pánico (1d6)</h3>
${table(["1d6", "Resultado"], [
      ["1", "<b>Colapso total.</b> Un ataque (cardíaco, convulsivo…) deja sus PV a cero."],
      ["2", "<b>Visión de túnel.</b> Huye sin importarle nada ni nadie; pierde 1d6 PV."],
      ["3", "<b>Respuesta violenta.</b> Ataca a quien tenga al lado o se hiere a sí mismo (1d6 PV)."],
      ["4", "<b>Enajenación.</b> Corre en busca del ente."],
      ["5", "<b>Colapso menor.</b> Queda inconsciente y pierde 3 PV."],
      ["6", "<b>Disposición inquebrantable.</b> Mantiene la compostura (+1 EM)."]
    ])}
<p>Pasado el pánico, si sobrevive, recupera 1 EM (2 con «Disposición inquebrantable»).</p>
<h2>Recuperación</h2>
<p>Entre casos se recuperan todos los PV y la EM iniciales: basta con explicar brevemente cómo. Si encaja con la historia, puedes empezar el siguiente caso con menos.</p>` },

    { name: "Mecánica básica", content: banner("mecanica") + `
<h2>Las tiradas</h2>
<p>Cuando el resultado de una acción sea incierto e interesante, el productor pide <b>1d6</b>:</p>
${table(["1d6", "Resultado"], [
      ["1", "<b>Pifia.</b> Fallas, y bien. Las acciones contra el investigador en los siguientes turnos tienen ventaja, o el productor decide otras consecuencias (perder EM, una lesión…)."],
      ["2-3", "<b>Fallo.</b> ¡Estuvo cerca! Según tus atributos, quizá encuentres algo que no esperabas."],
      ["4-5", "<b>Éxito.</b> Consigues lo que te propones."],
      ["6", "<b>Crítico.</b> Lo consigues de forma tan contundente que el productor puede darte una ventaja adicional."]
    ])}
<p>Un 1 y un 6 siempre son pifia y crítico.</p>
<h2>Tiradas enfrentadas</h2>
<p>Cada parte lanza 1d6 y suma los modificadores que correspondan (atributos y PdE). Gana la puntuación más alta. Los enfrentamientos físicos contra otros personajes se resuelven igual.</p>
<h2>Enfrentamientos con fantasmas</h2>
<p>Los fantasmas son letales: no se les puede hacer frente. Las únicas opciones reales son <b>huir o esconderse</b>.</p>
<h2>Ventaja y desventaja</h2>
<p>Si el equipo, el entorno o el trasfondo favorecen o perjudican la acción, el productor puede pedir que se tire 2d6 y se quede el mejor (ventaja) o el peor (desventaja).</p>
<h2>Puntos de Escalofrío (PdE)</h2>
<p>Siempre hay en juego tantos PdE como integrantes de la mesa, productor incluido. Al principio están todos en manos del productor (regla opcional: una reserva común inicial).</p>
<ul><li>Cada éxito de los investigadores (encontrar una prueba, interactuar con el fantasma) puede pasar un PdE al grupo. Cada fracaso lo devuelve al productor.</li>
<li><b>En manos del grupo</b> sirven para mitigar daño mental, repetir una tirada o introducir algo en la narración. Al usarse vuelven al productor.</li>
<li><b>En manos del productor</b> sirven para cambiar de fase al fantasma sin interacción previa (a elegir, o 1d6: 1-2 aturdimiento, 3-4 alerta, 5-6 caza). Al usarse pasan al grupo.</li></ul>
<p>Las cosas deben ir cogiendo velocidad: el ente se vuelve más activo cuanto más tiempo se pasa en su zona de influencia, más se intenta interactuar con él y menos EM tienen los investigadores.</p>` },

    { name: "Produciendo un episodio", content: banner("episodio") + `
<p>El <b>productor</b> prepara el caso y «firma» el episodio. Su objetivo es el de todos: conseguir suscriptores. Cada episodio da más o menos subs según las pruebas obtenidas y su espectacularidad.</p>
<p><b>Ojo con los accidentes:</b> un percance serio (demasiada sangre, evisceraciones… o la muerte de un investigador) hará que los filtros de la plataforma impidan publicar el episodio.</p>
<p><b>Regla opcional:</b> el papel de productor rota tras cada caso.</p>
<h2>Consejos para el productor</h2>
<ul><li>Diviértete: eres un integrante más de la mesa.</li><li>Di que sí y abraza las ideas de los investigadores.</li><li>Narra para despertar su curiosidad.</li>
<li>Mantén la tensión: que no sepan qué hay tras esa puerta.</li><li>Alterna con escenas relajadas o divertidas: el humor y el terror se complementan.</li><li>Emociónate con sus victorias y sus fracasos.</li></ul>
<h2>Los casos</h2>
<p>Estructura clásica: <b>antecedentes</b> (documentación del lugar, sus habitantes y tradiciones), <b>implicados</b> (a veces solo un lugar con energía; otras, actos terribles de personas), <b>localización</b> (que puede convertirse en un personaje más) y el <b>fantasma</b>.</p>
<h2>La posibilidad de fraude</h2>
<p>Los fantasmas existen y son peligrosos, pero a veces hay alguien montando un engaño por un minuto de fama o por motivos más turbios. El miedo es el mismo; el fondo, mucho más mundano. El productor decide cuántos subs da un episodio «Destapando un fraude» (se recomiendan no menos de 100-150).</p>
<h2>Tipos de episodio</h2>
<p>Documental periodístico, streaming en directo, documental testimonial, metraje encontrado, documental de observación, documental participativo…</p>` },

    { name: "Creando un fantasma", content: banner("fantasma") + `
<p>DETV no ofrece un bestiario cerrado: el productor «monta su fantasma» en cuatro pasos.</p>
<ol><li>Elige al menos <b>tres características</b> (o tira 1d12).</li><li>Elige al menos <b>tres pruebas</b> que dejará en nuestro mundo (o tira 1d12).</li><li>Decide su <b>zona de influencia</b>.</li><li>Dale un <b>trasfondo</b>.</li></ol>
<h3>Características (1d12)</h3>
${table(["1d12", "Característica", "1d12", "Característica"], [
      ["1", "De avance rápido", "7", "Es más agresivo en la oscuridad"], ["2", "Interactúa en solitario", "8", "No puede oír"], ["3", "No puede ver", "9", "Le gusta la luz"],
      ["4", "Interactúa con el grupo", "10", "De avance lento"], ["5", "Detecta a los sensitivos", "11", "No puede «hablar»"], ["6", "Odia la tecnología", "12", "Es muy ruidoso"]
    ])}
<h3>Pruebas (1d12)</h3>
${table(["1d12", "Prueba", "Tipo"], [
      ["1", "Psicoquinesis", "Concluyente"], ["2", "Escritura automática", "Concluyente"], ["3", "Transcomunicación instrumental", "Circ. (grabadora) / Concl. (spiritbox)"],
      ["4", "Marcas y huellas", "Circunstancial"], ["5", "Anomalías eléctricas", "Circunstancial"], ["6", "Bolas de luz / Orbes", "Concluyente"],
      ["7", "Raps, lamentos y mimofonías", "Circunstancial"], ["8", "Dermografías / marcas físicas", "Concluyente"], ["9", "Descenso pronunciado de temperaturas", "Concluyente"],
      ["10", "Fantasmogénesis", "Concluyente"], ["11", "Posesión", "Concluyente"], ["12", "Combustión espontánea", "Concluyente"]
    ])}
<p><b>Pruebas circunstanciales:</b> 50 subs cada una. Las más comunes; los espectadores las esperan como antesala del premio gordo.<br>
<b>Pruebas concluyentes:</b> 100 subs cada una. Peligrosas, emocionantes y aterradoras: las que os harán famosos.</p>
<p>Cuanto más tiempo se pasa investigando, mayor es el peligro. Hay que buscar el equilibrio entre conseguir pruebas y salir con vida.</p>
<h2>Zona de influencia</h2>
<p>El área donde el fantasma está más activo (quizá donde murió o donde está lo que lo ata a este plano). Allí es más fácil conseguir pruebas… y más peligroso.</p>
<h2>Trasfondo</h2>
<p>¿Cuánto tiempo lleva vagando? ¿Tuvo una muerte violenta? ¿Llegó del inframundo? ¿Qué le impide avanzar?</p>` },

    { name: "Manejando al fantasma", content: `
<p>El fantasma tiene tres <b>fases</b>, que no son lineales: salta de una a otra tras las interacciones de los investigadores o con los PdE del productor. Las fases son secretas: los jugadores solo pueden intuirlas por su comportamiento.</p>
<h3>Aturdimiento</h3><p>Letargo. Ninguna manifestación hasta que algo la desencadene: una sensitiva, entrar en su zona de influencia, manipular un objeto ligado a él…</p>
<h3>Alerta</h3><p>Activo y produciendo fenomenología leve, «no letal», mientras se mueve por su zona de influencia. Exponerse aún puede costar EM o PV.</p>
<h3>Caza</h3><p>La actividad se sale de la escala, como un terremoto que va cogiendo energía. Su único objetivo es acabar, uno por uno, con los investigadores. Cada vez que el encuentro sea inevitable, el productor lanza 1d6:</p>
${table(["1d6", "Resultado"], [["1", "<b>Pifia.</b> El ente no lo consigue: el investigador escapa ileso física y mentalmente."], ["2-3", "<b>Fallo.</b> Por poco. El investigador pierde EM (el productor decide cuánta)."], ["4-6", "<b>Éxito.</b> El fantasma consigue lo que se propone… es decir, acaba con la vida del investigador."]])}` },

    { name: "Gadgets", content: banner("gadgets") + `
<p>Se pueden traer al escenario tantos gadgets como permita el nivel del canal, pero cada investigador solo lleva encima de forma efectiva <b>dos gadgets y una fuente de luz</b>. Usad el sentido común: no es lo mismo un sensor en la mano que en el fondo de la mochila, y algunos gadgets interfieren entre sí (el pitido del EMF arruina una grabación).</p>
${table(["Nivel del canal", "Gadgets"], [["Inicio (menos de 500)", "Hasta 3 básicos por investigador"], ["Afiliado (500+)", "Además, 1 extra por investigador"], ["Partner (2.000+)", "Todos los que queráis de cualquier lista"]])}
<p><b>Básicos:</b> linterna, cámara de vídeo, walkie-talkies, medidor EMF, grabadora de sonido, libro de escritura automática, linterna UV, dispositivo de respuesta binaria.</p>
<p><b>Extra:</b> spiritbox, eterófono, termómetro digital, cámara termográfica, cámara SLS, sensor de sonido, sensor de movimiento, matriz láser, muñeco de investigación, medidor MEL, cartas Zenner, cámara fija IR, barras de luz química, varillas de radiestesia, gafas de visión nocturna, MultiReceptor.</p>
<p>Todas las pruebas deberían poder obtenerse con los gadgets básicos. Con el acuerdo de la mesa se pueden añadir gadgets nuevos o situacionales (ouijas, muñecos vudú, inscripciones…).</p>
<p><b>Nota para el productor:</b> en un oneshot o con pocos investigadores, olvida los límites y deja que elijan lo que crean necesitar.</p>
<p>Un lector EMF solo cuenta como prueba válida con una lectura de <b>4 o más</b>.</p>` },

    { name: "Generador de casos (4d6)", content: banner("caso") + `
${table(["1d6", "Tipo de episodio", "El gancho", "Localización", "Encendiendo la mecha"], [
      ["1", "Documental periodístico", "La llamada de un conocido", "Exploración urbana; lugares en ruinas", "Alguien desapareció / murió hace tiempo"],
      ["2", "Streaming en directo", "Contacto de las autoridades", "Castillos; edificaciones antiguas", "Extrañas marcas en las paredes"],
      ["3", "Documental testimonial", "Un correo electrónico anónimo", "Monasterios; centros religiosos", "Sonidos / lamentos fuera de lugar"],
      ["4", "Metraje encontrado", "Una noticia en la sección de sucesos", "Colegios; institutos", "Nadie quiere volver a entrar allí"],
      ["5", "Documental de observación", "Una leyenda urbana", "Hoteles; apartamentos; casas habitadas", "Apariciones"],
      ["6", "Documental participativo", "Comentarios en redes sociales", "Hospitales; morgues; cementerios", "Movimiento de objetos sin control"]
    ])}
<p>En Foundry: botón <b>Caso</b> del panel de PdE, la macro «Generar caso» o las tablas del compendio.</p>` },

    { name: "Herramientas de seguridad", content: banner("seguridad") + `
<p>Nos reunimos para divertirnos, y para eso hay que velar por el bienestar de toda la mesa.</p>
<ul><li><b>Aviso de contenido:</b> antes de empezar, indicad el tono y los temas problemáticos que puede tocar la partida.</li>
<li><b>Líneas:</b> lo que no queremos en la ficción. No ocurre, ni siquiera fuera de foco.</li>
<li><b>Velos:</b> un fundido a negro. Ocurre, pero fuera de escena y sin descripciones detalladas.</li>
<li><b>Tarjeta X</b> (de John Stavropoulos): cualquiera puede tocarla para señalar un tema que le incomoda. Sin explicaciones ni preguntas, ese tema se elimina o se modifica.</li></ul>
<p>En Foundry, cada jugador puede activar <b>Efectos visuales suaves (fotosensibilidad)</b> y desactivar los sonidos en <i>Configurar ajustes</i>.</p>` },

    { name: "Guía del sistema en Foundry", content: `
<h2>Primeros pasos</h2>
<ol><li>Importa un <b>Canal</b> del compendio o crea un actor de tipo Canal. El primero que exista se usa como canal activo (puedes cambiarlo desde su ficha).</li>
<li>Cada jugador crea un <b>Investigador</b>, arrastra un <b>arquetipo</b> a la ficha y pulsa <i>Obtener atributos</i>. PV y EM se calculan solos (6 + CUE, 6 + CON).</li>
<li>Arrastra gadgets desde el compendio. La pestaña Equipo avisa si se superan los límites del canal o lo que se puede llevar encima.</li>
<li>El productor importa o monta un <b>Fantasma</b> (bestiario, compendios de características y pruebas, o el botón <i>Ente</i> del panel). Las fichas de fantasma son privadas por defecto.</li>
<li>Al empezar el episodio pulsa <i>Reiniciar</i> (o <i>Ajustar a conectados</i>) en el panel de <b>Puntos de Escalofrío</b>.</li></ol>
<h2>Tiradas</h2>
<p>Pulsa el valor de un atributo o el botón <i>Usar</i> de un gadget. Aparece un diálogo para elegir atributo, ventaja/desventaja y tirada básica o enfrentada (<b>Mayús+clic</b> tira directamente). La tarjeta del chat muestra el sello del resultado y botones:</p>
<ul><li><b>PdE → grupo / PdE → productor</b> (solo productor): mueve un PdE según el éxito o el fracaso.</li>
<li><b>Repetir (1 PdE):</b> el grupo gasta un punto para repetir la tirada.</li>
<li><b>Lecturas de los dispositivos:</b> cuando un investigador usa un gadget, la medición queda <i>pendiente</i> hasta que el productor la activa desde la tarjeta del chat: nivel EMF de 1 a 5, temperatura, LEDs SÍ/NO, la voz de la grabadora o del spiritbox, lo que capta una cámara o la reacción de un sensor. Con 4 o más en el EMF, o bajo cero en el termómetro, se lanza el efecto correspondiente.</li>
<li><b>Registrar prueba:</b> desde cualquier lectura el productor puede marcar la prueba del ente como obtenida, pasar un PdE al grupo y anotarla en el diario.</li></ul>
<p>Por defecto el atributo no se suma al dado en las tiradas básicas (el manual lo usa para modular el resultado). Hay una opción en los ajustes del sistema para sumarlo.</p>
<h2>Daño, cordura y pánico</h2>
<p>Usa los botones +/− de PV y EM. Al perder EM aparece una tarjeta con <i>Mitigar (1 PdE)</i>. Si la EM llega a 0, el investigador entra en pánico y puede tirar en la tabla: el resultado se aplica solo. Con PV a 0 queda inconsciente.</p>
<h2>El fantasma</h2>
<ul><li>Botones de <b>fase</b> (aturdimiento, alerta, caza) y <b>1d6</b> al azar. Los avisos se susurran al productor.</li>
<li><b>Nivel de actividad</b> 1-5 como recordatorio de lo activo que está.</li>
<li>Marca las <b>pruebas obtenidas</b>; el recuento de subs se calcula solo (la TCI puede contar como circunstancial o concluyente).</li>
<li><b>Sala de control:</b> encuentro inevitable en fase de caza y efectos ambientales para toda la mesa (parpadeo, interferencia, escalofrío, golpe, pitido EMF, caza).</li>
<li>Marca <b>Es un fraude</b> para el Giro Chungo™ y <b>Destapado</b> para sumar los subs del fraude.</li></ul>
<h2>El canal</h2>
<p>Contador de suscriptores, barra de progreso hasta afiliado y partner, metas intermedias, miembros, <b>diario del caso</b> compartido (rodea o tacha pruebas, como en el diario de Phasmophobia) e historial de episodios. <i>Publicar episodio</i> suma los subs de las pruebas obtenidas, permite marcar la censura de la plataforma y anuncia los cambios de nivel.</p>
<h2>Panel de Puntos de Escalofrío</h2>
<p>Se arrastra por su cabecera y se pliega. Los jugadores pueden gastar PdE del grupo. El productor mueve puntos, cambia fases, lanza efectos y genera casos o entes. Se muestra u oculta con el copo de nieve de los controles de tokens.</p>
<h2>Dispositivos desplegados</h2>
<p>En la pestaña Equipo, el botón <i class="fa-solid fa-location-dot"></i> despliega un gadget en una ubicación (cámara en un trípode, sensor de movimiento en el pasillo, sal en la puerta…). No ocupa las manos y aparece en la <b>Sala de control</b> del productor, que puede provocar una lectura en cualquier momento.</p>
<h2>Sala de control del productor</h2>
<p>Ventana solo para el productor (botón de la torre en los controles de tokens, panel de PdE o atajo de teclado): PV y EM de todo el grupo, <b>susurros</b> privados con efecto solo en la pantalla de ese jugador, fases y actividad de los entes, dispositivos desplegados y todas las herramientas.</p>
<h2>Caza interactiva</h2>
<p>Desde la sala de control del fantasma o el panel de PdE, <b>Iniciar caza</b> lanza en la pantalla de todos una alerta con cuenta atrás, latidos y parpadeo. Cada jugador elige qué hace (esconderse con PER, huir con CUE, contener la respiración con CON o usar una protección) y su tirada sale en el chat. El productor ve las reacciones y puede terminar la caza cuando quiera. Si activas el ajuste correspondiente, la alerta salta sola al pasar a fase de caza.</p>
<h2>Grabación y directo</h2>
<ul><li><b>Reloj REC:</b> el productor pulsa <i>Grabar</i> en el panel (o en el propio reloj) y todos ven arriba el tiempo de grabación, como en un visor de cámara.</li>
<li><b>Directo:</b> en los episodios de streaming, activa <i>Directo</i> y aparecerá un chat de espectadores ficticios que reaccionan a los efectos, a las tiradas (pifias, críticos) y a las cazas. El número de espectadores depende de los suscriptores del canal. Cada jugador puede ocultarlo en sus ajustes.</li></ul>
<h2>Más herramientas del productor</h2>
<ul><li><b>Pérdida colectiva de EM</b> para los investigadores de la escena, los seleccionados o todos.</li>
<li><b>Evento paranormal</b> (1d12) susurrado al productor.</li>
<li><b>Revelar prueba en el diario</b> desde la ficha del fantasma.</li>
<li><b>Consumibles</b> con usos (sal, crucifijo, incienso, pastillas, cámara de fotos…): se gastan al usarlos y se reponen con un clic.</li>
<li><b>Atajos de teclado</b> configurables (Configurar controles → Dark Explorers TV) y colores de dados para <i>Dice So Nice</i>.</li></ul>
<h2>Reglas opcionales y extras</h2>
<p>Todo lo que no es del manual se activa o desactiva en <i>Configurar ajustes → Dark Explorers TV → Configurar reglas y extras</i> (o con el botón de controles del panel de PdE). Por defecto el sistema juega con las <b>reglas del manual</b>: el modo Phasmophobia y la recuperación de EM durante el caso vienen desactivados.</p>
<p><b>Entes y fantasmas con ambas reglas:</b> cada prueba de un ente indica si cuenta con las reglas del manual, con el modo Phasmophobia o con ambas. Así, el mismo ente funciona de las dos formas:</p>
<ul><li><b>Reglas del manual:</b> al menos tres características y tres o más pruebas del manual (la lectura EMF 5 pasa a ser «anomalías eléctricas» y la silueta D.O.T.S., «fantasmogénesis»).</li>
<li><b>Modo Phasmophobia:</b> exactamente las tres pruebas del ente original, umbral de caza y deducción en el diario. Los expedientes del bestiario original tienen asignado un ente equivalente.</li></ul>
<h2>Actualizaciones</h2>
<p>El sistema se actualiza desde Foundry (Configuración → Sistemas de juego → Actualizar). Cada cambio publicado en el repositorio genera una versión nueva.</p>
<h2>API para macros</h2>
<p><code>game.detv.tirada({actor, atributo, modo, tipo})</code>, <code>game.detv.pde.reiniciar()</code>, <code>game.detv.fx.emitir("parpadeo")</code>, <code>game.detv.generarCaso()</code>, <code>game.detv.generarFantasma()</code>, <code>game.detv.publicarEpisodio()</code>, <code>game.detv.caza.iniciar({duracion: 30})</code>, <code>game.detv.caza.terminar()</code>, <code>game.detv.drenaje()</code>, <code>game.detv.eventoAleatorio()</code>, <code>game.detv.rec("toggle")</code>.</p>` },

    { name: "Créditos y licencia", content: `
<p><b>Dark Explorers TV (DETV)</b> está escrito y maquetado por <b>Jesús Muñoz</b> (perversod20). Correcciones y testeos: Pilar Gómez, Ángel Delgado y Mary Gonzo. Episodio «Canción de cuna» escrito por <b>Ángel Delgado Rodríguez</b>.</p>
<p>DETV se publica bajo licencia <b>Creative Commons BY-NC-SA 4.0</b>: <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.es">creativecommons.org/licenses/by-nc-sa/4.0/deed.es</a>. Web del juego: <a href="https://perversod20.cc/darkexplorers">perversod20.cc/darkexplorers</a>.</p>
<p>Esta adaptación a Foundry VTT es <b>no oficial</b>, sin ánimo de lucro, y se distribuye bajo la misma licencia CC BY-NC-SA 4.0. <b>Cambios respecto al original:</b> textos resumidos y reorganizados, automatización de reglas, bestiario y personajes pregenerados de ejemplo añadidos (marcados como originales), interfaz y efectos propios.</p>
<p><b>Ilustraciones:</b> tomadas del manual de DETV, creadas sobre imágenes de stock de pexels.com.</p>
<p><b>Iconos:</b> <a href="https://game-icons.net">game-icons.net</a>, de Lorc, Delapouite, Skoll, sbed, Carl Olsen y otros autores, bajo licencia CC BY 3.0. Recoloreados.</p>
<p><b>Phasmophobia</b> es una marca de Kinetic Games. Los entes «estilo Phasmophobia» son una adaptación no oficial de sus tipos de fantasma, con textos propios, a modo de homenaje (el manual de DETV cita el juego como inspiración).</p>
<p><b>Fuentes:</b> Special Elite (Astigmatic), Courier Prime (Quote-Unquote Apps) y VT323 (Peter Hull), con licencia SIL Open Font License.</p>` }
  ]
};

export const AVENTURA = {
  name: "Canción de cuna",
  pages: [
    { name: "Presentación", content: banner("caso") + `
<p><i>Un caso de Ángel Delgado para 2-4 investigadores, incluido en el manual de Dark Explorers TV.</i></p>
<p>El grupo viaja en su vieja furgoneta a <b>Algodonales</b>, una localidad poco poblada. En una casa baja de un conjunto de adosadas a las afueras del pueblo ocurren fenómenos extraños relacionados con la desaparición de <b>Saúl</b>, un niño de seis años. Van a petición de un email desesperado del padre.</p>
<p>La aventura puede tener al final un <b>Giro Chungo™</b>: todo es un montaje orquestado por el padre. Decide antes de empezar si lo usarás.</p>
<p><b>Actores en los compendios:</b> Mister Karussell (Bestiario) y Roberto, Sara, la anciana, la adolescente y el sereno (PNJ). El gadget situacional <i>Tiovivo de juguete</i> está en Gadgets.</p>` },

    { name: "Prólogo (para leer)", content: `
<p><i>Puedes leerlo tal cual o repartir su información en diálogos durante la sesión.</i></p>
<blockquote>
<p>Saúl se levantó de la cama para ir, casi a oscuras, al cuarto de sus padres. La puerta crujió sobre sus goznes.</p>
<p>—Papá, otra vez. Esa música…</p>
<p>Fue la madre quien lo acompañó de vuelta y encendió la luz. —¿Ves? Aquí no hay nadie, Saúl.</p>
<p>—Pero mamá, esto pasa cuando no estáis. Me despierta la música del tiovivo —dijo señalando el juguete del estante—. No es alta, pero suena muy fuerte dentro de mí.</p>
<p>Ella conocía la historia de memoria: del rincón sale un hombre con una capa negra llena de mariposas celestes y azules, con un bastón de puño plateado y un encendedor. Sonríe con los dientes negros y lo invita a subir al tiovivo. La música sube y sube y, cuando el niño intenta esconderse bajo la sábana, el hombre le agarra del hombro.</p>
<p>—Nada de esto es real, Saúl. Solo es una pesadilla. Ahora, a dormir.</p>
<p>—Mamá, está ahí. ¡Detrás de ti! ¡La capa! ¡La música!</p>
<p>Harta, la madre lo metió en la cama, apagó la luz y sujetó el pomo con fuerza mientras su hijo forcejeaba al otro lado, suplicando que le abriera. —¡He dicho que a dormir!</p>
<p>Y los forcejeos cesaron.</p>
<p>Aquel silencio la hizo dudar. Volvió a la puerta. —¿Saúl? ¿Estás bien, hijo?</p>
<p>Al abrir, la envolvió un olor a llama recién extinguida. La cama estaba vacía. Ni debajo, ni en el armario. En el suelo, un broche con forma de mariposa azul.</p>
<p>Mientras el padre giraba sobre sí mismo sin comprender nada, el tiovivo de juguete empezó a girar y a sonar: una melodía de notas agudas y apesadumbradas que, a cada segundo, sonaba más alta… y más lenta.</p>
</blockquote>` },

    { name: "Llegada y entrevistas", content: `
<h2>Los vecinos</h2>
<ul><li><b>La anciana</b> de la misma calle, a dos casas: oye de madrugada una música como de campanilla que sale de la casa.</li>
<li><b>Una adolescente:</b> la madre ha enloquecido; dice que su hijo está en las paredes y a veces las rasca con las uñas para sacarlo.</li>
<li><b>El sereno</b> (sí, en este pueblo aún existen): la semana de la desaparición oyó gritos, una pelea y la voz de un niño llamando a su madre.</li></ul>
<h2>Roberto y Sara</h2>
<p>Roberto, el padre, los recibe en el modesto salón y se ofrece a contestar las preguntas para el canal. Sara, la madre, está en shock, ensimismada en un butacón; sacarle algo exige tiradas de PER o CON y mucho tacto.</p>
<p>Roberto cuenta lo ocurrido (usa el prólogo) y describe la aparición como lo hacía su hijo. Sobre Saúl: tímido y retraído, con fobia a los espacios abiertos y a relacionarse; nunca salía a jugar, solo a veces con una niñera o para visitar a familiares de un pueblo cercano. Por eso tuvieron que mentir a los vecinos, y algunos ni lo conocen.</p>
<h2>Fenómenos desde la desaparición</h2>
<p>Elige algunos o todos (el primero y el tercero son fundamentales):</p>
<ul><li>Llanto y lamentos de Saúl de madrugada.</li><li>Ligeros golpes en las paredes, como si el niño «estuviera» en la casa.</li>
<li>El tiovivo se pone en marcha, sobre todo al atardecer y de noche.</li><li>Un ligero olor a quemado que les despierta (conviene quedarse a dormir).</li>
<li>Los cajoncitos de un mueble se abren solos y dejan ver dientes de leche, chapas, cromos…</li><li>Un xilófono repite la melodía del tiovivo.</li>
<li>Una pizarra o un puzle de letras forma mensajes de Saúl o de Mr. Karussell.</li></ul>
<h2>Gadgets recomendados</h2>
<p>Al ser su primer caso no tienen mucho presupuesto. <b>Básicos:</b> linternas (normal y UV), cámara de vídeo, grabadora, walkie-talkies. <b>Extra:</b> spiritbox, matriz láser o cámara con sensor infrarrojo. Lo que quieran añadir, que lo negocien contigo.</p>` },

    { name: "La habitación de Saúl", content: `
<p>Toda la investigación se centra en el dormitorio: una habitación cuadrada de unos 12 m², con puerta al pasillo y una ventana a un apacible patio interior. Contiene:</p>
<ul><li>Una cama.</li>
<li>Un par de estantes con muñecos, peluches, coches, un xilófono, rompecabezas y el <b>tiovivo de juguete</b>: una caja de música de madera. Al girar la rueda de caballitos y soltarla, da vueltas y deja escapar una música llena de melancolía. Roberto lo compró en un anticuario; su origen es desconocido.</li>
<li>Una pizarra o puzle de letras con el que el niño podría formar mensajes: «Huid», «Ayudadme», «Échame salmorejo»… (es un niño muy andaluz y en el más allá sigue teniendo sus caprichos).</li>
<li>Una pequeña biblioteca con cuentos, cómics, un álbum de cromos y clásicos ilustrados.</li>
<li>Un armario, una cómoda de cinco cajones y un escritorio con lápices de colores, cuadernos y una silla.</li></ul>
<p>Pide tiradas de CUE, PER y CON cuando lo creas oportuno. Tras la entrevista quizá quieran echar un vistazo antes de que anochezca; Roberto y Sara les aconsejarán volver de noche para grabar.</p>
<p>Mr. Karussell solo se manifiesta de noche y a oscuras, según lo que hagan los investigadores con el contenido de la habitación. Establece pérdidas de PV y EM en cada fase según las pruebas y los gadgets que usen.</p>
<h2>Fases</h2>
<p><b>Aturdimiento:</b> letargo y expectación. Inspeccionan y prueban gadgets con poco éxito. Juega con los silencios o con una nota aguda de un piano de juguete.</p>
<p><b>Alerta:</b> fenómenos no letales: olor a quemado, la nana del tiovivo antes de la aparición, la sombra de una capa en la pared.</p>
<p><b>Caza:</b> todos los juguetes que pueden sonar suenan, imitando la nana o cada uno con su melodía, como antesala de la aparición. Tiradas para no perder los últimos puntos de EM. Escenas de gran dramatismo (no recomendables si usarás el Giro Chungo™): la habitación se convierte en el tiovivo de Mr. Karussell con todos dentro, cada uno en un caballo, junto a niños perdidos y Saúl. Mandíbulas desencajadas, llanto de sangre, cuerpos carbonizados, envejecimiento repentino… O uno o dos investigadores viajan solos a la dimensión del tiovivo, en un silencio roto solo por el chasquido del encendedor o el bastón que se acerca.</p>
<p>El final puede ir de la liberación de Saúl a la pérdida irremediable de un investigador. Nada está preestablecido: aplica la lógica según el uso de los gadgets y las acciones del fantasma y del grupo.</p>` },

    { name: "Lo que está ocurriendo", content: `
<p>Mr. Karussell ha llevado a Saúl a una dimensión propia donde solo existe su viejo tiovivo, y lo tiene dando vueltas sobre un caballo de aspecto enfurecido (junto a otros niños, si quieres). Para devolverlo a su familia, los investigadores deben vencer al fantasma cuando aparezca.</p>
<h2>Cómo hacerlo aparecer</h2>
<ul><li>Que alguien duerma en el dormitorio haciéndose pasar por un niño y rememore momentos en tiovivos y atracciones (prueba de PER).</li>
<li>A oscuras, poner en marcha el carrusel varias veces y dar vueltas a su alrededor (prueba de CON).</li>
<li>Invocarlo varias veces por su nombre, real o fantasmal. Hace falta haber investigado el tiovivo y los accidentes en carruseles: la noticia del accidente de Gilberto lleva a otra de los años 70 sobre la desaparición de una niña. En la foto del periódico aparece el tiovivo de juguete en un estante, y el texto menciona a un tal Mr. Karussell.</li></ul>
<h2>Debilidad</h2>
<p>Se le vence si alguien conoce la letra o el título de la nana del tiovivo y la canta con el sentimiento con que se le cantaría a un hijo. Elige una nana real para enriquecer la sesión.</p>
<p>Ficha completa: <b>Mister Karussell</b> en el compendio Bestiario.</p>` },

    { name: "El Giro Chungo™", content: `
<p><i>Giro creado por Jesús Muñoz para las aventuras de Vieja Escuela de perversod20.</i> Usa todos estos puntos, solo algunos o cámbialos (por ejemplo, que sea la madre quien monta el fraude). En la ficha de Mr. Karussell, marca <b>Es un fraude</b>.</p>
<ul><li><b>El origen:</b> el matrimonio nunca tuvo un hijo. Ante la imposibilidad de Roberto de tener descendencia, el estado mental de Sara empeoró hasta imaginar a Saúl. Por consejo de un psicólogo, Roberto «creó» a Saúl: su dormitorio, su rutina…</li>
<li><b>El niño no existe.</b> Sara pone su voz, «lo ve», juega con él y le pone la comida (que Roberto recoge luego). A los vecinos les dicen que está con el otro progenitor, con familiares o en un colegio de otro pueblo, que es muy tímido y está enfermo.</li>
<li><b>El montaje:</b> Roberto es Mr. Karussell. Tiene la capa y el disfraz completo en su armario, deja los broches y ha preparado el tiovivo para ponerlo en marcha con mando a distancia o temporizador (descubrirlo: PER con desventaja, a tu criterio).</li>
<li><b>El porqué:</b> intentaba que Sara olvidara a Saúl y montó la desaparición para convencerla de que no volvería, pero ella empeoró. Al conocer al grupo de YouVideo pensó que podrían dar carpetazo al asunto para que ella mejorase… o que podría sacar fama (¿y dinero?) del montaje.</li></ul>
<h2>Posibles finales</h2>
<ul><li>Descubren el fraude y lo hacen público en el canal, lo denuncian, paran la emisión… o lo camuflan.</li>
<li>No lo descubren, pero ruedan tan buen material que nadie se da cuenta; o el programa fracasa porque el fraude se destapa fácilmente.</li></ul>` }
  ]
};
