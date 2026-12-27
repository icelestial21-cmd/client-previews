/* ---------- settings ---------- */
const NAME = "Bernadine";
const WHATSAPP = "18764876913";            // where her wishes are sent
const SOUNDTRACK = "audio/ice-queen-soundtrack.mp3"; // the finished 60s narration and score
const VOICE = {hb: "audio/happy-birthday.mp3"};
["first","firstlate","q2","q3morning","q3afternoon","q3evening","leave","well","wish","sent"].forEach(k => VOICE[k] = `audio/${k}.mp3`);
["B-Dash","Snowflake","Snow Tiger","Princess"].forEach(k => VOICE["m-" + k] = `audio/m-${k.toLowerCase().replace(" ","-")}.mp3`);
                         // recorded lines, e.g. {q1:"audio/q1.mp3"}; ids are in say() calls
const DAY1 = [2026, 11, 27];               // 27 December 2026

const $ = s => document.querySelector(s);
const params = new URLSearchParams(location.search);
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const store = {get(k){try{return localStorage.getItem("b."+k)}catch(e){return null}}, set(k,v){try{localStorage.setItem("b."+k,v)}catch(e){}}};
const wait = ms => new Promise(r => setTimeout(r, ms));

/* ?date=2027-03-01 previews any day of the year */
const now = params.get("date") ? new Date(params.get("date") + "T09:00:00") : new Date();
const isBirthday = now.getMonth() === 11 && now.getDate() === 27;
const dayDate = n => new Date(DAY1[0], DAY1[1], DAY1[2] + n - 1);
const today = Math.max(1, Math.min(366, Math.round((new Date(now.getFullYear(), now.getMonth(), now.getDate()) - dayDate(1)) / 864e5) + 1));
const nice = d => d.toLocaleDateString("en-GB", {day: "numeric", month: "long"});
const brief = d => d.toLocaleDateString("en-GB", {day: "numeric", month: "short"});
const part = now.getHours() < 12 ? "morning" : now.getHours() < 18 ? "afternoon" : "evening";

/* the light outside matches her clock; ?light=dawn|day|dusk|night previews one */
const hr = params.get("date") ? 9 : now.getHours();
document.documentElement.dataset.light = params.get("light") || (hr >= 5 && hr < 9 ? "dawn" : hr >= 9 && hr < 17 ? "day" : hr >= 17 && hr < 20 ? "dusk" : "night");

/* ---------- voice and music ---------- */
let sound = store.get("sound") !== "off", audio = null, sayToken = 0, ac = null;
const soundBtn = $("#sound");
function paintSound(){ soundBtn.textContent = sound ? "Sound on" : "Sound off"; soundBtn.setAttribute("aria-pressed", sound); }
paintSound();
soundBtn.onclick = () => { sound = !sound; store.set("sound", sound ? "on" : "off"); paintSound(); if(!sound){ hush(); if(ac) ac.suspend(); } else if(ac) ac.resume(); };
function hush(){ sayToken++; if(audio){audio.pause(); audio = null} if("speechSynthesis" in window) speechSynthesis.cancel(); }
function bestVoice(){
  const v = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang));
  return v.find(v => /natural|premium|enhanced/i.test(v.name)) || v.find(v => /Daniel|Google UK English Male|Arthur|Ryan/i.test(v.name)) || v.find(v => /GB/i.test(v.lang)) || v[0];
}
if("speechSynthesis" in window) speechSynthesis.getVoices();
/* resolves when the line has been spoken, or after a reading pause when silent */
function say(id, text){
  hush();
  const mine = sayToken, reading = 700 + text.length * 58;
  return new Promise(done => {
    let over = false; const end = () => { if(!over){ over = true; done(mine === sayToken); } };
    if(!sound) return setTimeout(end, reading);
    if(VOICE[id]){ audio = speaker; audio.src = VOICE[id]; audio.onended = end; audio.onerror = () => setTimeout(end, reading); audio.play().catch(() => setTimeout(end, reading)); return; }
    if(!("speechSynthesis" in window)) return setTimeout(end, reading);
    const u = new SpeechSynthesisUtterance(text); const v = bestVoice(); if(v) u.voice = v;
    u.lang = "en-GB"; u.rate = .88; u.pitch = .92;
    let began = false; u.onstart = () => began = true; u.onend = end; u.onerror = () => setTimeout(end, reading);
    speechSynthesis.speak(u);
    setTimeout(() => { if(!began) end(); }, Math.max(2500, reading));
    setTimeout(end, reading * 2.6 + 3000);
  });
}
/* a small ice music box: Happy Birthday to You */
/* one reusable player, unlocked by her first tap, so phones let later lines play */
const speaker = new Audio(); let unlocked = false;
function wake(){ if(!sound) return; if(!unlocked){ unlocked = true; speaker.onended = speaker.onerror = null; speaker.src = "data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQIAAAAAAA=="; speaker.play().catch(() => {}); } try{ ac = ac || new (window.AudioContext || webkitAudioContext)(); ac.resume(); }catch(e){} }
function bell(freq, t, len, vol){
  [[1,1],[2.76,.32],[5.4,.12]].forEach(([m,a]) => {
    const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = freq * m;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * a, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + len / m ** .5);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len);
  });
}
function musicBox(){
  if(!sound || !ac) return;
  const n = {G:783.99,A:880,B:987.77,C:1046.5,D:1174.66,E:1318.51,F:1396.91,g:1567.98};
  const tune = "G.75 G.25 A1 G1 C1 B2 G.75 G.25 A1 G1 D1 C2 G.75 G.25 g1 E1 C1 B1 A1.5 F.75 F.25 E1 C1 D1 C3".split(" ");
  let t = ac.currentTime + .1;
  tune.forEach(x => { const l = parseFloat(x.slice(1)) * .52; bell(n[x[0]], t, 2.2, .1); if(l >= .5) bell(n[x[0]] / 2, t + .02, 2.6, .04); t += l; });
}

