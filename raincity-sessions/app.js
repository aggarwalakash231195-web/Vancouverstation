/* ===========================================================
   RAINCITY SESSIONS — app logic
   =========================================================== */

/* YouTube's player talks to the page over postMessage, which needs a real
   http(s) origin — opened as a bare file:// page that handshake is refused
   outright and nothing will ever play. Catch it immediately rather than
   letting it look like a silent, unexplained hang. */
if (location.protocol === 'file:'){
  const hint = document.getElementById('apiBlockedHint');
  hint.innerHTML = "You're opening this file directly (<code>file://</code>), " +
    "which blocks YouTube's player from talking to the page. Serve it from a local " +
    "server instead: run <code>python3 -m http.server 8000</code> in this folder, " +
    "then open <code>http://localhost:8000</code>.";
  hint.classList.add('show');
}

/* ---------------- decorative scene generation ---------------- */
(function generateStars(){
  const box = document.getElementById('stars');
  let html = '';
  for (let i = 0; i < 90; i++){
    const x = Math.random()*100, y = Math.random()*70, d = (Math.random()*3+2).toFixed(2), delay = (Math.random()*4).toFixed(2);
    html += `<span style="left:${x}%;top:${y}%;animation-duration:${d}s;animation-delay:${delay}s;"></span>`;
  }
  box.innerHTML = html;
})();

(function generateBuildings(){
  const g = document.getElementById('buildings');
  let html = '';
  let x = 260;
  while (x < 1440){
    if (x > 720 && x < 900){ x += 40; continue; } // leave room for Harbour Centre tower
    if (x > 1120 && x < 1300){ x += 40; continue; } // leave room for Science World
    const w = 22 + Math.random()*30;
    const h = 40 + Math.random()*110;
    const y = 180 - h;
    html += `<rect x="${x}" y="${y}" width="${w}" height="${h}"></rect>`;
    // windows
    const cols = Math.max(1, Math.floor(w/9));
    const rows = Math.max(1, Math.floor(h/12));
    for (let r=0;r<rows;r++){
      for (let c=0;c<cols;c++){
        if (Math.random() < 0.55){
          html += `<rect class="window" x="${x+3+c*9}" y="${y+4+r*12}" width="3" height="4"></rect>`;
        }
      }
    }
    x += w + (8 + Math.random()*10);
  }
  g.innerHTML = html;
})();

/* ---------------- rotating hero photo ---------------- */
const HERO_PHOTOS = [
  { url:'https://upload.wikimedia.org/wikipedia/commons/thumb/9/97/Vancouver_at_Sunset_2005.jpg/1280px-Vancouver_at_Sunset_2005.jpg',
    alt:'Vancouver skyline at sunset with the North Shore Mountains and ocean',
    line:'Where the Coast Mountains meet the Pacific',
    credit:'Alan Bruce · CC BY 2.0, via Wikimedia Commons' },
  { url:'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a6/Kitsilano_Beach_with_the_West_End%2C_Stanley_Park_and_the_North_Shore_Mountains_in_the_distance.jpg/1280px-Kitsilano_Beach_with_the_West_End%2C_Stanley_Park_and_the_North_Shore_Mountains_in_the_distance.jpg',
    alt:'Kitsilano Beach with the North Shore Mountains across the water',
    line:'Kitsilano Beach, mountains across the water',
    credit:'Flying Penguin · CC BY-SA 3.0, via Wikimedia Commons' },
  { url:'https://upload.wikimedia.org/wikipedia/commons/thumb/a/af/Deep-Cove-3.jpg/1280px-Deep-Cove-3.jpg',
    alt:'Deep Cove tucked into Indian Arm, North Vancouver',
    line:'Deep Cove, tucked into Indian Arm',
    credit:'mmmmngai · CC BY-SA 2.0, via Wikimedia Commons' },
  { url:'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fb/Vancouver_%28BC%2C_Canada%29%2C_English_Bay_Beach_--_2022_--_1941.jpg/1280px-Vancouver_%28BC%2C_Canada%29%2C_English_Bay_Beach_--_2022_--_1941.jpg',
    alt:'English Bay Beach in summer',
    line:"English Bay, downtown's summer shoreline",
    credit:'Dietmar Rabich · CC BY-SA 4.0, via Wikimedia Commons' },
  { url:'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5d/Queen_Elizabeth_Park_in_autumn_2017.jpg/1280px-Queen_Elizabeth_Park_in_autumn_2017.jpg',
    alt:'Queen Elizabeth Park in autumn',
    line:'Queen Elizabeth Park, come fall',
    credit:'Analise Zocher · CC BY 2.0, via Wikimedia Commons' },
  { url:'https://upload.wikimedia.org/wikipedia/commons/thumb/5/54/Grouse_Mountain_in_Winter_-_Flickr_-_Jaykhuang.jpg/1280px-Grouse_Mountain_in_Winter_-_Flickr_-_Jaykhuang.jpg',
    alt:'Grouse Mountain covered in snow above Vancouver',
    line:'Grouse Mountain, snowbound above the city',
    credit:'Jay Huang · CC BY 2.0, via Wikimedia Commons' },
  { url:'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f9/Vancouver_banner_Lions_gate_bridge_sunset.jpg/1280px-Vancouver_banner_Lions_gate_bridge_sunset.jpg',
    alt:'Lions Gate Bridge at sunset',
    line:'Lions Gate Bridge at golden hour',
    credit:'Shaundd · CC BY-SA 3.0, via Wikimedia Commons' },
];

