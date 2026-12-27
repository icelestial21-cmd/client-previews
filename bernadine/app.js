/* ---------- settings ---------- */
const NAME = "Bernadine";
const WHATSAPP = "18764876913";            // where her wishes are sent
const SOUNDTRACK = "";                     // e.g. "audio/ice-queen-soundtrack.mp3" (the finished 60s mix)
const VOICE = {};                          // recorded lines, e.g. {q1:"audio/q1.mp3"}; ids are in say() calls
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
const today = Math.max(1, Math.min(365, Math.round((new Date(now.getFullYear(), now.getMonth(), now.getDate()) - dayDate(1)) / 864e5) + 1));
const nice = d => d.toLocaleDateString("en-GB", {day: "numeric", month: "long"});
const brief = d => d.toLocaleDateString("en-GB", {day: "numeric", month: "short"});
const part = now.getHours() < 12 ? "morning" : now.getHours() < 18 ? "afternoon" : "evening";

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
    if(VOICE[id]){ audio = new Audio(VOICE[id]); audio.onended = end; audio.onerror = end; audio.play().catch(() => setTimeout(end, reading)); return; }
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
function wake(){ if(!sound) return; try{ ac = ac || new (window.AudioContext || webkitAudioContext)(); ac.resume(); }catch(e){} }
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
(() => {
  const c = $("#snow"), x = c.getContext("2d"); let W, H, dpr, flakes = [], wind = 0, aim = 0, last = 0;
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
    const dt = Math.min(.05, (t - last)/1000 || 0); last = t; wind += (aim - wind)*.02;
    x.clearRect(0,0,W,H); x.fillStyle = "#f2f7ff";
    for(const f of flakes){
      f.y += f.v*dt; f.x += (Math.sin(t/1400 + f.p)*12 + wind*(20 + f.z*70))*dt; f.a += f.w*dt;
      if(f.y > H+30 || f.x < -W*.15 || f.x > W*1.15) Object.assign(f, make(true));
      x.globalAlpha = .3 + f.z*.5;
      if(f.s){ x.save(); x.translate(f.x,f.y); x.rotate(f.a); x.drawImage(sprites[f.k], -f.s/2, -f.s/2, f.s, f.s); x.restore(); }
      else { x.beginPath(); x.arc(f.x,f.y,f.r,0,6.3); x.fill(); }
    }
  }
  size(); addEventListener("resize", () => { if(innerWidth !== W || Math.abs(innerHeight - H) > 120){ size(); if(calm) draw(0); } });
  addEventListener("pointermove", e => aim = (e.clientX/W - .5)*1.6, {passive:true});
  if(calm) return draw(0);
  (function loop(t){ if(!document.hidden) draw(t); requestAnimationFrame(loop); })(0);
})();

/* ---------- frost ---------- */
const frost = (() => {
  const c = $("#frost"), x = c.getContext("2d"), img = new Image(); let W, H, s = 1, stage = 0, wiped = 0;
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
    melt(level){ // 1, 2, 3
      stage = level; const n = [0,9,16,40][level], D = Math.hypot(W,H), t0 = performance.now(), dur = calm ? 1 : level === 3 ? 1700 : 1300;
      const drops = Array.from({length:n}, (_,i) => { const a = i*2.4 + Math.random(), q = D*(.12 + .42*Math.sqrt((i+.5)/n)); return [W/2+Math.cos(a)*q*W/D*1.25, H/2+Math.sin(a)*q*H/D*1.25, D*(level === 3 ? .2 : .11)*(.7+Math.random()*.6), Math.random()*.35]; });
      return new Promise(done => (function f(t){ const k = Math.min(1,(t-t0)/dur); drops.forEach(d => { const e = Math.max(0,(k-d[3])/(1-d[3])); if(e > 0) rub(d[0],d[1],d[2]*(1-(1-e)**3)+1,.14); }); k < 1 ? requestAnimationFrame(f) : done(); })(t0));
    }
  };
})();