/* ---------- snow ---------- */
const snow = (() => {
  const c = $("#snow"), x = c.getContext("2d"); let W, H, dpr, flakes = [], wind = 0, aim = 0, last = 0, gust = 0, fall = 1;
  const sprites = [0,1,2].map(k => {
    const s = document.createElement("canvas"); s.width = s.height = 96; const g = s.getContext("2d");
    g.translate(48,48); g.strokeStyle = "#f2f7ff"; g.lineCap = "round"; g.lineWidth = 3;
    for(let a = 0; a < 6; a++){ g.rotate(Math.PI/3); g.beginPath(); g.moveTo(0,0); g.lineTo(0,-42);
      (k === 0 ? [[16,12],[27,9]] : k === 1 ? [[12,8],[22,15],[33,8]] : [[24,16]]).forEach(([p,l]) => { g.moveTo(-l*.8,-p-l*.6); g.lineTo(0,-p); g.lineTo(l*.8,-p-l*.6); }); g.stroke(); }
    return s;
  });
  const make = top => { const z = Math.random() ** 2.2; return {x:Math.random()*W*1.2-W*.1, y:top ? -30 : Math.random()*H, z, r:1+z*2.2, s:z > .55 ? 12+z*20 : 0, v:20+z*60, p:Math.random()*6.3, a:Math.random()*6.3, w:(Math.random()-.5)*.8, k:Math.random()*3|0}; };
  function size(){ dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; c.width = W*dpr; c.height = H*dpr; x.setTransform(dpr,0,0,dpr,0,0); flakes = Array.from({length: Math.min(170, 60 + W*H/11000 | 0)}, () => make()); }
  function draw(t){
    const dt = Math.min(.05, (t - last)/1000 || 0); last = t; wind += (aim - wind)*.02; gust *= .985; fall += (1 - fall)*.006;
    x.clearRect(0,0,W,H); x.fillStyle = "#f2f7ff";
    if(flakes.length > 170) flakes = flakes.filter(f => !f.dead);
    for(const f of flakes){ if(f.dead) continue;
      f.y += f.v*dt*fall; f.x += (Math.sin(t/1400 + f.p)*12 + (wind + gust)*(20 + f.z*70))*dt; f.a += f.w*dt;
      if(f.y > H+30 || f.x < -W*.15 || f.x > W*1.15) { if(f.once){ f.dead = 1; continue; } Object.assign(f, make(true)); }
      x.globalAlpha = .3 + f.z*.5;
      if(f.s){ x.save(); x.translate(f.x,f.y); x.rotate(f.a); x.drawImage(sprites[f.k], -f.s/2, -f.s/2, f.s, f.s); x.restore(); }
      else { x.beginPath(); x.arc(f.x,f.y,f.r,0,6.3); x.fill(); }
    }
  }
  size(); addEventListener("resize", () => { if(innerWidth !== W || Math.abs(innerHeight - H) > 120){ size(); if(calm) draw(0); } });
  addEventListener("pointermove", e => aim = (e.clientX/W - .5)*1.6, {passive:true});
  if(calm) draw(0); else (function loop(t){ if(!document.hidden) draw(t); requestAnimationFrame(loop); })(0);
  return {
    gust(){ gust = 26; },
    flurry(){ if(calm) return; fall = 2.2; for(let i = 0; i < 150; i++){ const f = make(true); f.y = -30 - Math.random()*H*.9; f.z = .5 + Math.random()*.5; f.s = 14 + Math.random()*26; f.once = 1; flakes.push(f); } }
  };
})();