(function initHeroRotator(){
  let front = document.getElementById('heroImgA');
  let back = document.getElementById('heroImgB');
  const heroLine = document.getElementById('heroLine');
  const heroCredit = document.getElementById('heroCredit');
  const dotsBox = document.getElementById('heroDots');
  let index = 0;
  let timer = null;

  dotsBox.innerHTML = HERO_PHOTOS.map((_, i) => `<span data-i="${i}"></span>`).join('');
  const dots = [...dotsBox.querySelectorAll('span')];

  function updateDots(){
    dots.forEach((d, i) => d.classList.toggle('active', i === index));
  }

  function goTo(i){
    index = i;
    const info = HERO_PHOTOS[index];
    back.onload = () => {
      back.classList.add('active');
      front.classList.remove('active');
      heroLine.textContent = info.line;
      heroCredit.textContent = info.credit;
      const tmp = front; front = back; back = tmp;
    };
    back.alt = info.alt;
    back.src = info.url;
    updateDots();
  }

  function restart(){
    clearInterval(timer);
    timer = setInterval(() => goTo((index + 1) % HERO_PHOTOS.length), 7000);
  }

  dotsBox.addEventListener('click', e => {
    const dot = e.target.closest('span');
    if (!dot) return;
    goTo(parseInt(dot.dataset.i, 10));
    restart();
  });

  updateDots();
  restart();
})();

