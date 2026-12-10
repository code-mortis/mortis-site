// The orange crow walks on the top border of the hero pull request and eats the ladybugs that crawl around it.
// Between ladybugs it looks around and hops; after a few quiet seconds it yawns and sleeps until one comes near.
// Ported from the "Crow E · Orange chibi crow" canvas mockup. Bird shapes use bird units: feet at the origin, facing right.

const E = (cx: number, cy: number, rx: number, ry: number) =>
  `M${cx - rx} ${cy} A${rx} ${ry} 0 1 0 ${cx + rx} ${cy} A${rx} ${ry} 0 1 0 ${cx - rx} ${cy} Z`;

const INK = '#2b211c';
const leg = (name: string, width: number) =>
  `<path data-p="${name}" fill="none" stroke="${INK}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;

const CROW = `<g data-p="crow">
  ${leg('legL', 2.2)}${leg('toesL', 1.5)}${leg('legR', 2.2)}${leg('toesR', 1.5)}
  <g data-p="body">
    <path data-p="tail" d="M-18 -27 L-45 -20 L-40 -26 L-47 -30 L-40 -33 L-45 -39 L-18 -36 Z" fill="#d9532c"/>
    <path d="${E(-2, -30, 20, 16)}" fill="#ff7545"/>
    <path d="${E(4, -26, 11, 9)}" fill="#ff9a72"/>
    <path data-p="wing" d="${E(-6, -30, 13, 9)}" fill="#d9532c"/>
    <g data-p="head"><path d="M7 -71 L11 -79 L15 -71 Z" fill="#ff7545"/>
    <path d="${E(14, -56, 18, 17)}" fill="#ff7545"/>
    <path d="M29 -59 L35 -58 L30 -55 Z" fill="#d9532c"/>
    <g data-p="eye">
      <circle cx="20" cy="-59" r="9.4" fill="${INK}"/>
      <circle cx="20" cy="-59" r="7" fill="#fff"/>
      <circle cx="21.8" cy="-59" r="3.6" fill="#1f1f1f"/>
      <circle cx="23.2" cy="-61" r="1.4" fill="#fff"/>
    </g>
    <path data-p="lid" d="M11 -60 Q20 -51 28 -60" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" opacity="0"/>
    <path data-p="jaw" d="M30 -53 L49 -50 Q41 -47 30 -48 Z" fill="#4a3830"/>
    <path d="M29 -60 Q43 -60 52 -50 L30 -53 Z" fill="${INK}"/></g>
  </g>