/* ---------- the questions ---------- */
const ask = $("#ask"), q = $("#q"), before = $("#before"), answers = $("#answers"), well = $("#well");
async function show(id, question, options, lead = ""){
  ask.classList.add("out"); await wait(calm ? 0 : 260);
  before.hidden = !lead; before.textContent = lead; q.textContent = question; answers.replaceChildren();
  const picked = new Promise(res => options.forEach(o => { const b = document.createElement("button"); b.type = "button"; b.textContent = o; b.onclick = () => { wake(); res(o); }; answers.append(b); }));
  ask.classList.remove("out","pop"); void ask.offsetWidth; ask.classList.add("pop");
  if(id !== "first") q.focus({preventScroll:true});
  say(id, (lead ? lead + " " : "") + question);
  return picked;
}
async function gate(){
  document.body.classList.add("gated"); $("#main").inert = true;
  let a = await show("first", "Is today your birthday?", ["Yes","No"]), birthday = a === "Yes";
  if(!birthday && isBirthday){ a = await show("q1no", "Is today your birthday?", ["Yes, it is","Really, no"], "No? The snow says otherwise."); birthday = a === "Yes, it is"; }
  frost.melt(1);
  let who = NAME;
  a = await show(birthday ? "q2" : "q2b", `Is your name ${NAME}?`, ["Yes","No"], birthday ? "I thought so." : "Another day, then.");
  if(a === "No"){ a = await show("q2no", "Then what do they call you?", ["B-Dash","Snowflake","Snow Tiger","Princess","I'm a guest"], "Hmm."); who = a === "I'm a guest" ? "" : a; }
  frost.melt(2);
  const when = part === "morning" ? "this morning" : part === "afternoon" ? "this afternoon" : "this evening";
  a = await show("q3" + part, `Are you happy ${when}?`, ["Yes","No"], who === "" ? "A guest. Come in, mind the snow." : who === NAME ? "There you are." : `I knew it was you, ${who}.`);
  ask.classList.add("out"); ask.inert = true; $("#hint").classList.add("off"); await wait(300); ask.hidden = true; ask.style.display = "none";
  if(a === "No"){ well.style.fontSize = "clamp(2.2rem,8vw,4.4rem)"; well.textContent = "That's alright. You don't have to be."; well.classList.add("on"); await say("sad", well.textContent); well.classList.remove("on"); await wait(500); well.style.fontSize = ""; }
  well.textContent = "Well then."; well.classList.add("on");
  await Promise.all([say("well","Well then."), wait(1300)]); well.classList.remove("on");
  store.set("met", "1"); store.set("bday", birthday ? "1" : "");
  await frost.melt(3);
  enter(birthday, who || NAME, true);
}
function enter(birthday, who, ceremony){
  const [one, two] = birthday ? ["Happy Birthday,", NAME] : [`Good ${part},`, NAME];
  $("#headline").innerHTML = `<span>${one}</span> <span>${two}</span>`;
  $("#sub").textContent = birthday ? "Long live the Ice Queen." : `Day ${today} of 365. Come and see which window is lit.`;
  if(!birthday) $("#down").href = "#poetry";
  document.title = birthday ? `Happy Birthday, ${NAME}` : `For ${NAME}`;
  $("#gate").classList.add("gone"); $("#main").inert = false; document.body.classList.remove("gated");
  setTimeout(() => $("#gate").style.display = "none", 1300);
  if(ceremony){ $("#headline").focus({preventScroll:true}); say(birthday ? "hb" : "hello", `${one} ${two}!`).then(ok => { if(ok && birthday) musicBox(); }); }
}
$("#again").onclick = () => { store.set("met",""); hush(); location.href = location.pathname + (params.get("date") ? "?date=" + params.get("date") : ""); };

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
    await new Promise(done => { a.ontimeupdate = () => { if(playing !== run) return done(); let i = LINES.findLastIndex(l => l[0] <= a.currentTime); if(i > at) put(at = i); }; a.onended = done; a.onerror = done; a.play().catch(done); });
  } else for(let i = 0; i < LINES.length && playing === run; i++){ put(i); if(!await say("t"+i, LINES[i][2])) break; await wait(350); }
  if(playing === run){ playing = 0; play.textContent = "Hear it again"; }
};