/* ---------------- postcard gallery: single row, drifting sideways on a loop ---------------- */
const POSTCARDS = [
  { url:'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a6/Kitsilano_Beach_with_the_West_End%2C_Stanley_Park_and_the_North_Shore_Mountains_in_the_distance.jpg/1280px-Kitsilano_Beach_with_the_West_End%2C_Stanley_Park_and_the_North_Shore_Mountains_in_the_distance.jpg',
    alt:'Kitsilano Beach with the North Shore Mountains in the distance', caption:'Kitsilano Beach', credit:'Flying Penguin · CC BY-SA 3.0' },
  { url:'https://upload.wikimedia.org/wikipedia/commons/thumb/a/af/Deep-Cove-3.jpg/1280px-Deep-Cove-3.jpg',
    alt:'Deep Cove and Indian Arm, North Vancouver', caption:'Deep Cove, Indian Arm', credit:'mmmmngai · CC BY-SA 2.0' },
  { url:'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1b/Vancouver_%28BC%2C_Canada%29%2C_Stanley_Park%2C_Totem_poles_--_2022_--_2026.jpg/1280px-Vancouver_%28BC%2C_Canada%29%2C_Stanley_Park%2C_Totem_poles_--_2022_--_2026.jpg',
    alt:'Totem poles at Brockton Point, Stanley Park', caption:'Totem Poles, Stanley Park', credit:'Dietmar Rabich · CC BY-SA 4.0' },
  { url:'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f9/Vancouver_banner_Lions_gate_bridge_sunset.jpg/1280px-Vancouver_banner_Lions_gate_bridge_sunset.jpg',
    alt:'Lions Gate Bridge at sunset', caption:'Lions Gate Bridge', credit:'Shaundd · CC BY-SA 3.0' },
  { url:'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5f/Cherry_Blossom_%2C_Stanley_Park_Vancouver%2C_Canada.JPG/1280px-Cherry_Blossom_%2C_Stanley_Park_Vancouver%2C_Canada.JPG',
    alt:'Cherry blossoms in Stanley Park', caption:'Stanley Park, blossoms', credit:'Soheila H Jafari · CC BY-SA 4.0' },
  { url:'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fb/Vancouver_%28BC%2C_Canada%29%2C_English_Bay_Beach_--_2022_--_1941.jpg/1280px-Vancouver_%28BC%2C_Canada%29%2C_English_Bay_Beach_--_2022_--_1941.jpg',
    alt:'English Bay Beach in summer', caption:'English Bay Beach', credit:'Dietmar Rabich · CC BY-SA 4.0' },
  { url:'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5d/Queen_Elizabeth_Park_in_autumn_2017.jpg/1280px-Queen_Elizabeth_Park_in_autumn_2017.jpg',
    alt:'Queen Elizabeth Park in autumn', caption:'Queen Elizabeth Park, fall', credit:'Analise Zocher · CC BY 2.0' },
  { url:'https://upload.wikimedia.org/wikipedia/commons/thumb/5/54/Grouse_Mountain_in_Winter_-_Flickr_-_Jaykhuang.jpg/1280px-Grouse_Mountain_in_Winter_-_Flickr_-_Jaykhuang.jpg',
    alt:'Grouse Mountain covered in snow', caption:'Grouse Mountain, winter', credit:'Jay Huang · CC BY 2.0' },
  { url:'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f0/Vancouver_%28BC%2C_Canada%29%2C_Gastown_Steam_Clock_--_2022_--_1920.jpg/1280px-Vancouver_%28BC%2C_Canada%29%2C_Gastown_Steam_Clock_--_2022_--_1920.jpg',
    alt:'Gastown Steam Clock', caption:'Gastown Steam Clock', credit:'Dietmar Rabich · CC BY-SA 4.0' },
  { url:'https://upload.wikimedia.org/wikipedia/commons/thumb/1/16/Vancouver_Science_World_Dome.jpg/1280px-Vancouver_Science_World_Dome.jpg',
    alt:'Science World geodesic dome', caption:'Science World', credit:'Janusz Sobolewski · CC BY 4.0' },
  { url:'https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Granville_Island_Vancouver_01.JPG/1280px-Granville_Island_Vancouver_01.JPG',
    alt:'Granville Island market entrance', caption:'Granville Island', credit:'Xicotencatl · CC BY-SA 4.0' },
  { url:'https://upload.wikimedia.org/wikipedia/commons/thumb/6/64/Capilano_Suspension_Bridge%2C_Vancouver%2C_Canada_%28July_2016%29_1.jpg/1280px-Capilano_Suspension_Bridge%2C_Vancouver%2C_Canada_%28July_2016%29_1.jpg',
    alt:'Capilano Suspension Bridge in the forest', caption:'Capilano Suspension Bridge', credit:'Markus Säynevirta · CC BY-SA 4.0' },
];