/* ---------- frost ---------- */
const frost = (() => {
  const c = $("#frost"), x = c.getContext("2d"), img = new Image(); let W, H, s = 1, stage = 0, wiped = 0, run = 0;
  function paint(){
    W = innerWidth; H = innerHeight; s = Math.min(devicePixelRatio || 1, 1.5); c.width = W*s; c.height = H*s;
    x.setTransform(s,0,0,s,0,0); x.globalCompositeOperation = "source-over";
    x.fillStyle = "rgba(118,152,200,.93)"; x.fillRect(0,0,W,H);
    if(img.complete && img.naturalWidth){ const S = Math.max(700, Math.max(W,H)*.62); for(let j = 0; j*S < H; j++) for(let i = 0; i*S < W; i++){ x.save(); x.translate(i*S+(i%2?S:0), j*S+(j%2?S:0)); x.scale(i%2?-1:1, j%2?-1:1); x.drawImage(img,0,0,S,S); x.restore(); } }
  }
  function rub(px,py,r,a=1){ x.globalCompositeOperation = "destination-out"; const g = x.createRadialGradient(px,py,0,px,py,r); g.addColorStop(0,`rgba(0,0,0,${a})`); g.addColorStop(.6,`rgba(0,0,0,${a*.8})`); g.addColorStop(1,"rgba(0,0,0,0)"); x.fillStyle = g; x.beginPath(); x.arc(px,py,r,0,6.3); x.fill(); }
  img.onload = () => { if(!stage) paint(); }; img.src = "img/frost.webp"; paint();
  addEventListener("resize", () => { if(innerWidth !== W){ paint(); } });
  let on = null;
  addEventListener("pointermove", e => { if(e.target !== c) { on = null; return; } const p = [e.clientX,e.clientY], q = on || p, d = Math.hypot(p[0]-q[0],p[1]-q[1]), n = Math.max(1, d/14|0);
    for(let i = 1; i <= n; i++) rub(q[0]+(p[0]-q[0])*i/n, q[1]+(p[1]-q[1])*i/n, 46, .6); on = p; if(++wiped === 25) $("#hint").classList.add("off"); }, {passive:true});
  addEventListener("pointerup", () => on = null);
  return {
    freeze(){ run++; stage = 0; paint(); c.classList.remove("freeze"); void c.offsetWidth; c.classList.add("freeze"); },
    melt(level){ // 1, 2, 3
      stage = level; const mine = ++run; const n = [0,9,16,40][level], D = Math.hypot(W,H), t0 = performance.now(), dur = calm ? 1 : level === 3 ? 1700 : 1300;
      const drops = Array.from({length:n}, (_,i) => { const a = i*2.4 + Math.random(), q = D*(.12 + .42*Math.sqrt((i+.5)/n)); return [W/2+Math.cos(a)*q*W/D*1.25, H/2+Math.sin(a)*q*H/D*1.25, D*(level === 3 ? .2 : .11)*(.7+Math.random()*.6), Math.random()*.35]; });
      return new Promise(done => (function f(t){ if(mine !== run) return done(); const k = Math.min(1,(t-t0)/dur); drops.forEach(d => { const e = Math.max(0,(k-d[3])/(1-d[3])); if(e > 0) rub(d[0],d[1],d[2]*(1-(1-e)**3)+1,.14); }); k < 1 ? requestAnimationFrame(f) : done(); })(t0));
    }
  };
})();

