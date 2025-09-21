// ====== Selección de nodos ======
const audio = document.querySelector("audio");
const lyricsBox = document.getElementById("lyrics");

// ====== LETRAS (tu texto segmentado y con tiempos) ======
var lyricsData = [
  { text: "Todo por ti", time: 13 },
  { text: "Ya han pasado varios días sin tu llamada.", time: 18 },
  { text: "¿Sabes que mi cumpleaños es pronto?", time: 23 },
  { text: "El tiempo sigue pasando sin darme cuenta.", time: 28 },
  { text: "Y yo, más que enojo, estoy preocupada.", time: 37 },
  { text: "Fui sin rumbo hacia tu callejón y te vi sonriendo, algo que no esperaba.", time: 42 },
  { text: "La verdad es que me preocupé mucho.", time: 55 },
  { text: "No tengo nada que darte.", time: 61 },
  { text: "Aunque me falte mucho y no tenga nada, ¿me aceptarías tal como soy?", time: 65 },

  { text: "Por ti, solo por ti, no puedo darte todo en el mundo,", time: 74 },
  { text: "pero te prometo solo a ti, que voy a ser la persona que es solo para ti.", time: 84 },
  { text: "solo para ti, solo quiero ser para ti", time: 92 },
  { text: "Solo tienes que quedarte a mi lado, tal como eres ahora.", time: 98 },
  { text: "Si volviera a nacer, te miraría solo a ti para siempre.", time: 104 },

  { text: "No lo sé, pero fue un poco difícil.", time: 118 },
  { text: "¿Soy la persona adecuada para ti?", time: 123 },
  { text: "Aunque no fuera yo, sino otra persona, ahora quiero dejar ir esos pensamientos.", time: 128 },

  { text: "Por ti, solo por ti, no puedo darte todo en el mundo,", time: 139 },
  { text: "pero te prometo solo a ti, que voy a ser la persona que es solo para ti.", time: 149 },
  { text: "solo para ti, solo quiero ser para ti", time: 157 },
  { text: "Solo tienes que quedarte a mi lado, tal como eres ahora.", time: 162 },
  { text: "Si volviera a nacer, te miraría solo a ti para siempre.", time: 168 },

  { text: "Quiero que te quedes en mi pequeño corazón,", time: 177 },
  { text: "Quiero llenarlo de ti", time: 181 },
  { text: "Incluso si quedo atrapada allí para siempre, podría ser feliz.", time: 185 },

  { text: "Por ti, solo por ti.", time: 196 },
  { text: "No puedo darte todo en el mundo,", time: 203 },
  { text: "pero te prometo solo a ti, que voy a ser la persona que es solo para ti.", time: 209 },
  { text: "solo para ti, solo quiero ser para ti", time: 217 },
  { text: "Solo quédate a mi lado, tal como eres ahora.", time: 221 },
  { text: "Si volviera a nacer, te miraría solo a ti para siempre!.", time: 228 },
];

// ====== Config (sin duración fija) ======
const FADE_IN  = 0.35;   // seg para aparecer
const FADE_OUT = 0.30;   // seg para desvanecer justo antes de la siguiente línea
const EPS      = 1e-3;

// ====== Estado ======
let sorted = lyricsData.slice().sort((a,b)=>a.time-b.time);
let currentIndex = -1;
let rafId = null;

// ====== Helpers ======
function setOpacity(el, v){
  if (!el) return;
  el.style.opacity = String(Math.max(0, Math.min(1, v)));
}

// Devuelve i tal que sorted[i].time <= now < sorted[i+1].time
function activeIndex(now){
  if (!sorted.length) return -1;
  if (now < sorted[0].time) return -1;
  // Lista corta: lineal está bien; si quieres, reemplaza por binaria
  for (let i = 0; i < sorted.length; i++){
    const start = sorted[i].time;
    const next  = (i < sorted.length - 1) ? sorted[i+1].time : Infinity;
    if (now >= start && now < next) return i;
  }
  return sorted.length - 1;
}

function tick(){
  if (!audio || !lyricsBox) return;
  const now = audio.currentTime || 0;
  const idx = activeIndex(now);

  if (idx === -1){
    // Todavía no empieza ninguna línea
    if (currentIndex !== -1){
      currentIndex = -1;
      lyricsBox.textContent = "";
    }
    setOpacity(lyricsBox, 0);
  } else {
    const line = sorted[idx];
    const nextStart = (idx < sorted.length - 1)
      ? sorted[idx+1].time
      : (audio.duration || Infinity);

    // Cambiar texto solo cuando cambia la línea
    if (currentIndex !== idx){
      currentIndex = idx;
      lyricsBox.textContent = line.text;
    }

    // Fade-in desde el inicio de la línea
    const aIn = Math.max(0, Math.min(1, (now - line.time) / FADE_IN));

    // Fade-out corto justo antes de la próxima línea
    let aOut = 1;
    const timeToNext = nextStart - now;
    if (timeToNext <= FADE_OUT + EPS){
      aOut = Math.max(0, Math.min(1, timeToNext / FADE_OUT));
    }

    setOpacity(lyricsBox, Math.min(aIn, aOut));
  }

  rafId = requestAnimationFrame(tick);
}

function startSync(){
  if (!audio) return;
  setOpacity(lyricsBox, 0);
  if (rafId) cancelAnimationFrame(rafId);
  rafId = requestAnimationFrame(tick);
}

// ====== Arranque ======
if (audio){
  if (!audio.paused || audio.readyState >= 2) startSync();
  audio.addEventListener("play",   startSync);
  audio.addEventListener("seeked", ()=> { currentIndex = -1; });
  audio.addEventListener("ended",  ()=> { currentIndex = -1; lyricsBox.textContent=""; setOpacity(lyricsBox,0); });
  audio.addEventListener("timeupdate", ()=> { if(!rafId) rafId = requestAnimationFrame(tick); });
}