function renderPostcard(p, hidden){
  const fig = document.createElement('figure');
  fig.className = 'postcard';
  fig.innerHTML =
    '<div class="pin"></div>' +
    `<img loading="lazy" fetchpriority="low" src="${p.url}" alt="${hidden ? '' : p.alt}">` +
    `<figcaption>${p.caption}</figcaption>` +
    `<p class="credit">${p.credit}</p>`;
  return fig;
}

(function initPostcards(){
  const track = document.getElementById('postcardTrack');
  POSTCARDS.forEach(p => track.appendChild(renderPostcard(p, false)));

  // duplicate set, hidden from assistive tech, so the sliding loop is seamless
  const dup = document.createElement('div');
  dup.className = 'postcard-dup';
  dup.setAttribute('aria-hidden', 'true');
  POSTCARDS.forEach(p => dup.appendChild(renderPostcard(p, true)));
  track.appendChild(dup);
})();

/* seasonal precipitation: rain (default), petals (spring), pollen (summer), leaves (fall), snow (winter) */
const PARTICLE_TYPE = { spring:'petal', summer:'pollen', fall:'leaf', winter:'snow' };

function generateParticles(season){
  const box = document.getElementById('precip');
  const type = PARTICLE_TYPE[season] || 'rain';
  box.className = 'precip ' + type;
  const count = type === 'pollen' ? 46 : type === 'rain' ? 140 : 70;
  let html = '';
  for (let i = 0; i < count; i++){
    const x = Math.random()*100;
    const delay = (Math.random()*4).toFixed(2);
    const sway = Math.floor(Math.random()*70 - 35);
    let style = `left:${x}%;animation-delay:${delay}s;--sway:${sway}px;`;
    if (type === 'rain'){
      const dur = (Math.random()*0.6 + 0.55).toFixed(2);
      const h = Math.floor(Math.random()*40+40);
      style += `height:${h}px;animation-duration:${dur}s;`;
    } else if (type === 'pollen'){
      const dur = (Math.random()*4 + 4).toFixed(2);
      style += `top:${Math.random()*80}%;animation-duration:${dur}s;`;
    } else {
      const dur = (Math.random()*4 + 5).toFixed(2);
      const size = (Math.random()*4 + 5).toFixed(1);
      style += `animation-duration:${dur}s;width:${size}px;height:${size}px;`;
    }
    html += `<span style="${style}"></span>`;
  }
  box.innerHTML = html;
}

/* ---------------- time of day ---------------- */
const body = document.body;
const timepicker = document.getElementById('timepicker');

function setTimeOfDay(period){
  body.setAttribute('data-time', period);
  [...timepicker.querySelectorAll('button')].forEach(b => b.classList.toggle('active', b.dataset.time === period));
  localStorage.setItem('rc_time_override', period);
}

function autoTimeOfDay(){
  try{
    const hourStr = new Intl.DateTimeFormat('en-US', { hour:'numeric', hour12:false, timeZone:'America/Vancouver' }).format(new Date());
    const h = parseInt(hourStr, 10);
    if (h >= 5 && h < 8) return 'dawn';
    if (h >= 8 && h < 18) return 'day';
    if (h >= 18 && h < 21) return 'dusk';
    return 'night';
  }catch(e){ return 'day'; }
}

timepicker.addEventListener('click', e => {
  const btn = e.target.closest('button');
  if (!btn) return;
  setTimeOfDay(btn.dataset.time);
});

setTimeOfDay(localStorage.getItem('rc_time_override') || autoTimeOfDay());

/* ---------------- seasons ---------------- */
const seasonpicker = document.getElementById('seasonpicker');