/* ---------- the questions ---------- */
const ask = $("#ask"), q = $("#q"), before = $("#before"), answers = $("#answers"), well = $("#well");
let asked = false; // no focus jump on the very first question
async function show(id, question, options, lead = ""){
  ask.classList.add("out"); await wait(calm ? 0 : 260);
  before.hidden = !lead; before.textContent = lead; q.textContent = question; answers.replaceChildren();
  const picked = new Promise(res => options.forEach(o => { const b = document.createElement("button"); b.type = "button"; b.textContent = o; b.onclick = () => { wake(); res(o); }; answers.append(b); }));
  ask.classList.remove("out","pop"); void ask.offsetWidth; ask.classList.add("pop");
  if(asked) q.focus({preventScroll:true});
  say(id, (lead ? lead + " " : "") + question);
  return picked;
}
const LEAVE = "Then why are you here? Please leave.";
/* all three must be a yes; nothing after the gate exists on the page until then */
async function gate(){
  document.body.classList.add("gated"); $("#main").inert = true;
  const when = part === "morning" ? "this morning" : part === "afternoon" ? "this afternoon" : "this evening";
  const steps = [
    [isBirthday ? "first" : "firstlate", isBirthday ? "Is today your birthday?" : "Was it your birthday on 27 December?", ""],
    ["q2", `Is your name ${NAME}?`, "I thought so."],
    ["q3" + part, `Are you happy ${when}?`, "There you are."]
  ];
  for(let i = 0; i < 3;){
    const a = await show(steps[i][0], steps[i][1], ["Yes","No"], steps[i][2]);
    asked = true; if(a === "Yes"){ i++; if(i < 3) frost.melt(i); continue; }
    frost.freeze(); await show("leave", LEAVE, ["Ask me again"]); i = 0; asked = true;
  }
  ask.classList.add("out"); ask.inert = true; $("#hint").classList.add("off"); await wait(300); ask.style.display = "none";
  well.textContent = "Well then."; well.classList.add("on");
  await Promise.all([say("well","Well then."), wait(1300)]); well.classList.remove("on");
  store.set("met", "1");
  await frost.melt(3);
  enter(true, true);
}
function enter(birthday, ceremony){
  const [one, two] = birthday ? ["Happy Birthday,", NAME] : [`Good ${part},`, NAME];
  document.body.classList.remove("gated"); $("#main").inert = false;
  $("#headline").innerHTML = `<span>${one}</span> <span>${two}</span>`;
  $("#sub").textContent = birthday ? "Long live the Ice Queen." : today > 365 ? "Every window is lit." : `Day ${today} of 365. Come and see which window is lit.`;
  if(!birthday) $("#down").href = "#poetry";
  document.title = birthday ? `Happy Birthday, ${NAME}` : `For ${NAME}`;
  $("#gate").classList.add("gone"); setTimeout(() => $("#gate").style.display = "none", 1300);
  const tw = castle.querySelector(".open").closest(".tower"); castle.scrollLeft = Math.max(0, tw.offsetLeft - 16);
  if(ceremony){ $("#headline").focus({preventScroll:true}); say("hb", `${one} ${two}!`).then(ok => { if(ok) musicBox(); }); }
}
$("#again").onclick = () => { store.set("met",""); hush(); scrollTo(0,0); location.reload(); };

/* depth: the kingdom shifts a little as she moves */
if(!calm){
  const root = document.documentElement.style; let tx = 0, ty = 0, x = 0, y = 0;
  addEventListener("pointermove", e => { if(e.pointerType === "mouse"){ tx = (.5 - e.clientX/innerWidth)*28; ty = (.5 - e.clientY/innerHeight)*12; } }, {passive:true});
  addEventListener("deviceorientation", e => { if(e.gamma != null){ tx = Math.max(-14, Math.min(14, -e.gamma*.6)); ty = Math.max(-6, Math.min(6, (45 - e.beta)*.2)); } });
  (function f(){ f.s = f.s ?? 0; if(scrollY < innerHeight && Math.abs(tx-x) + Math.abs(ty-y) + Math.abs(scrollY*.18 - f.s) > .1){ x += (tx-x)*.06; y += (ty-y)*.06; f.s = scrollY*.18; root.setProperty("--px", x.toFixed(1)+"px"); root.setProperty("--py", (y+f.s).toFixed(1)+"px"); } requestAnimationFrame(f); })();
}

/* ---------- the candle ---------- */
{
  const sec = $("#candle"), note = $("#blownote"), btn = $("#blow"), st = sec.style; let lit = true, stream = null, live = 0, breath = 0;
  const stop = () => { live = 0; if(stream){ stream.getTracks().forEach(t => t.stop()); stream = null; } };
  function out(){ if(!lit) return; lit = false; stop(); sec.classList.add("out"); $("#wishline").textContent = "Wish made"; btn.textContent = "Light it again"; note.textContent = "Keep it to yourself, or it won't count."; say("wish", "Wish made. Keep it to yourself."); }
  function light(){ lit = true; breath = 0; sec.classList.remove("out"); $("#wishline").textContent = "Make a wish"; btn.textContent = "Blow it out"; note.textContent = "Take a deep breath, or tap the flame."; }
  $("#taper").onclick = () => lit ? out() : light();
  btn.onclick = async () => {
    if(!lit) return light(); if(live) return;
    hush();
    try{ stream = await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}}); }
    catch(e){ note.textContent = "No microphone, no problem. Tap the flame instead."; return; }
    if(!lit) return stop();
    ac = ac || new (window.AudioContext || webkitAudioContext)(); await ac.resume();
    const an = ac.createAnalyser(); an.fftSize = 1024; ac.createMediaStreamSource(stream).connect(an); const d = new Uint8Array(an.frequencyBinCount), run = live = Date.now(); let held = 0, last = performance.now();
    btn.textContent = "Listening"; note.textContent = "Now blow.";
    (function hear(t){ if(live !== run) return; const dt = Math.min(100, t - last); last = t; an.getByteFrequencyData(d); let sum = 0; for(let i = 1; i < 14; i++) sum += d[i]; breath = Math.max(0, sum/13/255 - .35)/.45;
      held = breath > .55 ? held + dt : Math.max(0, held - dt*.6); if(held > 420) return out();
      if(Date.now() - run > 20000){ stop(); breath = 0; btn.textContent = "Blow it out"; note.textContent = "Didn't catch that. Try again closer, or tap the flame."; return; }
      requestAnimationFrame(hear); })(last);
  };
  if(!calm) setInterval(() => { if(!lit || document.hidden) return; const n = Math.random(), b = Math.min(1, breath); st.setProperty("--fh", (.94 + n*.12 - b*.45).toFixed(3)); st.setProperty("--fw", (1.02 - n*.08).toFixed(3)); st.setProperty("--lean", ((Math.random()-.5)*5 + b*34).toFixed(1)+"deg"); st.setProperty("--flick", (1 + (n-.5)*.05 - b*.3).toFixed(3)); }, 120);
}