</g>`;

const BUG_INK = '#2a1a14';
const BUG = `<path data-p="legsA" fill="none" stroke="${BUG_INK}" stroke-width="1.1" stroke-linecap="round"/>
  <path data-p="legsB" fill="none" stroke="${BUG_INK}" stroke-width="1.1" stroke-linecap="round"/>
  <path d="M8.6 -1.4 l2.6 -2.2 M8.6 1.4 l2.6 2.2" fill="none" stroke="${BUG_INK}" stroke-width="0.9" stroke-linecap="round"/>
  <ellipse rx="6.6" ry="5.6" fill="#e5483b" stroke="${BUG_INK}"/>
  <line x1="-6.4" x2="4.4" stroke="${BUG_INK}" stroke-width="0.8"/>
  <circle cx="-2.2" cy="-2.6" r="1.35" fill="${BUG_INK}"/><circle cx="-2.2" cy="2.6" r="1.35" fill="${BUG_INK}"/>
  <circle cx="2.2" cy="-2.1" r="1.05" fill="${BUG_INK}"/><circle cx="2.2" cy="2.1" r="1.05" fill="${BUG_INK}"/>
  <circle cx="6.9" r="3" fill="${BUG_INK}"/><circle cx="8" cy="-1.1" r="0.6" fill="#fff"/><circle cx="8" cy="1.1" r="0.6" fill="#fff"/>`;

const HINGE = { x: 30, y: -54 };
const LEAN = 50 * Math.PI / 180;
// How far ahead of the feet the beak tip (51, -50) lands at the deepest peck, leaning around the hip (0, -14).
const REACH = 51 * Math.cos(LEAN) + 36 * Math.sin(LEAN);
const CROUCH = 0.1, LAND = 0.24, WAKE = 0.55, BITE = 0.24; // seconds
const SLEEPY = 6.5; // seconds without a ladybug on the top border before the crow falls asleep
const APART = 320; // the ladybugs keep this distance along the border, in px
const STEPS = 80; // the crow lands this far from a ladybug and walks the rest, in px
const TURN = 0.6; // seconds a ladybug needs to turn around
const REST = 220; // the crow rests this far from the corners, in px
const WAKE_NEAR = 170; // how close a ladybug gets before it wakes the crow, in px

type Bug = { el: SVGGElement; s: number; dir: number; turn: number; speed: number; phase: number; alive: boolean; eatenT: number; respawn: number };
type Act = { name: 'look' | 'hop' | 'happy' | 'yawn'; t: number };
const ACT_TIME: Record<Act['name'], number> = { look: 1.1, hop: 0.7, happy: 0.8, yawn: 1.2 };
type Crumb = { x: number; y: number; vx: number; vy: number; life: number; r: number; fill: string };

const f = (n: number) => n.toFixed(2);

function legPaths(a: number): [string, string] {
  // Tripod gait: legs 1 and 3 swing together, leg 2 the other way, and the far side mirrors it.
  const side = (sign: number, k: number) => [-1, 0, 1].map(i => {
    const sw = (i === 0 ? -k : k) * 2.6;
    return `M${f(i * 3.4)} ${sign * 3.4} L${f(i * 3.4 + sw + i * 1.6)} ${sign * 8.6}`;
  }).join(' ');
  return [side(-1, a), side(1, -a)];
}

function crowFoot(hx: number, ax: number, lift: number) {
  // Lower leg tucked under the body, three toes forward and one back; the toes curl while the foot is lifted.
  const ay = -2 - lift, curl = lift * 0.6;
  const pt = (dx: number, dy: number) => `${f(ax + dx)} ${f(ay + dy)}`;
  const toes = [[7.5 - curl, 2 + curl * 0.5], [5.5 - curl, 2.4 + curl * 0.6], [3 - curl * 0.5, 2.2 + curl * 0.4], [-4 + curl * 0.5, 2 + curl * 0.3]];
  return { leg: `M${hx} -17 L${f(ax)} ${f(ay)}`, toes: toes.map(([dx, dy]) => `M${pt(0, 0)} L${pt(dx, dy)}`).join(' ') };
}

export function startCrowHunt(svg: SVGSVGElement, card: HTMLElement) {
  svg.innerHTML = `<g data-p="bugs"></g>${CROW}<g data-p="crumbs"></g>
    <text data-p="nom" text-anchor="middle" font-size="17" font-weight="700" fill="#a64222" opacity="0">nom!</text>
    <text data-p="alert" text-anchor="middle" font-size="22" font-weight="700" fill="#a64222" opacity="0">!</text>
    ${'<text data-p="z" text-anchor="middle" font-weight="700" fill="#a64222" opacity="0">z</text>'.repeat(3)}`;
  const part = <T extends Element>(name: string, root: Element = svg) => root.querySelector<T>(`[data-p="${name}"]`)!;
  const crow = part<SVGGElement>('crow'), body = part<SVGGElement>('body');
  const [legL, toesL, legR, toesR] = ['legL', 'toesL', 'legR', 'toesR'].map(n => part<SVGPathElement>(n));
  const lid = part('lid'), head = part('head'), tail = part('tail'), alert = part('alert'), zs = [...svg.querySelectorAll('[data-p="z"]')];
  const wing = part('wing'), eye = part('eye'), jaw = part('jaw'), nomText = part<SVGTextElement>('nom');
  const bugLayer = part('bugs'), crumbLayer = part('crumbs');

  let w = 0, h = 0, S = 1, P = 0, top = 0, side = 0, arc = 0;
  const r = 16; // the card's corner radius
  const bugs: Bug[] = [];
  let crumbs: Crumb[] = [];
  let nom = 0, nomX = 0, nomY = 0;
  const bird = { x: 0, y: 0, face: -1, mode: 'idle', peckT: 0, phase: 0, walkAmp: 0, idleT: 1.5, wander: 0, blinkT: 2.5, blink: 0, target: null as Bug | null, flap: 0, landT: 0,
    time: 0, bored: 0, act: null as Act | null, sleep: 0, wakeT: 0,
    fly: { t: 0, dur: 1, x0: 0, to: 0, h: 0 } };

  const mod = (s: number) => ((s % P) + P) % P;
  // A ladybug comes back on one side of the card, on its way up to the top border, far from the others.
  // When all the others walk the same way, it walks the other way.
  function comeBack(b: Bug) {
    const others = bugs.filter(o => o.alive);
    const sameWay = others.length > 0 && others.every(o => o.dir === others[0].dir);
    const dir = sameWay ? -others[0].dir : Math.random() < 0.5 ? 1 : -1, up = Math.min(side, 60 + Math.random() * 200);
    const s = dir < 0 ? top + arc + up : P - arc - up;
    if (others.some(o => Math.min(mod(s - o.s), mod(o.s - s)) < APART)) b.respawn = 1;
    else Object.assign(b, { s, dir, turn: dir, alive: true, eatenT: 0 });
  }

  // Point and heading on the card border, clockwise from the top-left corner.
  function pointAt(s: number) {
    s = mod(s);
    if (s < top) return { x: r + s, y: 0, a: 0 };
    s -= top;
    if (s < arc) { const t = s / r; return { x: w - r + Math.sin(t) * r, y: r - Math.cos(t) * r, a: t * 180 / Math.PI }; }
    s -= arc;
    if (s < side) return { x: w, y: r + s, a: 90 };
    s -= side;
    if (s < arc) { const t = s / r; return { x: w - r + Math.cos(t) * r, y: h - r + Math.sin(t) * r, a: 90 + t * 180 / Math.PI }; }
    s -= arc;
    if (s < top) return { x: w - r - s, y: h, a: 180 };
    s -= top;
    if (s < arc) { const t = s / r; return { x: r - Math.sin(t) * r, y: h - r + Math.cos(t) * r, a: 180 + t * 180 / Math.PI }; }
    s -= arc;
    if (s < side) return { x: 0, y: h - r - s, a: 270 };
    const t = (s - side) / r;
    return { x: r - Math.cos(t) * r, y: r - Math.sin(t) * r, a: 270 + t * 180 / Math.PI };
  }

  function spawn(s: number, dir: number) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    el.innerHTML = BUG;
    bugLayer.append(el);
    bugs.push({ el, s, dir, turn: dir, speed: 34, phase: Math.random() * 6, alive: true, eatenT: 0, respawn: 0 });
  }

  function layout() {
    w = card.offsetWidth; h = card.offsetHeight;
    Object.assign(svg.style, { left: card.offsetLeft + 'px', top: card.offsetTop + 'px', width: w + 'px', height: h + 'px' });
    S = w < 560 ? 0.72 : 1.05;
    top = w - 2 * r; side = h - 2 * r; arc = Math.PI * r / 2; P = 2 * top + 2 * side + 4 * arc;
    const edge = r + 40 * S;
    bird.x = Math.max(edge, Math.min(w - edge, bird.x || w * 0.72));
    bird.wander = Math.max(edge, Math.min(w - edge, bird.wander || bird.x));
  }

  function step(dt: number) {
    const reach = REACH * S, minX = r + 40 * S, maxX = w - r - 40 * S;
    bird.time += dt;
    for (const b of bugs) {
      if (!b.alive) {
        b.respawn -= dt;
        if (b.respawn <= 0) comeBack(b);
        continue;
      }
      if (b.eatenT > 0) { b.eatenT += dt; if (b.eatenT > 0.22) { b.alive = false; b.respawn = 11 + Math.random() * 7; } continue; }
      // Two ladybugs that come face to face turn around, so they never meet.
      const facing = bugs.find(o => o.alive && o.eatenT === 0 && o.dir !== b.dir && mod((o.s - b.s) * b.dir) < APART);
      if (facing) { b.dir *= -1; facing.dir *= -1; }
      const turn = b.dir - b.turn;
      b.turn += Math.sign(turn) * Math.min(Math.abs(turn), dt * 2 / TURN);
      b.s += Math.sin(b.turn * Math.PI / 2) * b.speed * dt;
      b.phase += dt * b.speed * 0.5;
    }
    if (bird.mode === 'peck') {
      bird.peckT += dt;
      const b = bird.target;
      if (b && b.alive && b.eatenT === 0 && bird.peckT > BITE) {
        b.eatenT = 0.0001;
        const x = bird.x + bird.face * reach;
        for (let i = 0; i < 7; i++) crumbs.push({ x, y: -4, vx: (Math.random() - 0.5) * 170, vy: -110 - Math.random() * 130, life: 1, r: 1.4 + Math.random() * 1.8, fill: i % 2 ? '#e5483b' : BUG_INK });
        nom = 0.9; nomX = bird.x + bird.face * reach * 0.5; nomY = -77 * S;
      }
      if (bird.peckT > 0.62) { bird.mode = 'idle'; bird.idleT = 0.6 + Math.random(); bird.wander = bird.x; bird.bored = 0; bird.act = { name: 'happy', t: 0 }; }
    } else if (bird.mode === 'fly') {
      // Crouch, then fly in an arc to the landing point.
      const fl = bird.fly;
      fl.t += dt;
      const p = Math.min(1, Math.max(0, fl.t) / fl.dur), e = p < 0.5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2;
      bird.x = fl.x0 + (fl.to - fl.x0) * e;
      bird.y = -fl.h * 4 * p * (1 - p);
      bird.flap += dt * 30;
      if (p >= 1) { bird.mode = 'land'; bird.y = 0; bird.landT = LAND; }
    } else if (bird.mode === 'land') {
      bird.landT -= dt;
      if (bird.landT <= 0) bird.mode = 'idle';
    } else {
      let best: { b: Bug; bx: number } | null = null, bestD = Infinity;
      for (const b of bugs) {
        if (!b.alive || b.eatenT > 0) continue;
        const s = mod(b.s);
        if (s > top) continue;
        const bx = r + s, d = Math.abs(bx - bird.x);
        if (d < bestD) { bestD = d; best = { b, bx }; }
      }
      if (bird.mode === 'sleep') {
        if (best && bestD < WAKE_NEAR * S) { bird.mode = 'wake'; bird.wakeT = WAKE; }
      } else if (bird.mode === 'wake') {
        bird.wakeT -= dt;
        if (bird.wakeT <= 0) bird.mode = 'idle';
      } else if (best) {
        bird.act = null; bird.bored = 0;
        const dirTo = best.bx >= bird.x ? 1 : -1;
        const aim = best.bx + best.b.dir * best.b.speed * BITE; // the ladybug keeps walking until the beak closes
        const stand = Math.max(minX, Math.min(maxX, aim - dirTo * reach));
        const dx = stand - bird.x, gap = (aim - bird.x) * dirTo - reach;
        bird.face = dirTo;
        // Land short of where the ladybug will be, so the crow walks the last steps and never steps back.
        const airTime = CROUCH + 0.45 + Math.abs(dx) / 800 + LAND;
        const to = Math.max(minX, Math.min(maxX, best.bx + best.b.dir * best.b.speed * airTime - dirTo * (reach + STEPS * S)));
        const far = (to - bird.x) * dirTo;
        if (far > 140 * S) {
          bird.mode = 'fly';
          bird.fly = { t: -CROUCH, dur: 0.45 + far / 800, x0: bird.x, to, h: Math.min(60, 25 + far * 0.08) * S };
        } else if (gap < 3) {
          bird.mode = 'peck'; bird.peckT = 0; bird.target = best.b;
        } else if (dx * dirTo > 0) {
          bird.mode = 'walk';
          bird.x += dirTo * Math.min(Math.abs(dx), 150 * dt);
          bird.phase += dt * 13;
        } else bird.mode = 'idle';
      } else {
        // Rest away from the corners: a ladybug that comes up there would already be under the beak.
        const rest = Math.min(REST * S, w * 0.3);
        bird.wander = Math.max(rest, Math.min(w - rest, bird.wander));
        const dx = bird.wander - bird.x;
        bird.bored += dt;
        if (bird.act) {
          bird.mode = 'idle';
          bird.act.t += dt;
          if (bird.act.t >= ACT_TIME[bird.act.name]) {
            if (bird.act.name === 'yawn') bird.mode = 'sleep';
            bird.act = null; bird.bored = bird.mode === 'sleep' ? 0 : bird.bored;
            bird.idleT = 0.4 + Math.random() * 0.8; bird.wander = bird.x;
          }
        } else if (bird.bored > SLEEPY) {
          bird.act = { name: 'yawn', t: 0 };
        } else if (Math.abs(dx) > 2) {
          bird.mode = 'walk'; bird.face = Math.sign(dx);
          bird.x += Math.sign(dx) * Math.min(Math.abs(dx), 70 * dt);
          bird.phase += dt * 9;
        } else {
          bird.mode = 'idle';
          bird.idleT -= dt;
          if (bird.idleT <= 0) {
            const next = (['look', 'hop', null] as const)[Math.floor(Math.random() * 3)];
            if (next) bird.act = { name: next, t: 0 };
            else bird.wander = bird.x + (Math.random() - 0.5) * 260;
            bird.idleT = 0.4 + Math.random() * 0.8;
          }
        }
      }
    }
    const asleep = bird.mode === 'sleep';
    bird.sleep += ((asleep ? 1 : 0) - bird.sleep) * Math.min(1, dt * (asleep ? 2.5 : 14));
    bird.walkAmp += ((bird.mode === 'walk' ? 1 : 0) - bird.walkAmp) * Math.min(1, dt * 10);
    bird.blinkT -= dt;
    if (bird.blinkT <= 0) { bird.blink = 0.14; bird.blinkT = 2.5 + Math.random() * 3; }
    if (bird.blink > 0) bird.blink -= dt;
    for (const c of crumbs) { c.vy += 520 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.life -= dt * 1.7; }
    crumbs = crumbs.filter(c => c.life > 0);
    if (nom > 0) nom -= dt;
  }

  function draw() {
    const amp = bird.walkAmp, sw = Math.sin(bird.phase);
    const bob = -Math.abs(sw) * 3 * amp;
    let lean = 0, jawDeg = 0;
    if (bird.mode === 'peck') {
      lean = Math.sin(Math.min(1, bird.peckT / 0.62) * Math.PI) * 50;
      jawDeg = (bird.peckT < 0.24 ? bird.peckT / 0.24 : Math.max(0, 1 - (bird.peckT - 0.24) / 0.25)) * 28;
    }
    // Every flight pose blends in after take-off and out before touchdown, so nothing jumps on landing.
    const fl = bird.fly, flying = bird.mode === 'fly';
    const p = flying ? Math.min(1, Math.max(0, fl.t) / fl.dur) : 0;
    const flapAmt = flying ? Math.max(0, Math.min(1, p / 0.12, (1 - p) / 0.25)) : 0;
    const tuck = flying ? Math.max(0, Math.min(1, p / 0.1, (1 - p) / 0.3)) : 0;
    if (flying) lean = Math.sin(Math.PI * p) * 14;
    // A dip that starts and ends at zero: a crouch before take-off and a soft settle after touchdown.
    let dip = 0;
    if (flying && fl.t < 0) dip = Math.sin(Math.PI * (fl.t + CROUCH) / CROUCH) * 0.07;
    if (bird.mode === 'land') dip = Math.sin(Math.PI * (1 - bird.landT / LAND)) * 0.09;
    // Idle moves and sleep: how much the head, tail, wing and body leave their normal pose.
    const act = bird.act?.name, q = bird.act ? Math.min(1, bird.act.t / ACT_TIME[bird.act.name]) : 0, swell = Math.sin(Math.PI * q);
    const z = bird.sleep, waking = bird.mode === 'wake' ? Math.sin(Math.PI * (1 - bird.wakeT / WAKE)) : 0;
    let headDeg = 26 * z, tailDeg = 0, wingDeg = 0, hop = waking * 14;
    if (act === 'look') headDeg -= swell * 13;
    if (act === 'hop') { hop = Math.abs(Math.sin(q * Math.PI * 2)) * 10; wingDeg = hop * 3; }
    if (act === 'happy') { hop = Math.abs(Math.sin(q * Math.PI * 2)) * 6; tailDeg = Math.sin(q * Math.PI * 6) * 14; }
    if (act === 'yawn') { headDeg -= swell * 16; jawDeg = swell * 30; }
    const lids = z > 0.5 || (act === 'yawn' && q > 0.25);
    const breath = Math.sin(bird.time * (z > 0.5 ? 1.9 : 2.8)) * (0.008 + 0.018 * z);
    const squash = 1 + 0.045 * Math.sin(bird.phase * 2) * amp - dip + breath - 0.06 * z + (act === 'yawn' ? swell * 0.04 : 0);
    const liftL = Math.max(0, sw) * 4 * amp, liftR = Math.max(0, -sw) * 4 * amp;
    const ease = (from: number, to: number) => from + (to - from) * tuck;
    // In flight the feet tuck up with curled toes.
    const footL = crowFoot(-4, ease(-4 + sw * 8 * amp, -2), ease(liftL, 5));
    const footR = crowFoot(4, ease(4 - sw * 8 * amp, 2), ease(liftR, 5));
    crow.setAttribute('transform', `translate(${f(bird.x)} ${f(bird.y - hop)}) scale(${bird.face * S} ${S})`);
    body.setAttribute('transform', `translate(0 ${f(bob + 10 * z)}) scale(${f(2 - squash)} ${f(squash)}) rotate(${f(lean)} 0 -14)`);
    legL.setAttribute('d', footL.leg); toesL.setAttribute('d', footL.toes);
    legR.setAttribute('d', footR.leg); toesR.setAttribute('d', footR.toes);
    wing.setAttribute('transform', `rotate(${f(-10 + wingDeg + Math.sin(bird.phase * 2) * 5 * amp + flapAmt * (0.5 + 0.5 * Math.sin(bird.flap)) * 80)} 2 -34)`);
    eye.setAttribute('transform', `translate(20 -59) scale(${f(1 + waking * 0.14)} ${bird.blink > 0 ? 0.1 : f(1 + waking * 0.14)}) translate(-20 59)`);
    eye.setAttribute('opacity', lids ? '0' : '1');
    lid.setAttribute('opacity', lids ? '1' : '0');
    head.setAttribute('transform', `translate(${f(-4 * z)} ${f(6 * z)}) rotate(${f(headDeg)} 10 -46)`);
    tail.setAttribute('transform', `rotate(${f(tailDeg + 8 * z)} -18 -31)`);
    alert.setAttribute('x', f(bird.x + bird.face * 14 * S));
    alert.setAttribute('y', f(bird.y - hop - 88 * S));
    alert.setAttribute('opacity', f(Math.min(1, waking * 2)));
    zs.forEach((el, i) => {
      const k = (bird.time * 0.4 + i / 3) % 1;
      el.setAttribute('x', f(bird.x + bird.face * (30 + k * 24) * S));
      el.setAttribute('y', f((-70 - k * 40) * S));
      el.setAttribute('font-size', f(10 + k * 8));
      el.setAttribute('opacity', f(z > 0.6 ? Math.sin(Math.PI * k) * z : 0));
    });
    jaw.setAttribute('transform', `rotate(${f(jawDeg)} ${HINGE.x} ${HINGE.y})`);

    const reach = REACH * S, k0 = 1.2;
    for (const b of bugs) {
      b.el.style.display = b.alive ? '' : 'none';
      if (!b.alive) continue;
      const p = pointAt(b.s);
      let { x, y } = p, k = k0;
      // It turns around in a small arc outside the border.
      const out = Math.cos(b.turn * Math.PI / 2) * 9 * S, n = (p.a - 90) * Math.PI / 180;
      x += Math.cos(n) * out; y += Math.sin(n) * out;
      if (b.eatenT > 0) {
        const t = Math.min(1, b.eatenT / 0.22);
        x += (bird.x + bird.face * reach * 0.95 - x) * t; y += (-8 * S - y) * t; k = k0 * (1 - t);
      }
      b.el.setAttribute('transform', `translate(${f(x)} ${f(y)}) rotate(${f(p.a - (1 - b.turn) * 90)}) scale(${f(k)})`);
      const [a, c] = legPaths(Math.sin(b.phase) * 0.9);
      (b.el.children[0] as SVGPathElement).setAttribute('d', a);
      (b.el.children[1] as SVGPathElement).setAttribute('d', c);
    }
    crumbLayer.innerHTML = crumbs.map(c => `<circle cx="${f(c.x)}" cy="${f(c.y)}" r="${f(c.r)}" fill="${c.fill}" opacity="${f(Math.max(0, c.life))}"/>`).join('');
    nomText.setAttribute('x', f(nomX));
    nomText.setAttribute('y', f(nomY - (0.9 - nom) * 22));
    nomText.setAttribute('opacity', f(nom > 0 ? Math.min(1, nom * 2.2) : 0));
  }

  layout();
  // The first ladybug reaches the top border at once. Wide cards get two more: one the long way around, one the other way.
  spawn(P - arc - 40, 1);
  if (w >= 560) { spawn(top + side + 2 * arc + top * 0.4, 1); spawn(top + arc + side * 0.9, -1); }
  new ResizeObserver(() => { layout(); draw(); }).observe(card);
  draw();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // Run only while the hero is on screen.
  let raf = 0, last = 0;
  const loop = (now: number) => {
    step(Math.min(0.05, (now - last) / 1000));
    last = now;
    draw();
    raf = requestAnimationFrame(loop);
  };
  new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(raf);
    if (entry.isIntersecting) { last = performance.now(); raf = requestAnimationFrame(loop); }
  }).observe(card);
}