const SEASON_PHOTOS = {
  spring: { url:'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5f/Cherry_Blossom_%2C_Stanley_Park_Vancouver%2C_Canada.JPG/1280px-Cherry_Blossom_%2C_Stanley_Park_Vancouver%2C_Canada.JPG', alt:'Cherry blossoms in Stanley Park, Vancouver' },
  summer: { url:'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fb/Vancouver_%28BC%2C_Canada%29%2C_English_Bay_Beach_--_2022_--_1941.jpg/1280px-Vancouver_%28BC%2C_Canada%29%2C_English_Bay_Beach_--_2022_--_1941.jpg', alt:'English Bay Beach, Vancouver, in summer' },
  fall:   { url:'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5d/Queen_Elizabeth_Park_in_autumn_2017.jpg/1280px-Queen_Elizabeth_Park_in_autumn_2017.jpg', alt:'Queen Elizabeth Park, Vancouver, in autumn' },
  winter: { url:'https://upload.wikimedia.org/wikipedia/commons/thumb/5/54/Grouse_Mountain_in_Winter_-_Flickr_-_Jaykhuang.jpg/1280px-Grouse_Mountain_in_Winter_-_Flickr_-_Jaykhuang.jpg', alt:'Grouse Mountain, Vancouver, covered in snow' },
};

let photoFront = document.getElementById('photoA');
let photoBack = document.getElementById('photoB');

function crossfadeTo(season){
  const info = SEASON_PHOTOS[season];
  if (!info) return;
  photoBack.onload = () => {
    photoBack.classList.add('active');
    photoFront.classList.remove('active');
    const tmp = photoFront; photoFront = photoBack; photoBack = tmp;
  };
  photoBack.alt = info.alt;
  photoBack.src = info.url;
}

function setSeason(season){
  body.setAttribute('data-season', season);
  [...seasonpicker.querySelectorAll('button')].forEach(b => b.classList.toggle('active', b.dataset.season === season));
  localStorage.setItem('rc_season_override', season);
  generateParticles(season);
  crossfadeTo(season);
}

function autoSeason(){
  const monthStr = new Intl.DateTimeFormat('en-US', { month:'numeric', timeZone:'America/Vancouver' }).format(new Date());
  const m = parseInt(monthStr, 10);
  if (m >= 3 && m <= 5) return 'spring';
  if (m >= 6 && m <= 8) return 'summer';
  if (m >= 9 && m <= 11) return 'fall';
  return 'winter';
}

seasonpicker.addEventListener('click', e => {
  const btn = e.target.closest('button');
  if (!btn) return;
  setSeason(btn.dataset.season);
});

setSeason(localStorage.getItem('rc_season_override') || autoSeason());

/* ---------------- floatplane easter egg ---------------- */
document.getElementById('floatplane').addEventListener('click', () => {
  playBlip();
});

/* ---------------- steam clock easter egg ---------------- */
document.getElementById('steamClock').addEventListener('click', () => {
  document.querySelectorAll('#steamPuffs .steam').forEach((s, i) => {
    s.classList.remove('puff');
    void s.offsetWidth;
    s.style.animationDelay = (i*0.15) + 's';
    s.classList.add('puff');
  });
  playWhistle();
});

/* ---------------- ambient rain sound (Web Audio, procedural) ---------------- */
let audioCtx = null;
let rainNode = null, rainGain = null;
let rainOn = false;

function ensureAudioCtx(){
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function buildRainNoise(ctx){
  const bufferSize = 2 * ctx.sampleRate;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) data[i] = Math.random()*2 - 1;

  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;

  const bandpass = ctx.createBiquadFilter();
  bandpass.type = 'bandpass';
  bandpass.frequency.value = 3400;
  bandpass.Q.value = 0.6;

  const lowpass = ctx.createBiquadFilter();
  lowpass.type = 'lowpass';
  lowpass.frequency.value = 5200;

  const gain = ctx.createGain();
  gain.gain.value = 0;

  src.connect(bandpass);
  bandpass.connect(lowpass);
  lowpass.connect(gain);
  gain.connect(ctx.destination);
  src.start();

  return { src, gain };
}

function setRainVolume(v){
  if (rainGain) rainGain.gain.setTargetAtTime(v, audioCtx.currentTime, 0.15);
}

