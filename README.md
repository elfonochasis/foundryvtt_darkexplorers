[![ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/B0B83H7BQ)

# Dark Explorers TV (DETV) para Foundry VTT

> **No oficial.** Sistema hecho por un aficionado, sin relación con la editorial. *Dark Explorers TV* y sus textos pertenecen a sus autores y editoriales; para jugar necesitas los manuales originales. El sistema lo recuerda al iniciar un mundo.

[![Última versión](https://img.shields.io/github/v/release/elfonochasis/foundryvtt_darkexplorers?label=versi%C3%B3n)](https://github.com/elfonochasis/foundryvtt_darkexplorers/releases/latest)
![Foundry v13–v14](https://img.shields.io/badge/Foundry-v13%20%E2%80%93%20v14-orange)
[![Descargas](https://img.shields.io/github/downloads/elfonochasis/foundryvtt_darkexplorers/total?label=descargas)](https://github.com/elfonochasis/foundryvtt_darkexplorers/releases)

Sistema **no oficial** para jugar a *Dark Explorers TV*, el juego narrativo de terror paranormal de **Jesús Muñoz / perversod20** ([perversod20.cc/darkexplorers](https://perversod20.cc/darkexplorers)). Estética de expediente policial y cámara de visión nocturna, a medio camino entre Phasmophobia y Expediente Warren.

## Capturas

<p align="center"><img src="docs/capturas/investigador.webp" alt="Expediente de investigador: PV como electrocardiograma y EM como medidor EMF" width="720"></p>
<p align="center"><img src="docs/capturas/fantasma.webp" alt="Expediente clasificado del fantasma" width="440"> <img src="docs/capturas/canal.webp" alt="Canal de YouVideo con suscriptores y diario del caso" width="440"></p>
<p align="center"><img src="docs/capturas/testigo-y-gadget.webp" alt="Ficha de testigo y de gadget" width="720"></p>

## Instalación

En Foundry VTT **v13 o v14** (verificado con 14.371): *Configuración → Sistemas de juego → Instalar sistema*. Pega esta URL en **URL del manifiesto**:

```
https://github.com/elfonochasis/foundryvtt_darkexplorers/releases/latest/download/system.json
```

Cada cambio publicado en `main` genera automáticamente una versión nueva, así que Foundry ofrecerá la actualización desde la lista de sistemas.

La [wiki](https://github.com/elfonochasis/foundryvtt_darkexplorers/wiki) explica cómo se usa el sistema en Foundry: la hoja, las tiradas, las herramientas del director y los ajustes.

## Reglas del manual y extras activables

Por defecto el sistema juega con las **reglas del manual**. Todo lo añadido se activa o desactiva en *Configurar ajustes → Dark Explorers TV → Configurar reglas y extras*:

- **Reglas del manual (opciones):** reparto inicial de PdE, tirada al usar gadgets, mitigar con PdE, metas intermedias y sumar el atributo al dado.
- **Reglas adicionales:** modo Phasmophobia, consumibles con usos, recuperar EM durante el caso y lecturas de dispositivos decididas por el productor.
- **Herramientas y ambientación:** efectos ambientales, caza interactiva, reloj REC, chat del directo (simulado, Twitch o mixto), eventos paranormales, herramientas del productor y recordatorios de actividad.

Todos los entes (el bestiario original y los 30 de estilo Phasmophobia) funcionan con ambas reglas. Cada prueba indica si cuenta con las reglas del manual, con el modo Phasmophobia o con las dos.

## Qué incluye

**Fichas**
- **Investigador:** atributos en etiquetas de evidencia, PV como electrocardiograma, EM como medidor EMF, rasgos del arquetipo que se invocan en el chat, y equipo con límites según el nivel del canal y usos de los consumibles.
- **Fantasma:** fases (aturdimiento, alerta y caza), nivel de actividad, filtros de cámara (térmica y nocturna) y plantillas de 30 entes al estilo Phasmophobia.
  - Muestra el umbral de caza frente a la EM media del grupo y las pruebas obtenidas con su recuento de suscriptores.
  - La sala de control incluye caza interactiva, pérdida colectiva de EM, eventos aleatorios y efectos para toda la mesa.
- **Canal de YouVideo:** contador de suscriptores, progreso a afiliado y partner, metas intermedias y diario compartido de pruebas.
  - El diario deduce automáticamente los **entes compatibles** y permite marcar la hipótesis del grupo.
  - Al publicar el episodio se calculan los suscriptores, incluido el bonus por identificar al ente.
- **PNJ / Testigo** y fichas de objeto: gadget, arquetipo, característica y prueba.

**Reglas automatizadas:**
- Tiradas 1d6 con pifia y crítico, ventaja y desventaja, y tiradas enfrentadas.
- PV y EM derivados, pérdida de EM que se puede mitigar con PdE, tabla de pánico e inconsciencia.
- Encuentros en fase de caza y fantasmas aleatorios.
- Puntos de Escalofrío compartidos en un panel sincronizado, y cambio de fase gastando PdE.

**Gadgets controlados por el productor:**
- Cuando un jugador usa un dispositivo, la lectura queda pendiente hasta que el productor la activa desde el chat: EMF de 1 a 5, temperatura, LEDs, voces, capturas de cámara o reacciones de sensores.
- Desde la misma tarjeta, el productor puede registrar la prueba, pasar un PdE al grupo y anotarla en el diario.
- Los dispositivos se pueden **desplegar** en una ubicación; el productor los ve en su Sala de control y provoca lecturas cuando quiere.
- El dispositivo de respuesta binaria y las varillas tienen LEDs de SÍ y NO que enciende el productor.
- El productor revela desde el chat lo que registran la grabadora, el spiritbox, el libro de escritura automática y el termómetro.
- Consumibles con usos: sal, crucifijo, incienso, pastillas, cámara de fotos y velas.

**Para la mesa:**
- **Sala de control del productor:** PV y EM del grupo, susurros privados con efecto solo en la pantalla de un jugador, fases y actividad de los entes, dispositivos desplegados y todas las herramientas.
- **Caza interactiva:** alerta con cuenta atrás, latidos y opciones para cada jugador.
- **Reloj REC** visible para todos.
- **Chat del directo:** público simulado muy variado (saludos, preguntas, consejos, sustos, humor, suscripciones, donaciones, incursiones) que reacciona a lo que pasa, el **chat real de tu canal de Twitch** (lectura anónima, con emotes) o ambos. Los comandos del público (`!luces`, `!golpe`, `!frio`…) llegan al productor como propuesta.
- Efectos sincronizados con sonido sintetizado: parpadeo, interferencia, escalofrío, golpe, EMF y caza. Hay un modo suave para la fotosensibilidad.
- Atajos de teclado y colores de dados para *Dice So Nice*.

**Compendios:**
- Manual de referencia y **Guía del productor y configuración** (qué automatiza el sistema, cada opción explicada, dispositivos, sala de control, caza, directo y Twitch, atajos y preguntas frecuentes).
- El caso «Canción de cuna».
- Contenido de juego: 6 arquetipos, 39 gadgets, 12 características y 14 pruebas.
- Personajes: 6 investigadores pregenerados, 5 PNJ y 2 canales.
- Fantasmas: bestiario con Mr. Karussell y 8 expedientes originales, más 30 entes al estilo Phasmophobia.
- 13 tablas aleatorias y 24 macros.

## Traducir

Todo el texto del sistema está en `lang/es.json`. Para traducirlo, copia ese archivo como `lang/xx.json` (con el código del idioma), traduce los textos sin tocar las claves ni lo que va entre llaves, como `{nombre}`, y añádelo a `languages` en `system.json`. Los pasos y detalles están en la [wiki](https://github.com/elfonochasis/foundryvtt_darkexplorers/wiki/Traducir). Las traducciones son bienvenidas como *pull request*.

## Soporte y otros sistemas

Dentro de Foundry, en **Configurar ajustes → Dark Explorers TV (DETV) → Soporte y otros sistemas** o con los botones de la sección **Soporte y comunidad** de la pestaña de ajustes, tienes:

- **Informar de un error:** abre una [incidencia en GitHub](https://github.com/elfonochasis/foundryvtt_darkexplorers/issues) o un correo a [elfonochasis@gmail.com](mailto:elfonochasis@gmail.com) con el diagnóstico ya rellenado (versiones, módulos activos y últimos errores de la consola). También puedes copiarlo para pegarlo donde quieras.
- **Más sistemas y módulos:** el catálogo del [recopilatorio](https://github.com/elfonochasis/recopilatorio_foundryvtt), con lo que ya usas marcado, aviso cuando hay una versión nueva y el manifiesto de cada uno listo para copiar.
- **Apoyar el proyecto** en [Ko-fi](https://ko-fi.com/elfonochasis): todo esto se hace en ratos libres y es gratis.

## Desarrollo

```bash
npm install
npm run icons    # regenera los iconos SVG desde game-icons.net (solo si cambias tools/icons.cjs)
npm run build    # genera packs-src/ y compila los compendios en packs/, y lanza las comprobaciones
```

El contenido de los compendios vive en `tools/content/` y en `module/data/phasmo.mjs`; `packs/` y `packs-src/` se generan y no se versionan. Para probar en local, enlaza la carpeta del repositorio como `Data/systems/dark-explorers` tras ejecutar `npm run build`.

La acción `.github/workflows/release.yml` compila, comprueba, numera la versión como `MAJOR.MINOR.<nº de ejecución>` y publica una release con `system.json` y `dark-explorers.zip`. Para cambiar de serie (por ejemplo, a 1.2.x), edita `version` en `system.json`.

Las capturas de `docs/capturas` se generan sin Foundry, con las plantillas reales y los datos de los compendios: `npm install --no-save handlebars jsdom playwright` y `node tools/capturas/capturar.mjs` (Chrome o Chromium; ruta en `CHROME` si no se encuentra). Qué se captura está en `tools/capturas/capturas.config.mjs`.

## Licencia y créditos

- Juego original: *Dark Explorers TV* © Jesús Muñoz (perversod20), licencia **CC BY-NC-SA 4.0**. «Canción de cuna», de Ángel Delgado Rodríguez. Las ilustraciones proceden del manual (stock de pexels.com).
- Esta adaptación se distribuye bajo la misma licencia **CC BY-NC-SA 4.0**.
- *Phasmophobia* es una marca de Kinetic Games. Los entes «estilo Phasmophobia» son una adaptación no oficial con textos propios.
- Iconos: [game-icons.net](https://game-icons.net) (Lorc, Delapouite y otros), CC BY 3.0, recoloreados.
- Fuentes: Special Elite, Courier Prime y VT323 (SIL OFL 1.1).
