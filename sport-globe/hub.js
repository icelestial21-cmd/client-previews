/* LexStop Media: The Hub (threads & discussions), adapted from the CSQ Locker Room.
   Preview build: posts, likes and replies are stored in this browser only. */
(function () {
  var KEY = "lexstop-hub-v1";
  var SEED = [
    { id: "p1", user: "Richard McLarty", host: true, tag: "Sports", mins: 95, likes: 212, pinned: true,
      text: "Big question for the week: should Jamaica host the 2031 Women's World Cup? Are we ready, or are we dreaming? Drop your take below 👇",
      replies: [["TrackFan876", "Ready if the government commits to the stadiums now, not in 2030."], ["KingstonKid", "We hosted bigger events before. Let's go!"]] },
    { id: "p2", user: "KingstonKid", tag: "Caribbean", mins: 42, likes: 88,
      text: "Cost of living debate: are wages keeping up anywhere in the Caribbean right now? Feels like everything doubled.",
      replies: [["BajanVibes", "Not in Barbados either. Groceries alone..."]] },
    { id: "p3", user: "TorontoYaadie", tag: "Diaspora", mins: 180, likes: 141,
      text: "Settle it once and for all: best patty spot in the GTA? Scarborough people, I'm waiting 😂", replies: [] },
    { id: "p4", user: "TrackFan876", tag: "Sports", mins: 300, likes: 67,
      text: "Who's the next big sprint star coming out of Champs this year? I've got my eye on a few Class 2 names.", replies: [] },
    { id: "p5", user: "BajanVibes", tag: "Culture", mins: 600, likes: 54,
      text: "Which island does Carnival best? No fighting in the replies please 🎉", replies: [["TorontoYaadie", "Trinidad. Next question."]] }
  ];
  // breaking ticker: duplicate items for a seamless loop
  var tr = document.querySelector(".brk-track"); if (tr) tr.innerHTML += tr.innerHTML;
  // giveaway countdown (demo: end of the current month)
  var cd = document.querySelector("[data-count]");
  if (cd) {
    var d = new Date(), end = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59);
    var tick = function () { var ms = Math.max(0, end - new Date()), b = cd.querySelectorAll("b");
      b[0].textContent = String(Math.floor(ms / 864e5)).padStart(2, "0"); b[1].textContent = String(Math.floor(ms / 36e5) % 24).padStart(2, "0"); b[2].textContent = String(Math.floor(ms / 6e4) % 60).padStart(2, "0"); };
    tick(); setInterval(tick, 30000);
  }
  var S; try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { S = {}; }
  S.mine = S.mine || []; S.liked = S.liked || {}; S.rep = S.rep || {};
  var filter = "all", sort = "hot", open = {};
  var save = function () { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  var esc = function (t) { return String(t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var ini = function (n) { return n.split(/\s+/).map(function (w) { return w[0]; }).join("").slice(0, 2).toUpperCase(); };
  var ago = function (m) { return m < 1 ? "just now" : m < 60 ? m + "m" : m < 1440 ? Math.round(m / 60) + "h" : Math.round(m / 1440) + "d"; };
  var heart = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.8 4.5c2.1 0 3.6 1.2 4.4 2.5.8-1.3 2.3-2.5 4.4-2.5 3.8 0 5.9 3.9 4.4 7.3C19.5 16.4 12 21 12 21Z"/></svg>';
  var bubble = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z"/></svg>';
  var share = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7M16 6l-4-4-4 4M12 2v14"/></svg>';
  var feed = document.getElementById("hubFeed"); if (!feed) return;

  function all() {
    var now = Date.now();
    var mine = S.mine.map(function (p) { return Object.assign({}, p, { mins: Math.round((now - p.at) / 60000), replies: [] }); });
    return mine.concat(SEED).map(function (p) {
      var extra = S.rep[p.id] || [];
      return Object.assign({}, p, { allReplies: (p.replies || []).concat(extra.map(function (t) { return ["You", t]; })), liked: !!S.liked[p.id] });
    });
  }
  function render() {
    var list = all().filter(function (p) { return filter === "all" || p.tag === filter; });
    list.sort(function (a, b) {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      if (sort === "new") return a.mins - b.mins;
      var sa = (a.likes + (a.liked ? 1 : 0) + a.allReplies.length * 4) / Math.pow(a.mins / 60 + 2, 1.2);
      var sb = (b.likes + (b.liked ? 1 : 0) + b.allReplies.length * 4) / Math.pow(b.mins / 60 + 2, 1.2);
      return sb - sa;
    });
    feed.innerHTML = list.length ? list.map(function (p) {
      var you = p.user === "You";
      return '<article class="post' + (p.pinned ? " pinned" : "") + '" data-id="' + p.id + '">' +
        '<div class="p-head"><span class="av' + (p.host ? " host" : "") + '">' + (you ? "YOU" : ini(p.user)) + '</span><div class="p-who"><b>' + esc(p.user) + (p.host ? '<span class="p-badge">Host</span>' : "") + (p.pinned ? '<span class="p-badge">📌 Pinned</span>' : "") + '</b><span>' + ago(p.mins) + ' ago</span></div><span class="p-tag">' + esc(p.tag) + '</span></div>' +
        '<p class="p-text">' + esc(p.text) + '</p>' +
        '<div class="p-acts"><button type="button" data-act="like" class="' + (p.liked ? "on" : "") + '" aria-pressed="' + p.liked + '">' + heart + (p.likes + (p.liked ? 1 : 0)) + '</button>' +
        '<button type="button" data-act="reply" aria-expanded="' + !!open[p.id] + '">' + bubble + p.allReplies.length + ' ' + (p.allReplies.length === 1 ? "reply" : "replies") + '</button>' +
        '<button type="button" data-act="share">' + share + 'Share</button></div>' +
        (open[p.id] ? '<div class="replies">' + p.allReplies.map(function (r) { return '<div class="reply"><span class="av sm">' + (r[0] === "You" ? "YOU" : ini(r[0])) + '</span><p><b>' + esc(r[0]) + '</b>' + esc(r[1]) + '</p></div>'; }).join("") +
          '<form class="reply-form" data-reply="' + p.id + '"><label class="sr" for="r-' + p.id + '">Reply</label><input id="r-' + p.id + '" maxlength="200" placeholder="Write a reply..." required><button type="submit">Reply</button></form></div>' : "") +
        '</article>';
    }).join("") : '<p class="mono" style="padding:20px 0">No threads here yet. Start one above.</p>';
  }

  feed.addEventListener("click", function (e) {
    var b = e.target.closest("button[data-act]"); if (!b) return;
    var id = b.closest(".post").dataset.id;
    if (b.dataset.act === "like") { S.liked[id] = !S.liked[id]; save(); render(); if (S.liked[id]) { var nb = feed.querySelector('.post[data-id="' + id + '"] [data-act=like]'); if (nb) nb.classList.add("pop"); } }
    if (b.dataset.act === "reply") { open[id] = !open[id]; render(); var i = document.getElementById("r-" + id); if (i) i.focus(); }
    if (b.dataset.act === "share") { var u = location.href.split("#")[0] + "#hub"; if (navigator.share) navigator.share({ title: "LexStop Media · The Hub", url: u }).catch(function () {}); else if (navigator.clipboard) { navigator.clipboard.writeText(u); b.lastChild.textContent = "Link copied"; } }
  });
  feed.addEventListener("submit", function (e) {
    var f = e.target.closest("form[data-reply]"); if (!f) return; e.preventDefault();
    var t = f.querySelector("input").value.trim(); if (!t) return;
    var id = f.dataset.reply; (S.rep[id] = S.rep[id] || []).push(t); save(); open[id] = true; render();
  });
  var comp = document.getElementById("hubCompose"), txt = document.getElementById("hubText"), cnt = document.getElementById("hubCount");
  if (txt) txt.addEventListener("input", function () { cnt.textContent = 280 - txt.value.length; });
  if (comp) comp.addEventListener("submit", function (e) {
    e.preventDefault(); var t = txt.value.trim(); if (!t) return;
    S.mine.unshift({ id: "m" + Date.now(), user: "You", tag: document.getElementById("hubTag").value, text: t, likes: 0, at: Date.now() });
    save(); txt.value = ""; cnt.textContent = "280"; sort = "new"; syncSort(); render();
  });
  document.querySelectorAll("[data-hub-filter] button").forEach(function (b) {
    b.addEventListener("click", function () { filter = b.dataset.f; document.querySelectorAll("[data-hub-filter] button").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); render(); });
  });
  function syncSort() { document.querySelectorAll("[data-sort]").forEach(function (x) { x.setAttribute("aria-pressed", x.dataset.sort === sort); }); }
  document.querySelectorAll("[data-sort]").forEach(function (b) { b.addEventListener("click", function () { sort = b.dataset.sort; syncSort(); render(); }); });
  render();

})();