document.getElementById('rainToggle').addEventListener('click', function(){
  const ctx = ensureAudioCtx();
  rainOn = !rainOn;
  this.classList.toggle('toggled', rainOn);
  this.style.opacity = rainOn ? '1' : '.5';
  if (rainOn){
    if (!rainNode){ rainNode = buildRainNoise(ctx); rainGain = rainNode.gain; }
    const target = document.getElementById('rainVol').value / 100 * 0.5;
    setRainVolume(target);
  } else if (rainGain){
    setRainVolume(0);
  }
});

document.getElementById('rainVol').addEventListener('input', e => {
  if (rainOn && rainGain) setRainVolume(e.target.value/100 * 0.5);
});

function playBlip(){
  const ctx = ensureAudioCtx();
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(520, ctx.currentTime);
  o.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.25);
  g.gain.setValueAtTime(0.001, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + 0.03);
  g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
  o.connect(g); g.connect(ctx.destination);
  o.start(); o.stop(ctx.currentTime + 0.4);
}

function playWhistle(){
  const ctx = ensureAudioCtx();
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = 'sawtooth';
  o.frequency.setValueAtTime(300, ctx.currentTime);
  o.frequency.linearRampToValueAtTime(620, ctx.currentTime + 0.5);
  o.frequency.linearRampToValueAtTime(560, ctx.currentTime + 1.6);
  g.gain.setValueAtTime(0.0001, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + 0.15);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.8);
  o.connect(g); g.connect(ctx.destination);
  o.start(); o.stop(ctx.currentTime + 1.8);
}

/* ---------------- YouTube parsing ---------------- */
function parseYouTube(input){
  input = input.trim();
  let videoId = null, listId = null;
  try{
    const hasProtocol = /^https?:\/\//i.test(input);
    const url = new URL(hasProtocol ? input : 'https://' + input);
    const host = url.hostname.replace(/^www\./,'').replace(/^music\./,'');

    if (host === 'youtu.be'){
      videoId = url.pathname.slice(1).split('/')[0] || null;
      listId = url.searchParams.get('list');
    } else if (host.endsWith('youtube.com')){
      listId = url.searchParams.get('list');
      if (url.pathname === '/watch'){
        videoId = url.searchParams.get('v');
      } else if (url.pathname.startsWith('/embed/')){
        videoId = url.pathname.split('/')[2] || null;
      } else if (url.pathname === '/playlist'){
        // list only
      } else if (url.pathname.startsWith('/shorts/')){
        videoId = url.pathname.split('/')[2] || null;
      }
    }
  }catch(e){
    // fall through: maybe user pasted a bare ID
    if (/^[a-zA-Z0-9_-]{10,}$/.test(input) && input.length <= 20) videoId = input;
  }
  return { videoId, listId };
}

/* ---------------- YouTube IFrame Player ---------------- */
let player = null;
let playerReady = false;
let pendingLoad = null;
let isPlaylist = false;

window.onYouTubeIframeAPIReady = function(){
  player = new YT.Player('yt-player', {
    height: '1', width: '1',
    playerVars: { rel: 0, playsinline: 1 },
    events: {
      onReady: () => {
        playerReady = true;
        player.setVolume(parseInt(document.getElementById('volSlider').value, 10));
        if (pendingLoad){ doLoad(pendingLoad); pendingLoad = null; }
      },
      onStateChange: onPlayerStateChange,
      onError: onPlayerError,
    }
  });
};

// if the youtube.com/iframe_api script itself never loads or never calls back —
// most commonly an ad blocker / privacy extension treating it as tracking —
// every click would otherwise just hang on "Warming up the player…" forever
setTimeout(() => {
  if (!playerReady) document.getElementById('apiBlockedHint').classList.add('show');
}, 8000);

const nowPlaying = document.getElementById('nowPlaying');
const trackTitle = document.getElementById('trackTitle');
const trackIndex = document.getElementById('trackIndex');
const playBtn = document.getElementById('playBtn');
const playIcon = document.getElementById('playIcon');
const progressFill = document.getElementById('progressFill');
const progressBar = document.getElementById('progressBar');
const curTimeEl = document.getElementById('curTime');
const durTimeEl = document.getElementById('durTime');
const neonOpen = document.getElementById('neonOpen');
const stallHint = document.getElementById('stallHint');
const fallbackLink = document.getElementById('fallbackLink');