/* ---------- who are you today ---------- */
const fx = $("#fx");
function drop(html, ms){ fx.innerHTML = html; const el = fx.firstElementChild; const y0 = scrollY, off = () => { if(Math.abs(scrollY - y0) > 240){ removeEventListener('scroll', off); if(fx.contains(el)) el.animate({opacity:[1,0]}, 400).onfinish = () => el.remove(); } }; addEventListener('scroll', off, {passive:true}); setTimeout(() => { if(fx.contains(el)) fx.replaceChildren(); }, ms); }
const TIGER = (() => {
  const leg = (x, y, back, far, delay) => { const f = far ? "#93acd0" : "#eef4fc", k = far ? "#56709c" : "#33476f";
    const up = back ? `M${x-30} ${y-34}Q${x+34} ${y-30} ${x+26} ${y+16}Q${x+14} ${y+42} ${x+2} ${y+58}L${x-22} ${y+52}Q${x-18} ${y+26} ${x-34} ${y+4}Z` : `M${x-22} ${y-34}Q${x+24} ${y-32} ${x+20} ${y+8}L${x+13} ${y+60}L${x-13} ${y+60}Z`;
    const kx = back ? x-10 : x, ky = y+54;
    const lo = back ? `M${kx-13} ${ky-6}Q${kx+2} ${ky-12} ${kx+13} ${ky+2}L${kx+4} ${ky+38}Q${kx+30} ${ky+38} ${kx+32} ${ky+52}H${kx-16}Q${kx-18} ${ky+30} ${kx-13} ${ky-6}Z` : `M${kx-13} ${ky-6}H${kx+13}L${kx+9} ${ky+38}Q${kx+32} ${ky+38} ${kx+34} ${ky+52}H${kx-12}Z`;
    return `<g class="leg" style="transform-origin:${x}px ${y-10}px;animation-delay:${delay}s"><g class="shin" style="transform-origin:${kx}px ${ky}px;animation-delay:${delay}s"><path fill="${f}" d="${lo}"/><path stroke="${k}" stroke-width="5" stroke-linecap="round" d="M${kx-7} ${ky+12}h13M${kx-6} ${ky+25}h11"/></g><path fill="${f}" d="${up}"/><path stroke="${k}" stroke-width="6" stroke-linecap="round" fill="none" d="M${x-14} ${y+14}q14 7 26 0M${x-10} ${y+32}q10 6 20 0"/></g>`; };
  return `<svg class="tiger" viewBox="0 0 560 290">${leg(178,176,1,1,-.75)}${leg(368,180,0,1,-1.12)}
  <g class="tail"><path d="M128 126C84 132 66 182 40 186 22 188 14 172 24 162" fill="none" stroke="#eef4fc" stroke-width="17" stroke-linecap="round"/><path d="M98 134l12 14M78 154l14 10M58 174l10 12M36 178l0 16" stroke="#33476f" stroke-width="7" stroke-linecap="round"/><path d="M24 162q-4 4-4 10" stroke="#33476f" stroke-width="17" stroke-linecap="round" fill="none"/></g>
  <g class="body">
  <path fill="#eef4fc" d="M120 132C126 100 164 92 206 98C258 106 300 100 340 90C376 82 404 90 420 112C430 140 416 184 384 202C340 214 290 204 244 204C206 212 158 214 138 188C122 168 116 150 120 132Z"/>
  <path fill="#ffffff" d="M170 206C226 196 300 200 372 206C330 222 220 222 170 206Z"/>
  <g fill="#33476f"><path d="M150 100q-10 26 4 54q-2-28 8-55ZM178 96q-10 34 6 66q-4-34 8-65ZM208 98q-8 32 8 62q-6-32 6-61ZM242 103q-6 28 8 54q-6-28 6-53ZM274 102q-6 30 8 58q-6-30 6-59ZM306 98q-6 32 10 62q-8-32 6-64ZM336 91q-4 34 12 66q-8-34 4-69ZM366 87q0 32 14 60q-6-30 0-60Z"/><path d="M160 202q-8-14-6-28q6 14 16 27ZM262 203q-6-12-4-22q6 12 14 21ZM328 206q-6-14-4-26q6 14 14 24Z"/></g>
  <path fill="#eef4fc" d="M392 96C404 62 440 48 470 56C486 60 494 72 500 86C516 90 528 100 526 112C524 124 506 128 490 128C474 146 440 156 414 146C396 138 388 118 392 96Z"/>
  <path fill="#eef4fc" d="M420 66Q412 40 430 36Q446 38 446 58Z"/><path fill="#33476f" d="M424 60Q420 44 430 42Q438 44 438 56Z"/>
  <path fill="#fff" d="M486 100Q520 92 526 112Q522 126 492 127Q478 116 486 100Z"/><path fill="#54688f" d="M514 95Q528 97 526 107Q516 107 511 100Z"/>
  <path d="M520 112Q508 120 494 116" stroke="#33476f" stroke-width="3" fill="none" stroke-linecap="round"/>
  <path fill="#8fc4ff" d="M474 82q10-7 17 2q-9 7-17-2Z"/><circle cx="483" cy="83" r="3" fill="#0a1530"/><path d="M470 80q11-9 23 2" stroke="#33476f" stroke-width="3.5" fill="none" stroke-linecap="round"/>
  <g fill="#33476f"><path d="M452 56q4 12 0 20q-6-10-6-20ZM466 56q3 10 0 16q-6-8-6-17ZM408 84q16 4 26 16q-18-2-28-8ZM400 104q18 4 30 14q-20 0-31-6ZM404 126q16-2 28 4q-14 8-26 4ZM456 122q-4 12-14 20q0-14 6-23Z"/></g>
  <path d="M500 110l-22 4M500 114l-20 10" stroke="#93acd0" stroke-width="2"/></g>
  ${leg(196,176,1,0,0)}${leg(388,180,0,0,-.37)}</svg>`;
})();
const CROWN = `<svg class="crown" viewBox="0 0 360 200"><g stroke="#f4f8fd" stroke-width="2" stroke-linejoin="round"><path fill="#7ba2d8" d="M30 170 18 84 62 132 84 48 122 124 180 8 238 124 276 48 298 132 342 84 330 170Z"/><path fill="#cfe0f6" d="M180 8 206 124 180 170 154 124Z"/><path fill="#a9c5ea" d="M84 48 122 124 96 170 62 132ZM276 48 298 132 264 170 238 124Z"/><path fill="#e6eff9" d="M30 170h300l-6 22H36Z"/></g></svg>`;
const MOODS = {
  "B-Dash": ["Bold it is. Try to keep up.", () => { snow.gust(); if(!calm) drop("<div>" + Array.from({length:26}, () => `<i class="dash" style="top:${Math.random()*100}%;width:${20+Math.random()*40}vw;animation-delay:${Math.random()*.9}s"></i>`).join("") + "</div>", 2200); }],
  "Snowflake": ["Soft today. Let it fall.", () => snow.flurry()],
  "Snow Tiger": ["Fierce. Make a little room.", () => { if(!calm) drop(TIGER, 11200); }],
  "Princess": ["Even royalty deserves a little affection.", () => drop(CROWN, calm ? 2500 : 4700)]
};
for(const m in MOODS){ const b = document.createElement("button"); b.type = "button"; b.textContent = m; b.setAttribute("aria-pressed", "false"); $("#moods").append(b);
  b.onclick = () => { playing = 0; $("#play").textContent = "Hear it"; $("#moods").querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); wake(); line.textContent = MOODS[m][0]; say("m-" + m, MOODS[m][0]); MOODS[m][1](); }; }

