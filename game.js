const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const byId = id => document.getElementById(id);
let state = Orbit.create(), running = false, last = 0, best = 0;
const keys = {};
let pulseRequested = false, surgeRequested = false, pointer = null;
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
  ctx.strokeStyle = "#8db8d018"; ctx.lineWidth = 1;
  const gridOffset = (state.time * 45) % 40;
  for (let x=-gridOffset;x<800;x+=40) { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,480); ctx.stroke(); }
  for (let y=0;y<480;y+=40) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(800,y); ctx.stroke(); }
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
  ctx.save(); ctx.translate(state.x, state.y); ctx.scale(state.facing,1);
  if (state.phase > 0) {
    ctx.strokeStyle = "#ffd477"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0,0,22,0,Math.PI*2); ctx.stroke();
  }
  ctx.shadowBlur = 18; ctx.shadowColor = "#85e5db"; ctx.fillStyle = "#85e5db";
  ctx.beginPath(); ctx.moveTo(16,0); ctx.lineTo(-10,-11); ctx.lineTo(-5,0); ctx.lineTo(-10,11); ctx.closePath(); ctx.fill();
  ctx.restore();
}
function updateHud() {
  byId("chain").textContent = "×" + Math.max(1, state.chain) + (state.chainTime > 0 ? " · " + Math.ceil(state.chainTime) + "s" : "");
  const titles = ["Launch","Crosswind","Belt","Vortex","Zenith"];
  byId("level").textContent = "Level " + state.level + " · " + titles[state.level-1];
  byId("progress").value = state.level === 5 ? 20 : state.time % 20;
  byId("surge").textContent = state.surgeCooldown > 0 ? "Surge · " + Math.ceil(state.surgeCooldown) + "s" : "Surge · ready";
  byId("surge").disabled = !running || state.surgeCooldown > 0;
  byId("score").textContent = state.score; byId("lives").textContent = state.lives;
  byId("pulse").textContent = state.cooldown > 0 ? "Phase · " + Math.ceil(state.cooldown) + "s" : "Phase · ready";
  byId("pulse").disabled = !running || state.cooldown > 0;
  if (state.score > best) {
    best = state.score; byId("best").textContent = best;
    try { localStorage.setItem("orbit-best", String(best)); } catch {}
  }
}
function frame(t) {
  if (running) {
    if (last) {
      state = Orbit.step(state, { ...keys, pulse: pulseRequested, surge: surgeRequested }, (t-last)/1000);
      pulseRequested = false; surgeRequested = false;
    }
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
  running = true; last = 0; byId("overlay").hidden = true; byId("start").blur();
  byId("pause").textContent = "Pause"; updateHud();
});
function pause() {
  if (state.ended || !state.time) return;
  running = false; last = 0;
  clearKeys(); pointer = null; pulseRequested = false; surgeRequested = false;
  byId("overlay").hidden = false; byId("message").textContent = "Paused";
  byId("start").textContent = "Resume"; byId("pause").textContent = "Paused";
}
byId("pause").addEventListener("click", pause);
const layouts = {
  wasd: {w:"up",a:"left",s:"down",d:"right"},
  arrows: {ArrowUp:"up",ArrowLeft:"left",ArrowDown:"down",ArrowRight:"right"},
  ijkl: {i:"up",j:"left",k:"down",l:"right"}
};
function clearKeys() { for (const k of Object.keys(keys)) keys[k] = false; }
function pulse() { if (running && !state.cooldown) pulseRequested = true; }
byId("pulse").addEventListener("click", pulse);
function surge() { if (running && !state.surgeCooldown) surgeRequested = true; }
byId("surge").addEventListener("click", surge);
document.querySelectorAll("[data-dir]").forEach(button => {
  const direction = button.dataset.dir;
  button.addEventListener("pointerdown", e => {
    e.preventDefault(); if (!running) return;
    keys[direction] = true; button.setPointerCapture(e.pointerId);
  });
  for (const event of ["pointerup","pointercancel","lostpointercapture"])
    button.addEventListener(event, () => { keys[direction] = false; });
});
byId("layout").addEventListener("change", () => {
  clearKeys();
  const name = byId("layout").value;
  byId("layout").blur();
  byId("hint").textContent = "Move with " + (name === "arrows" ? "arrow keys" : name.toUpperCase()) + ". Space phases. Shift surges.";
});
window.addEventListener("keydown", e => {
  if (e.target instanceof HTMLSelectElement) return;
  if ((e.code === "ShiftLeft" || e.code === "ShiftRight") && running) { if (!e.repeat) surge(); return; }
  if (e.code === "Space" && running) { e.preventDefault(); if (!e.repeat) pulse(); return; }
  const k = layouts[byId("layout").value][e.key.length === 1 ? e.key.toLowerCase() : e.key];
  if (k && running) { e.preventDefault(); keys[k] = true; }
});
window.addEventListener("keyup", e => {
  const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  for (const layout of Object.values(layouts)) if (layout[key]) keys[layout[key]] = false;
});
function steer(e) {
  if (!pointer || e.pointerId !== pointer.id) return;
  clearKeys();
  const dx=e.clientX-pointer.x, dy=e.clientY-pointer.y;
  if (Math.abs(dx)>8) keys[dx>0?"right":"left"]=true;
  if (Math.abs(dy)>8) keys[dy>0?"down":"up"]=true;
}
canvas.addEventListener("pointerdown", e => {
  if (!running || e.pointerType === "mouse") return;
  pointer={id:e.pointerId,x:e.clientX,y:e.clientY};
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener("pointermove", steer);
for (const event of ["pointerup","pointercancel","lostpointercapture"])
  canvas.addEventListener(event, e => {
    if (pointer && pointer.id === e.pointerId) { pointer=null; clearKeys(); }
  });
window.addEventListener("blur", () => { clearKeys(); pointer=null; pause(); });
requestAnimationFrame(frame);



