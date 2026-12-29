// Qué capturas hace tools/capturas/capturar.mjs para el README.
export default {
  carpeta: "docs/capturas",
  formato: "webp",
  async capturas({ crear, pintar, leerCarpeta }) {
    const primero = (pack, f = () => true) => leerCarpeta(`packs-src/${pack}`).find(f);
    const investigador = await crear("Actor", primero("investigadores"));
    const fantasma = await crear("Actor", primero("entes"));
    const canal = await crear("Actor", primero("canales"));
    const testigo = await crear("Actor", primero("pnj"));
    const gadget = await crear("Item", primero("gadgets"));
    return [
      { nombre: "investigador", html: await pintar(investigador) },
      { nombre: "fantasma", html: await pintar(fantasma) },
      { nombre: "canal", html: await pintar(canal) },
      { nombre: "testigo-y-gadget", html: (await pintar(testigo)) + (await pintar(gadget)) }
    ];
  }
};
