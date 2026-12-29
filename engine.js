(function (root) {
  const WIDTH = 800, HEIGHT = 480, RADIUS = 12;
  function create(seed = 1) {
    return { x: 110, y: HEIGHT / 2, score: 0, lives: 3, time: 0, chain: 0, chainTime: 0, phase: 0, cooldown: 0, level: 1, surge: 0, surgeCooldown: 0, facing: 1,
      spawn: 0, seed: seed >>> 0, objects: [], ended: false };
  }
  function random(s) {
    s.seed = (Math.imul(1664525, s.seed) + 1013904223) >>> 0;
    return s.seed / 4294967296;
  }
  function step(state, input, dt) {
    if (state.ended || !Number.isFinite(dt) || dt <= 0) return state;
    dt = Math.min(dt, 0.05);
    const s = { ...state, objects: state.objects.map(o => ({ ...o })) };
    let dx = Number(!!input.right) - Number(!!input.left);
    const dy = Number(!!input.down) - Number(!!input.up);
    
    if (dx) s.facing = dx;
    s.surge = Math.max(0, s.surge - dt);
    s.surgeCooldown = Math.max(0, s.surgeCooldown - dt);
    if (input.surge && !s.surgeCooldown) {
      s.surge = 0.3;
      s.surgeCooldown = 5;
    }
    if (s.surge > 0) { dx = s.facing; }
    const norm = Math.hypot(dx, s.surge > 0 ? 0 : dy) || 1;
    const velocity = s.surge > 0 ? 600 : 270;
    s.x = Math.max(RADIUS, Math.min(WIDTH - RADIUS, s.x + dx / norm * velocity * dt));
    s.y = Math.max(RADIUS, Math.min(HEIGHT - RADIUS, s.y + (s.surge > 0 ? 0 : dy) / norm * velocity * dt));
    s.time += dt;
    s.level = Math.min(5, 1 + Math.floor(s.time / 20));
    s.phase = Math.max(0, s.phase - dt);
    s.cooldown = Math.max(0, s.cooldown - dt);
    if (input.pulse && !s.cooldown) {
      s.phase = 0.45;
      s.cooldown = 4;
    }
    s.chainTime = Math.max(0, s.chainTime - dt);
    if (!s.chainTime) s.chain = 0;
    s.spawn -= dt;
    if (s.spawn <= 0) {
      const kind = random(s) < 0.48 ? "star" : "drift";
      s.objects.push({ x: WIDTH + 20, y: 24 + random(s) * (HEIGHT - 48),
        radius: kind === "star" ? 11 : 19 + random(s) * 10, kind });
      s.spawn = Math.max(0.38, 1.05 - (s.level - 1) * 0.12 - s.time * 0.003);
    }
    const speed = Math.min(420, 155 + s.time * 1.5 + (s.level - 1) * 25);
    s.objects = s.objects.filter(o => {
      o.x -= speed * dt;
      if (Math.hypot(o.x - s.x, o.y - s.y) < o.radius + RADIUS) {
        if (o.kind !== "star" && s.phase > 0) return true;
        if (o.kind === "star") {
          s.chain = Math.min(5, s.chain + 1);
          s.chainTime = 3;
          s.score += 100 * s.chain;
        } else {
          s.lives = Math.max(0, s.lives - 1);
          s.chain = 0;
          s.chainTime = 0;
        }
        return false;
      }
      return o.x > -40;
    });
    s.ended = s.lives === 0;
    return s;
  }
  const api = { WIDTH, HEIGHT, RADIUS, create, step };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Orbit = api;
})(globalThis);



