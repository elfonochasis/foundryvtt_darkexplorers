const j=require("@iconify-json/game-icons/icons.json");
const fs=require("fs");const out=require("path").join(__dirname,"..","icons");
const body=n=>{const i=j.icons[n];if(!i)throw new Error("missing "+n);return i.body;};
// item icons: dark vignette background + coloured glyph
function item(file,name,color,bg="#0c100d"){
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs><radialGradient id="g" cx="50%" cy="45%" r="70%"><stop offset="0" stop-color="#26302a"/><stop offset="1" stop-color="${bg}"/></radialGradient></defs><rect width="512" height="512" rx="36" fill="url(#g)"/><rect x="10" y="10" width="492" height="492" rx="30" fill="none" stroke="${color}" stroke-opacity=".35" stroke-width="6"/><g transform="translate(64 64) scale(.75)" color="${color}" style="color:${color}">${body(name).replace(/currentColor/g,color)}</g></svg>`;
 fs.writeFileSync(`${out}/items/${file}.svg`,svg);}
function ui(file,name){fs.writeFileSync(`${out}/ui/${file}.svg`,`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${body(name).replace(/currentColor/g,"#fff")}</svg>`);}
const G="#a8f0a0",V="#c7a2ff",A="#f2c35b",R="#ff5a4e",P="#e9dcc0",C="#8fd3ff";
const gadgets={linterna:"flashlight",camara:"video-camera",walkie:"walkie-talkie",emf:"radar-sweep",grabadora:"audio-cassette",libro:"black-book",drb:"traffic-lights-green",spiritbox:"pocket-radio",eterofono:"sound-waves",termometro:"thermometer-cold",termografica:"heat-haze",sls:"body-balance",sensor_sonido:"sound-on",sensor_movimiento:"movement-sensor",matriz_laser:"laser-sparks",muneco:"bear-face",mel:"radar-dish",zenner:"card-random",camara_ir:"cctv-camera",barras:"glowing-artifact",varillas:"water-diviner-stick",gafas_nv:"night-vision",multireceptor:"laptop",ouija:"pentacle",vudu:"voodoo-doll",inscripciones:"rune-stone",tiovivo:"carousel"};
for(const[k,v]of Object.entries(gadgets))item("gadget-"+k,v,G);
item("gadget-linterna_uv","flashlight",V);
const arq={geek:"processor",escritor:"quill-ink",reportera:"microphone",sensitivo:"third-eye",esceptica:"microscope",conspiranoico:"ufo"};
for(const[k,v]of Object.entries(arq))item("arq-"+k,v,P);
const car={rapido:"sprint",solitario:"person",ciego:"blindfold",grupo:"three-friends",sensitivos:"psychic-waves",tecnologia:"unplugged",oscuridad:"moon",sordo:"hearing-disabled",luz:"sun",lento:"snail",mudo:"silenced",ruidoso:"speaker"};
for(const[k,v]of Object.entries(car))item("car-"+k,v,V);
const pr={psicoquinesis:["glowing-hands",R],escritura:["quill",R],tci:["radio-tower",A],marcas:["footprint",A],electricas:["electric",A],orbes:["ball-glow",R],raps:["screaming",A],dermografias:["triple-scratches",R],temperatura:["thermometer-cold",R],fantasmogenesis:["ghost",R],posesion:["evil-eyes",R],combustion:["burning-embers",R]};
for(const[k,[v,c]]of Object.entries(pr))item("prueba-"+k,v,c);
item("tipo-investigador","person",P);item("tipo-fantasma","spectre",V);item("tipo-pnj","person",C);item("tipo-canal","film-projector",R);
item("tabla","rolling-dices",A);item("macro-pde","tension-snowflake",C);item("macro-dado","perspective-dice-six-faces-random",G);item("macro-fx","electrical-crescent",V);item("macro-canal","film-projector",R);item("macro-caso","crime-scene-tape",A);
const uis={pde:"tension-snowflake",dado:"perspective-dice-six-faces-random",d1:"dice-six-faces-one",d2:"dice-six-faces-two",d3:"dice-six-faces-three",d4:"dice-six-faces-four",d5:"dice-six-faces-five",d6:"dice-six-faces-six",corazon:"heart-beats",cerebro:"brain",fantasma:"spectre",ghost:"ghost",cinta:"crime-scene-tape",sello:"stamper",cancel:"cancel",power:"power-button",mano:"hand",bateria:"battery-75",roto:"cracked-glass",play:"play-button",subir:"cloud-upload",ojo:"eyeball",inconsciente:"knocked-out-stars",panico:"screaming",muerto:"tombstone",poseido:"evil-eyes",escondido:"hidden",aislado:"person",herido:"hand-bandage",asustado:"terror",luz:"light-bulb",rayo:"electrical-crescent",nieve:"snowflake-2",ola:"sound-waves",radar:"radar-sweep",calavera:"death-skull",camara:"video-camera",rec:"film-spool",chat:"stabbed-note",ventaja:"dice-fire",lupa:"magnifying-glass",pluma:"quill-ink",tv:"tv",carpeta:"open-folder",archivo:"files",huida:"run",caza:"hunter-eyes",dormido:"night-sleep",alerta:"bolt-eye"};
for(const[k,v]of Object.entries(uis))ui(k,v);
console.log("ok");
const GH={compana:["hooded-figure","#9fb4ff"],duende:["spark-spirit","#ffb627"],nina:["floating-ghost","#e8e8ff"],fraile:["hood","#c7a2ff"],lavandera:["water-drop","#7fd8ff"],inquilino:["spectre","#ff8a5c"],novia:["drowning","#8fe3d0"],karussell:["carousel","#ff5a4e"],fraude:["cracked-mask","#f2c35b"],generico:["haunting","#c7a2ff"]};
for(const[k,[v,c]]of Object.entries(GH))item("ghost-"+k,v,c);
item("tipo-pnj-testigo","person","#8fd3ff");
// --- v1.1: equipo y pruebas estilo Phasmophobia, entes y UI extra
const G2={dots:"star-satellites",foto:"photo-camera",parabolico:"satellite-communication",crucifijo:"crucifix",sal:"salt-shaker",incienso:"incense",pastillas:"medicine-pills",vela:"candle-light",mechero:"lighter",headcam:"astronaut-helmet",tripode:"film-projector"};
for(const[k,v]of Object.entries(G2))item("gadget-"+k,v,G);
item("prueba-emf5","radar-sweep",A);item("prueba-dots","star-satellites",R);
item("tipo-evento","haunting",V);
const PH=require("path");
import("./content/content-phasmo.mjs").then(m=>{for(const g of m.PHASMO)item("phasmo-"+g.key,g.icon,g.color);
 ui("rec","film-spool");ui("ojo","eyeball");ui("susurro","sound-waves");console.log("phasmo icons",m.PHASMO.length);});
