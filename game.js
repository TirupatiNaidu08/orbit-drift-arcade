const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const byId = id => document.getElementById(id);
let state = Orbit.create(), running = false, last = 0, best = 0;
const keys = {};
try { best = Number(localStorage.getItem("orbit-best")) || 0; } catch {}
byId("best").textContent = best;
function draw() {
  const gradient = ctx.createLinearGradient(0, 0, 800, 480);
  gradient.addColorStop(0, "#171a36"); gradient.addColorStop(1, "#34204a");
  ctx.fillStyle = gradient; ctx.fillRect(0, 0, 800, 480);
  for (let i = 0; i < 100; i++) {
    const x = ((i * 137.51 - state.time * (12 + i % 4 * 7)) % 800 + 800) % 800;
    ctx.fillStyle = i % 3 ? "#ffffff66" : "#88e4db99";
    ctx.fillRect(x, (i * 73.7) % 480, i % 3 + 1, i % 3 + 1);
  }
  for (const o of state.objects) {
    ctx.save(); ctx.translate(o.x, o.y);
    ctx.fillStyle = o.kind === "star" ? "#ffd477" : "#b58bff";
    ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 14;
    ctx.beginPath();
    if (o.kind === "star") {
      for (let i = 0; i < 10; i++) {
        const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? o.radius * .45 : o.radius;
        if (!i) ctx.moveTo(Math.cos(a)*r, Math.sin(a)*r);
        else ctx.lineTo(Math.cos(a)*r, Math.sin(a)*r);
      }
      ctx.closePath();
    } else ctx.arc(0, 0, o.radius, 0, Math.PI * 2);
    ctx.fill();
    if (o.kind !== "star") {
      ctx.shadowBlur = 0; ctx.strokeStyle = "#39295f"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0,0,o.radius*.65,0,Math.PI*2); ctx.stroke();
    }
    ctx.restore();
  }
  ctx.save(); ctx.translate(state.x, state.y);
  ctx.shadowBlur = 18; ctx.shadowColor = "#85e5db"; ctx.fillStyle = "#85e5db";
  ctx.beginPath(); ctx.moveTo(16,0); ctx.lineTo(-10,-11); ctx.lineTo(-5,0); ctx.lineTo(-10,11); ctx.closePath(); ctx.fill();
  ctx.restore();
}
function updateHud() {
  byId("chain").textContent = "×" + Math.max(1, state.chain) + (state.chainTime > 0 ? " · " + Math.ceil(state.chainTime) + "s" : "");
  byId("score").textContent = state.score; byId("lives").textContent = state.lives;
  if (state.score > best) {
    best = state.score; byId("best").textContent = best;
    try { localStorage.setItem("orbit-best", String(best)); } catch {}
  }
}
function frame(t) {
  if (running) {
    if (last) state = Orbit.step(state, keys, (t-last)/1000);
    last = t; updateHud();
    if (state.ended) {
      running = false; byId("overlay").hidden = false;
      byId("message").textContent = "Run complete · " + state.score;
      byId("start").textContent = "Play again";
    }
  } else last = 0;
  draw(); requestAnimationFrame(frame);
}
byId("start").addEventListener("click", () => {
  if (state.ended || !state.time) state = Orbit.create();
  running = true; last = 0; byId("overlay").hidden = true;
  byId("pause").textContent = "Pause"; updateHud();
});
function pause() {
  if (state.ended || !state.time) return;
  running = false; last = 0;
  byId("overlay").hidden = false; byId("message").textContent = "Paused";
  byId("start").textContent = "Resume"; byId("pause").textContent = "Paused";
}
byId("pause").addEventListener("click", pause);
const mapping = { ArrowLeft:"left", a:"left", ArrowRight:"right", d:"right",
  ArrowUp:"up", w:"up", ArrowDown:"down", s:"down" };
window.addEventListener("keydown", e => {
  const k = mapping[e.key]; if (k && running) { e.preventDefault(); keys[k] = true; }
});
window.addEventListener("keyup", e => { const k = mapping[e.key]; if (k) keys[k] = false; });
function clearKeys() { for (const k of Object.keys(keys)) keys[k] = false; }
window.addEventListener("blur", () => { clearKeys(); pause(); });
document.querySelectorAll("[data-key]").forEach(button => {
  const k = button.dataset.key;
  button.addEventListener("pointerdown", e => { e.preventDefault(); keys[k] = true; button.setPointerCapture(e.pointerId); });
  for (const event of ["pointerup", "pointercancel", "lostpointercapture"])
    button.addEventListener(event, () => { keys[k] = false; });
});
requestAnimationFrame(frame);