const ICON_PLAY = '<path d="M8 5v14l11-7z"/>';
const ICON_PAUSE = '<path d="M6 5h4v14H6zm8 0h4v14h-4z"/>';

let stallTimer = null;
let lastFallbackUrl = '';

function hideStallHint(){
  stallHint.classList.remove('show');
  clearTimeout(stallTimer);
}

function showStallHint(message){
  stallHint.firstChild.textContent = message + ' ';
  fallbackLink.href = lastFallbackUrl || '#';
  stallHint.classList.add('show');
}

const ERROR_MESSAGES = {
  2: "That link doesn't look like a valid video.",
  5: 'This video will not play in an embedded player.',
  100: 'That video was not found — it may have been removed or made private.',
  101: 'The uploader has disabled embedding for this video.',
  150: 'The uploader has disabled embedding for this video.',
};

function onPlayerError(e){
  hideStallHint();
  loadBtn.textContent = 'Drop the Needle';
  loadBtn.disabled = false;
  neonOpen.textContent = '◉ SKIPPED';
  showStallHint(ERROR_MESSAGES[e.data] || "Couldn't play that one.");
  // a playlist can usually just roll past a single blocked track
  if (isPlaylist && player.nextVideo) player.nextVideo();
}

function fmtTime(s){
  if (!isFinite(s) || s < 0) s = 0;
  const m = Math.floor(s/60), sec = Math.floor(s%60);
  return m + ':' + String(sec).padStart(2,'0');
}

function onPlayerStateChange(e){
  if (e.data === YT.PlayerState.PLAYING){
    playIcon.innerHTML = ICON_PAUSE;
    neonOpen.textContent = '◉ ON AIR';
    loadBtn.textContent = 'Drop the Needle';
    loadBtn.disabled = false;
    hideStallHint();
  } else if (e.data === YT.PlayerState.PAUSED){
    playIcon.innerHTML = ICON_PLAY;
    neonOpen.textContent = '◉ PAUSED';
    hideStallHint();
  } else if (e.data === YT.PlayerState.BUFFERING){
    neonOpen.textContent = '◉ TUNING IN…';
  } else if (e.data === YT.PlayerState.ENDED){
    playIcon.innerHTML = ICON_PLAY;
  }
  updateNowPlayingInfo();
}

function updateNowPlayingInfo(){
  if (!player || !player.getVideoData) return;
  const data = player.getVideoData();
  trackTitle.textContent = data && data.title ? data.title : 'Loading title…';
  if (isPlaylist && player.getPlaylist){
    const list = player.getPlaylist();
    const idx = player.getPlaylistIndex();
    if (list && list.length){
      trackIndex.textContent = `Track ${idx+1} of ${list.length}`;
    }
  } else {
    trackIndex.textContent = '';
  }
}

function doLoad({ videoId, listId }){
  loadBtn.textContent = 'Drop the Needle';
  loadBtn.disabled = false;
  hideStallHint();
  isPlaylist = !!listId;
  if (listId){
    player.loadPlaylist({ list: listId, listType: 'playlist', index: 0 });
  } else if (videoId){
    player.loadVideoById(videoId);
  }
  neonOpen.textContent = '◉ TUNING IN…';
  // a few retries catches the title as soon as YouTube's metadata actually arrives,
  // instead of guessing a fixed delay
  let tries = 0;
  const poll = setInterval(() => {
    updateNowPlayingInfo();
    if (++tries > 8 || (player.getVideoData && player.getVideoData().title)) clearInterval(poll);
  }, 400);
  // if playback hasn't actually started after a while, stop leaving the user guessing
  stallTimer = setTimeout(() => {
    const state = player.getPlayerState && player.getPlayerState();
    if (state !== YT.PlayerState.PLAYING && state !== YT.PlayerState.PAUSED){
      showStallHint("Still connecting — some videos block embedding outside YouTube.");
    }
  }, 9000);
}