/* ---------- 365 windows ---------- */
const byDay = new Map(POEMS.map(p => [p.day,p])), lit = POEMS.filter(p => p.day <= today).map(p => p.day).sort((a,b) => a-b);
let shown = lit[lit.length-1];
const castle = $("#castle");
$("#count").textContent = `${lit.length} of 365 windows lit.`;
const roofs = ['<path d="M50 0 88 60H12Z"/>','<path d="M50 8 74 60H26Z"/><path d="M8 34 24 60H0Z"/><path d="M92 34 100 60H76Z"/>','<path d="M0 44h14v8h14v-8h14v8h16v-8h14v8h14v-8h14v16H0Z"/>'];
for(let m = 0, n = 1; m < 12; m++){
  const start = dayDate(n), end = new Date(DAY1[0], DAY1[1]+m+1, 26), t = document.createElement("div"); t.className = "tower";
  t.innerHTML = `<svg viewBox="0 0 100 60" aria-hidden="true">${roofs[m%3]}</svg><div class="wall"><h3>${brief(start)} to ${brief(end)}</h3></div>`;
  const wall = t.lastChild;
  for(; n <= 365 && dayDate(n) <= end; n++){
    const d = n, b = document.createElement("button"), on = lit.includes(d); b.type = "button"; b.className = "win" + (on ? " lit" : ""); b.dataset.d = d; b.tabIndex = on ? 0 : -1;
    b.setAttribute("aria-label", `${nice(dayDate(d))}, ${on ? byDay.get(d).title : "not lit yet"}`); b.innerHTML = `<i>${dayDate(d).getDate()}</i>`;
    b.onclick = () => { if(on){ openPoem(d); $("#poem").scrollIntoView({block:"center"}); $("#poem").focus({preventScroll:true}); $("#darknote").textContent = "Tap a lit window to open its poem."; }
      else $("#darknote").textContent = d > today ? `This one lights on ${nice(dayDate(d))}.` : `The poem for ${nice(dayDate(d))} is still being written.`; };
    wall.append(b);
  }
  castle.append(t);
}
function openPoem(d){
  shown = d; const p = byDay.get(d), el = $("#poem"); el.replaceChildren();
  const w = document.createElement("p"), h = document.createElement("h3"), v = document.createElement("div"); w.className = "when"; v.className = "v";
  w.textContent = `Day ${d}, ${nice(dayDate(d))}`; h.textContent = p.title; let gap = false;
  p.lines.forEach(s => { if(!s){ gap = true; return; } const l = document.createElement("p"); l.textContent = s; if(gap) l.className = "gap"; gap = false; v.append(l); });
  el.append(w,h,v); castle.querySelectorAll(".open").forEach(b => b.classList.remove("open")); castle.querySelector(`[data-d="${d}"]`).classList.add("open");
  const i = lit.indexOf(d); $("#prev").disabled = i <= 0; $("#next").disabled = i >= lit.length-1; reading = false; $("#read").textContent = "Read it to me";
}
let reading = false;
$("#prev").onclick = () => { hush(); openPoem(lit[lit.indexOf(shown)-1]); };
$("#next").onclick = () => { hush(); openPoem(lit[lit.indexOf(shown)+1]); };
$("#read").onclick = async () => { const b = $("#read"); if(reading){ hush(); reading = false; b.textContent = "Read it to me"; return; }
  playing = 0; play.textContent = "Hear it"; reading = true; b.textContent = "Stop reading"; const p = byDay.get(shown); if(await say("p"+shown, p.title + ". " + p.lines.join(" "))){ reading = false; b.textContent = "Read it to me"; } };
openPoem(shown);
{ const tw = castle.querySelector(".open").closest(".tower"); castle.scrollLeft = Math.max(0, tw.offsetLeft - castle.offsetLeft - 20); }

/* ---------- begin ---------- */
if(store.get("met") && !params.has("ask")) enter(isBirthday && !!store.get("bday"), NAME, false); else gate();