/* ---------- two sides ---------- */
const PICKS = {
  go:["Somewhere with real snow","A quiet beach","A city I've never seen","Up in the hills","Surprise me"],
  gift:["A day with nothing to do","Something that sparkles","Dinner, dressed up","A good book","Surprise me"]
};
for(const id in PICKS){
  const box = $("#"+id), row = $(`.picks[data-for=${id}]`); box.value = store.get(id) || "";
  const sync = () => { store.set(id, box.value); row.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", box.value.includes(b.textContent))); };
  PICKS[id].forEach(t => { const b = document.createElement("button"); b.type = "button"; b.textContent = t;
    b.onclick = () => { const l = box.value.split("\n").map(s => s.trim()).filter(Boolean); box.value = (l.includes(t) ? l.filter(s => s !== t) : [...l,t]).join("\n"); sync(); }; row.append(b); });
  box.oninput = sync; sync();
}
$("#wishform").onsubmit = e => {
  e.preventDefault(); const f = id => $("#"+id).value.trim().split("\n").filter(Boolean).join(", "), go = f("go"), gift = f("gift"), note = $("#sendnote");
  if(!go && !gift){ note.textContent = "Write or pick at least one thing first."; $("#go").focus(); return; }
  const msg = `Birthday wishes from ${NAME}\n\nWhere I want to go: ${go || "still deciding"}\n\nWhat I'd love as a gift: ${gift || "still deciding"}`;
  open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
  note.textContent = "WhatsApp is open. Press send there, and let's get them done.";
  say("sent", "Press send, and let's get them done.");
};

/* ---------- the tribute ---------- */
const LINES = [ // seconds in the finished 60s mix, picture, words
  [.9,0,"In a winter kingdom where snow drifts slow, a name rises with quiet power: Ice Queen."],
  [7.5,1,"She's B-Dash when she's bold, Snowflake when she's soft, Snow Tiger when she's fierce."],
  [13.4,2,"And sometimes, Princess, because even royalty deserves a little affection."],
  [17.7,1,"She's strong. Independent. And yes, with that sharp little sparkle of sass."],
  [22.5,1,"The kind that doesn't shout, but still gets heard. She sees what needs doing and does it."],
  [27.4,0,"Even when she's tired, even when life isn't kind."],
  [30.6,2,"She'll tell you straight, \u201cChange your mindset,\u201d not to bruise you, but to lift you."],
  [35,2,"And when your day feels heavy, she doesn't pretend it's light."],
  [37.9,2,"She listens, then answers honestly. Unbiased. Genuine. Real."],
  [42.8,1,"\u201cYou got to do what you just got to do,\u201d she reminds us, and she lives by it."],
  [46.7,1,"She stands on her own and chooses what's right."],
  [49.4,1,"I hope you win every battle. You've been an inspiration, and I'll always admire your strength."],
  [54.5,0,"Long live the Ice Queen."],
  [56.5,2,"Happy Birthday, Princess!"]
];
const line = $("#line"), pics = [...document.querySelectorAll("#frame img")], play = $("#play"); let playing = 0;
function put(i){ line.textContent = LINES[i][2]; line.classList.remove("sw"); void line.offsetWidth; line.classList.add("sw"); pics.forEach((p,k) => p.classList.toggle("on", k === LINES[i][1])); }
play.onclick = async () => {
  if(playing){ playing = 0; hush(); play.textContent = "Hear it"; return; }
  const run = playing = Date.now(); wake(); play.textContent = "Stop";
  if(SOUNDTRACK && sound){
    hush(); audio = new Audio(SOUNDTRACK); const a = audio; let at = -1;
    await new Promise(done => { a.ontimeupdate = () => { if(playing !== run) return done(); let i = LINES.findLastIndex(l => l[0] <= a.currentTime); if(i > at){ put(at = i); if(i === 1 && !calm) drop(TIGER, 11200); } }; a.onended = done; a.onpause = done; a.onerror = done; a.play().catch(done); });
  } else for(let i = 0; i < LINES.length && playing === run; i++){ put(i); if(i === 1 && !calm) drop(TIGER, 11200); if(!await say("t"+i, LINES[i][2])) break; await wait(350); }
  if(playing === run){ playing = 0; play.textContent = "Hear it again"; }
};

/* ---------- 365 windows ---------- */
if(params.has("demo")) Object.assign(POEMS[0], {photo:"img/balcony-hd.webp", caption:"Sample photo", notes:[{from:"Sample friend", text:"A friend's message will show here."}]});
if(today > 365) POEMS.push(SECRET);
const byDay = new Map(POEMS.map(p => [p.day,p])), lit = POEMS.filter(p => p.day <= today).map(p => p.day).sort((a,b) => a-b);
let shown = lit[lit.length-1];
const castle = $("#castle");
$("#count").textContent = `${lit.filter(d => d < 366).length} of 365 ${lit.length === 1 ? "is" : "are"} lit.`;
$("#left").textContent = 366 - today; $("#leftunit").textContent = today === 365 ? "day" : "days"; $("#done").style.width = (today - 1)/365*100 + "%";
const roofs = ['<path d="M50 0 88 60H12Z"/>','<path d="M50 8 74 60H26Z"/><path d="M8 34 24 60H0Z"/><path d="M92 34 100 60H76Z"/>','<path d="M0 44h14v8h14v-8h14v8h16v-8h14v8h14v-8h14v16H0Z"/>'];
for(let m = 0, n = 1; m < 12; m++){
  const start = dayDate(n), end = new Date(DAY1[0], DAY1[1]+m+1, 26), t = document.createElement("div"); t.className = "tower";
  t.innerHTML = `<svg viewBox="0 0 100 60" aria-hidden="true">${roofs[m%3]}</svg><div class="wall"><h3>${brief(start)} to ${brief(end)}</h3></div>`;
  const wall = t.lastChild;
  for(; n <= 365 && dayDate(n) <= end; n++){
    const d = n, b = document.createElement("button"), on = lit.includes(d); b.type = "button"; const pm = byDay.get(d); b.className = "win" + (on ? " lit" : "") + (on && (pm.photo || pm.voice || pm.notes) ? " extra" : ""); b.dataset.d = d; b.tabIndex = on ? 0 : -1;
    b.setAttribute("aria-label", `${nice(dayDate(d))}, ${on ? byDay.get(d).title : "not lit yet"}`); b.innerHTML = `<i>${dayDate(d).getDate()}</i>`;
    b.onclick = () => { if(on){ openPoem(d); $("#poem").scrollIntoView({block:"center"}); $("#poem").focus({preventScroll:true}); $("#darknote").textContent = "Tap a lit window to open its poem."; }
      else $("#darknote").textContent = d > today ? `This one lights on ${nice(dayDate(d))}.` : `The poem for ${nice(dayDate(d))} is still being written.`; };
    wall.append(b);
  }
  castle.append(t);
}
{ const open = today > 365, t = document.createElement("div"); t.className = "tower keep"; t.id = "keep";
  t.innerHTML = `<svg viewBox="0 0 100 60" aria-hidden="true">${roofs[0]}</svg><div class="wall"><h3>27 Dec 2027</h3><button type="button" class="win${open ? " lit" : ""}" data-d="366" aria-label="The secret window"><i><svg viewBox="0 0 60 60"><g id="arm"><path d="M30 30V6M30 14l-6-5M30 14l6-5M30 22l-5-4M30 22l5-4"/></g>${[1,2,3,4,5].map(k => `<use href="#arm" transform="rotate(${k*60} 30 30)"/>`).join("")}</svg></i></button></div>`;
  castle.append(t);
  t.querySelector("button").onclick = () => { if(open){ openPoem(366); $("#poem").scrollIntoView({block:"center"}); } else { const n = 366 - today; $("#darknote").textContent = `This one is a secret. It opens on your next birthday, in ${n} ${n === 1 ? "day" : "days"}.`; } };
  $("#tosecret").onclick = () => { castle.scrollTo({left: castle.scrollWidth, behavior: calm ? "auto" : "smooth"}); $("#darknote").textContent = open ? "The secret window is open." : "There it is. Tap it."; };
}
function openPoem(d){
  shown = d; const p = byDay.get(d), el = $("#poem"); el.replaceChildren();
  const w = document.createElement("p"), h = document.createElement("h3"), v = document.createElement("div"); w.className = "when"; v.className = "v";
  w.textContent = d === 366 ? "The secret window" : `Day ${d}, ${nice(dayDate(d))}`; h.textContent = p.title; let gap = false;
  p.lines.forEach(s => { if(!s){ gap = true; return; } const l = document.createElement("p"); l.textContent = s; if(gap) l.className = "gap"; gap = false; v.append(l); });
  el.append(w,h,v);
  const player = src => { const a = document.createElement("audio"); a.controls = true; a.preload = "none"; a.src = src; return a; };
  if(p.photo){ const f = document.createElement("figure"), im = new Image(); im.src = p.photo; im.alt = p.caption || "A photo for you"; f.append(im); if(p.caption){ const c = document.createElement("figcaption"); c.textContent = p.caption; f.append(c); } el.append(f); }
  if(p.voice) el.append(player(p.voice));
  (p.notes || []).forEach(n => { const q = document.createElement("div"), b = document.createElement("b"), t = document.createElement("p"); q.className = "note"; b.textContent = `From ${n.from}`; t.textContent = n.text || ""; q.append(b,t); if(n.voice) q.append(player(n.voice)); el.append(q); }); castle.querySelectorAll(".open").forEach(b => b.classList.remove("open")); castle.querySelector(`[data-d="${d}"]`).classList.add("open");
  const i = lit.indexOf(d); $("#prev").disabled = i <= 0; $("#next").disabled = i >= lit.length-1; reading = false; $("#read").textContent = "Read it to me";
}
let reading = false;
$("#prev").onclick = () => { hush(); openPoem(lit[lit.indexOf(shown)-1]); };
$("#next").onclick = () => { hush(); openPoem(lit[lit.indexOf(shown)+1]); };
$("#read").onclick = async () => { const b = $("#read"); if(reading){ hush(); reading = false; b.textContent = "Read it to me"; return; }
  playing = 0; play.textContent = "Hear it"; reading = true; b.textContent = "Stop reading"; const p = byDay.get(shown); if(await say("p"+shown, p.title + ". " + p.lines.join(" "))){ reading = false; b.textContent = "Read it to me"; } };
openPoem(shown);

if(sound) Object.values(VOICE).forEach(u => fetch(u).catch(() => {}));

/* ---------- begin ----------
   On her birthday the questions are asked every visit. On other days they are
   asked until she has answered them once, then she goes straight to the day's poem. */
if(!isBirthday && store.get("met") && !params.has("ask")) enter(false, false); else gate();
