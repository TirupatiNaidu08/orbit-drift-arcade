const test = require("node:test");
const assert = require("node:assert/strict");
const {create, step, WIDTH, HEIGHT, RADIUS} = require("./engine.js");
test("initial state is playable", () => {
  const s = create(); assert.equal(s.lives, 3); assert.equal(s.score, 0); assert.equal(s.ended, false);
});
test("seeded runs are repeatable", () => {
  let a = create(42), b = create(42);
  for (let i=0;i<100;i++) { a=step(a,{},.02); b=step(b,{},.02); }
  assert.deepEqual(a,b);
});
test("movement stays inside the field", () => {
  let s=create(); for(let i=0;i<200;i++) s=step(s,{left:true,up:true},.05);
  assert.equal(s.x,RADIUS); assert.equal(s.y,RADIUS);
  assert.ok(s.x <= WIDTH && s.y <= HEIGHT);
});
test("collecting a star adds score without losing a life", () => {
  const s=create(); s.objects=[{x:s.x,y:s.y,radius:11,kind:"star"}];
  const next=step(s,{},.01); assert.equal(next.score,100); assert.equal(next.lives,3);
  assert.equal(s.objects.length,1);
});
test("last collision ends run", () => {
  const s=create(); s.lives=1; s.objects=[{x:s.x,y:s.y,radius:20,kind:"drift"}];
  const next=step(s,{},.01); assert.equal(next.lives,0); assert.equal(next.ended,true);
  assert.equal(step(next,{},.01),next);
});
test("invalid time does not advance", () => {
  const s=create(); assert.equal(step(s,{},NaN),s); assert.equal(step(s,{},0),s);
});
test("long frames are capped", () => assert.equal(step(create(),{},10).time,.05));

test("rapid stars build a capped score chain", () => {
  let s = create();
  for (let i=0;i<6;i++) {
    s = {...s, objects:[{x:s.x,y:s.y,radius:11,kind:"star"}]};
    s = step(s,{},.01);
  }
  assert.equal(s.chain,5);
  assert.equal(s.score,2000);
});
test("chain expires after three seconds", () => {
  let s = {...create(), chain:3, chainTime:.01};
  s = step(s,{},.02);
  assert.equal(s.chain,0); assert.equal(s.chainTime,0);
});
test("obstacles break the chain", () => {
  const s = {...create(), chain:3, chainTime:2};
  s.objects=[{x:s.x,y:s.y,radius:20,kind:"drift"}];
  const next=step(s,{},.01);
  assert.equal(next.chain,0); assert.equal(next.chainTime,0); assert.equal(next.lives,2);
});

test("pulse grants brief phase and starts cooldown", () => {
  const s=step(create(),{pulse:true},.01);
  assert.equal(s.phase,.45); assert.equal(s.cooldown,4);
  const next=step(s,{pulse:true},.05);
  assert.ok(next.phase < s.phase); assert.ok(next.cooldown < s.cooldown);
});
test("phased player passes obstacles without losing a life", () => {
  const s=create(); s.objects=[{x:s.x,y:s.y,radius:20,kind:"drift"}];
  const next=step(s,{pulse:true},.01);
  assert.equal(next.lives,3); assert.equal(next.objects[0].kind,"drift");
});
test("phase expires and can be activated again after cooldown", () => {
  let s=step(create(),{pulse:true},.01);
  for(let i=0;i<81;i++) s=step(s,{ },.05);
  assert.equal(s.phase,0); assert.equal(s.cooldown,0);
  assert.equal(step(s,{pulse:true},.01).phase,.45);
});

test("horizontal controls move forward and backward", () => {
  const s=create();
  assert.ok(step(s,{right:true},.05).x > s.x);
  assert.ok(step(s,{left:true},.05).x < s.x);
  assert.equal(step(s,{left:true},.05).facing,-1);
});
test("surge moves in facing direction and recharges", () => {
  const s=step(create(),{left:true},.01);
  const next=step(s,{surge:true},.05);
  assert.ok(next.x < s.x); assert.equal(next.surgeCooldown,5);
  assert.ok(step(next,{surge:true},.05).surge < next.surge);
});
test("levels advance and cap at five", () => {
  const s={...create(),time:19.99};
  assert.equal(step(s,{},.02).level,2);
  assert.equal(step({...create(),time:100}, {},.01).level,5);
});