const loadBtn = document.getElementById('loadBtn');
const ytUrlInput = document.getElementById('ytUrl');

function handleLoad(){
  const raw = ytUrlInput.value;
  if (!raw.trim()) return;
  const parsed = parseYouTube(raw);
  if (!parsed.videoId && !parsed.listId){
    ytUrlInput.style.borderColor = '#ff5c5c';
    setTimeout(() => ytUrlInput.style.borderColor = '', 900);
    return;
  }
  lastFallbackUrl = parsed.listId
    ? `https://www.youtube.com/playlist?list=${parsed.listId}`
    : `https://www.youtube.com/watch?v=${parsed.videoId}`;
  localStorage.setItem('rc_last_url', raw);
  nowPlaying.classList.add('active');
  trackTitle.textContent = 'Loading…';
  trackIndex.textContent = '';
  hideStallHint();
  if (playerReady){
    doLoad(parsed);
  } else {
    pendingLoad = parsed;
    loadBtn.textContent = 'Warming up the player…';
    loadBtn.disabled = true;
  }
}

loadBtn.addEventListener('click', handleLoad);
ytUrlInput.addEventListener('keydown', e => { if (e.key === 'Enter') handleLoad(); });

document.querySelectorAll('.chip').forEach(chip => {
  chip.addEventListener('click', () => {
    ytUrlInput.value = chip.dataset.example;
    handleLoad();
  });
});

/* default station — whatever the user last played takes priority; this is just
   the starting point for first-time visitors (still needs a click, per browser
   autoplay rules, but it's queued up and ready to go) */
const DEFAULT_PLAYLIST_URL = 'https://www.youtube.com/watch?v=fWNaR-rxAic&list=PLZ9SSoPqW9_lnckesm1Kc-2JBtsZGw5kr';
const lastUrl = localStorage.getItem('rc_last_url');
ytUrlInput.value = lastUrl || DEFAULT_PLAYLIST_URL;

/* ---------------- transport controls ---------------- */
playBtn.addEventListener('click', () => {
  if (!player) return;
  const state = player.getPlayerState();
  if (state === YT.PlayerState.PLAYING) player.pauseVideo();
  else player.playVideo();
});
document.getElementById('prevBtn').addEventListener('click', () => player && player.previousVideo && player.previousVideo());
document.getElementById('nextBtn').addEventListener('click', () => player && player.nextVideo && player.nextVideo());

let shuffleOn = false;
document.getElementById('shuffleBtn').addEventListener('click', function(){
  if (!player) return;
  shuffleOn = !shuffleOn;
  this.classList.toggle('toggled', shuffleOn);
  if (player.setShuffle) player.setShuffle(shuffleOn);
});

let loopOn = false;
document.getElementById('loopBtn').addEventListener('click', function(){
  if (!player) return;
  loopOn = !loopOn;
  this.classList.toggle('toggled', loopOn);
  if (player.setLoop) player.setLoop(loopOn);
});

document.getElementById('volSlider').addEventListener('input', e => {
  if (player && player.setVolume) player.setVolume(parseInt(e.target.value, 10));
});

progressBar.addEventListener('click', e => {
  if (!player || !player.getDuration) return;
  const rect = progressBar.getBoundingClientRect();
  const ratio = (e.clientX - rect.left) / rect.width;
  const dur = player.getDuration();
  if (dur) player.seekTo(dur * ratio, true);
});

setInterval(() => {
  if (!player || !player.getCurrentTime || !nowPlaying.classList.contains('active')) return;
  const cur = player.getCurrentTime() || 0;
  const dur = player.getDuration() || 0;
  curTimeEl.textContent = fmtTime(cur);
  durTimeEl.textContent = fmtTime(dur);
  progressFill.style.width = dur ? (cur/dur*100) + '%' : '0%';
}, 500);
