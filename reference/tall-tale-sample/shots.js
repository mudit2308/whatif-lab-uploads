// YOUR MOM'S VOICE WORKS LIKE A HUG — Tall Tale 3D sample for WhatIf Lab.
// 2D cut-out people in 3D sets (bedroom, science lab, mom's house at sunset) + 2D overlays (stress / hug-hormone meters,
// phone screens, chat bubbles). Times come from the voice: cut(i) = just before line i, Wd('word', i) = when it's said.
import * as THREE from 'three';
import { ctx, clamp, lerp, seg, eo, eio, eob } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import * as WD from './core/world.js';
import * as PR from './core/props.js';
import { Toon, PROPS } from './core/toon.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const mix = (a, b, k) => a.clone().lerp(b, k);
const blink = (t, off = 0) => (((t + off) % 3.3) < 0.12 ? 1 : 0);
const INK = '#1F1C33';

// a phone held in the hand (2D, drawn on the cut-out)
PROPS.phone = (g, x, y) => { g.save(); g.translate(x, y - 60); g.rotate(-0.12); g.fillStyle = '#2A2638'; g.strokeStyle = INK; g.lineWidth = 6;
  g.beginPath(); g.roundRect(-34, -62, 68, 124, 12); g.fill(); g.stroke(); g.fillStyle = '#8FD3F2'; g.beginPath(); g.roundRect(-26, -52, 52, 100, 6); g.fill();
  g.fillStyle = '#FFFFFF'; g.fillRect(-18, -40, 30, 8); g.fillRect(-18, -24, 22, 8); g.restore(); };

const LOOK = {
  riya: { body: '#F29BB5', hat: 'bow', hatCol: '#3C6FB6', hairCol: '#3A2A22', kid: true, neck: 'collar', extra: ['freckles'] },
  mom: { body: '#E58A6A', hat: 'bun', hatCol: '#3A2A22', pattern: 'apron', patCol: '#FFF4E0', extra: ['blush'] },
  sci1: { body: '#F4EFE4', hat: 'none', neck: 'tie', neckCol: '#3C6FB6', extra: ['glasses', 'mustache'] },
  sci2: { body: '#F4EFE4', hat: 'bun', hatCol: '#7A4A2E', neck: 'collar', extra: ['glasses'] },
  sci3: { body: '#F4EFE4', hat: 'cap', hatCol: '#2F8F5B', neck: 'bowtie', neckCol: '#D8343F', extra: ['pencil'] },
};
const person = (k, opts) => new Toon({ ...LOOK[k], extra: [...(LOOK[k].extra || [])] }, opts);
const KID = { height: 1.4 };

// ── 2D overlays ──────────────────────────────────────────────────────────
function panel(x, y, w, h, r = 26, fill = 'rgba(255,253,244,0.96)') {
  ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.beginPath(); ctx.roundRect(x + 8, y + 10, w, h, r); ctx.fill();
  ctx.fillStyle = fill; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); ctx.stroke();
}
function meter(x, y, label, v, col, pop = 1) {
  if (pop <= 0) return; ctx.save(); const s = lerp(0.6, 1, eob(clamp(pop))); ctx.translate(x + 230, y + 70); ctx.scale(s, s); ctx.translate(-230, -70);
  panel(0, 0, 460, 140); ctx.fillStyle = INK; ctx.font = '900 40px Inter'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(label, 30, 42);
  ctx.fillStyle = '#E6E0D2'; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(30, 78, 400, 38, 19); ctx.fill(); ctx.stroke();
  ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(30, 78, Math.max(38, 400 * clamp(v)), 38, 19); ctx.fill(); ctx.stroke();
  ctx.restore();
}
function heart(x, y, s, a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#F2557A'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(0, 18); ctx.bezierCurveTo(-40, -10, -22, -42, 0, -20); ctx.bezierCurveTo(22, -42, 40, -10, 0, 18); ctx.fill(); ctx.stroke(); ctx.restore(); }
function hearts(t, k) { for (let i = 0; i < 6; i++) { const ph = (t * 0.6 + i / 6) % 1; heart(250 + i * 115 + Math.sin(t * 2 + i) * 18, 860 - ph * 420, 1.1 + (i % 2) * 0.4, k * Math.sin(ph * Math.PI)); } }
function phoneScreen(cx, cy, pop, header, msgs, t, extra, sz = 0.78) {
  if (pop <= 0) return; ctx.save(); const s = lerp(0.5, sz, eob(clamp(pop))); ctx.translate(cx, cy); ctx.scale(s, s); ctx.rotate(-0.04);
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.roundRect(-232, -372, 480, 760, 56); ctx.fill();
  ctx.fillStyle = '#2A2638'; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.roundRect(-240, -380, 480, 760, 56); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#FFF8EE'; ctx.beginPath(); ctx.roundRect(-212, -350, 424, 700, 36); ctx.fill();
  ctx.fillStyle = '#F2C230'; ctx.beginPath(); ctx.roundRect(-212, -350, 424, 110, [36, 36, 0, 0]); ctx.fill();
  ctx.fillStyle = INK; ctx.font = '900 46px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(header, 0, -294);
  let y = -200; ctx.font = '800 38px Inter';
  msgs.forEach((m) => { const a = clamp((t - m.at) / 0.2); if (a <= 0) return; ctx.globalAlpha = a; const w = ctx.measureText(m.text).width + 50;
    const x = m.me ? 190 - w : -190; ctx.fillStyle = m.me ? '#7FC8E8' : '#E6E0D2'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(x, y, w, 70, 30); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK; ctx.textAlign = 'left'; ctx.fillText(m.text, x + 25, y + 37); ctx.globalAlpha = 1; y += 92; });
  if (extra) extra(y);
  ctx.restore();
}
function callScreen(cx, cy, pop, t, label = 'MOM', sub = 'calling...') {
  if (pop <= 0) return; ctx.save(); const s = lerp(0.5, 0.78, eob(clamp(pop))); ctx.translate(cx, cy); ctx.scale(s, s); ctx.rotate(0.05);
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.roundRect(-232, -372, 480, 760, 56); ctx.fill();
  ctx.fillStyle = '#2A2638'; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.roundRect(-240, -380, 480, 760, 56); ctx.fill(); ctx.stroke();
  const gr = ctx.createLinearGradient(0, -350, 0, 350); gr.addColorStop(0, '#FF9E6E'); gr.addColorStop(1, '#B98ACF'); ctx.fillStyle = gr; ctx.beginPath(); ctx.roundRect(-212, -350, 424, 700, 36); ctx.fill();
  const r = 92 + Math.sin(t * 8) * 6; ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.arc(0, -120, r + 30, 0, 7); ctx.fill();
  ctx.fillStyle = '#FFFDF4'; ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, -120, 92, 0, 7); ctx.fill(); ctx.stroke(); heart(0, -112, 1.6);
  ctx.fillStyle = '#FFFFFF'; ctx.font = '900 72px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, 0, 40);
  ctx.font = '800 38px Inter'; ctx.fillText(sub, 0, 100);
  ctx.fillStyle = '#4CC16A'; ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, 240, 60, 0, 7); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 240, 26, 2.4, 4.0); ctx.stroke();
  ctx.restore();
}
function hookBanner(lines, p) {
  if (p <= 0) return; ctx.save(); ctx.translate(540, 250); const s = lerp(1.3, 1, eo(clamp(p))); ctx.scale(s, s); ctx.globalAlpha = clamp(p * 2);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '900 104px Inter'; ctx.lineJoin = 'round';
  lines.forEach((l, i) => { const y = i * 118; ctx.lineWidth = 22; ctx.strokeStyle = INK; ctx.strokeText(l, 0, y); ctx.fillStyle = i === lines.length - 1 ? '#F2C230' : '#FFFFFF'; ctx.fillText(l, 0, y); });
  ctx.restore();
}
function stamp(text, cx, cy, p, col = '#C8283A', rot = -0.12) {
  if (p <= 0) return; ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); const s = lerp(2.4, 1, eo(clamp(p))); ctx.scale(s, s); ctx.globalAlpha = Math.min(1, p * 1.5);
  ctx.font = '900 84px Inter'; const w = ctx.measureText(text).width + 70;
  ctx.fillStyle = 'rgba(255,253,244,0.85)'; ctx.beginPath(); ctx.roundRect(-w / 2, -64, w, 128, 20); ctx.fill();
  ctx.strokeStyle = col; ctx.lineWidth = 12; ctx.beginPath(); ctx.roundRect(-w / 2, -64, w, 128, 20); ctx.stroke();
  ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 4); ctx.restore();
}

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const cam = camera(36);
  const LOOKS = { room: { bloom: 0.3, aperture: 0.001, maxblur: 0.008 }, lab: { bloom: 0.2, aperture: 0.001, maxblur: 0.007 }, field: { bloom: 0.3, aperture: 0.001, maxblur: 0.007 } };
  const shoot = (scene, people, from, to, at, at2, k, look, focus) => {
    if (cam.fov !== (look.fov || 36)) { cam.fov = look.fov || 36; cam.updateProjectionMatrix(); }
    cam.position.copy(mix(from, to, k)); cam.lookAt(at2 ? mix(at, at2, k) : at);
    people.forEach((p) => p.face(cam));
    E.render(scene, cam, { ...look, focus: focus ?? cam.position.distanceTo(at2 ? mix(at, at2, k) : at) });
  };
  const bx = (w, h, d, m, x, y, z, parent) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };

  // ── sets ─────────────────────────────────────────────────────────────
  const MD = WD.meadow(E, { sunset: true, fenceOn: false });
  const home = PR.house({ wall: '#F2E6CF', roof: '#B5553C', door: '#3C6FB6' }); home.position.set(0, 0, -7); MD.scene.add(home);
  MD.sun.key.target.position.set(0, 0, -2); Object.assign(MD.sun.key.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14 }); MD.sun.key.shadow.camera.updateProjectionMatrix();
  const mdMom = person('mom'), mdRiya = person('riya', KID); [mdMom, mdRiya].forEach((p) => MD.scene.add(p.group));
  const winView = (() => { const c = new THREE.PerspectiveCamera(42, 4 / 3, 0.1, 800); c.position.set(0, 2, 10); c.lookAt(0, 3, -20); mdMom.group.visible = mdRiya.group.visible = false; const tx = WD.snapshot(E, MD.scene, c); mdMom.group.visible = mdRiya.group.visible = true; return tx; })();

  const BR = WD.interior(E, { w: 7, depth: 6, wall: '#E7A6B8', motif: '#F2C1CF', floor: '#C8935A', ceiling: '#F2E6CF', signText: null, counterOn: false, litter: false, picture: true, view: winView });
  { const g = new THREE.Group(); g.position.set(-2.2, 0, -3.6); BR.scene.add(g);
    bx(1.6, 0.4, 2.6, WD.mat({ color: '#9A6337' }), 0, 0.2, 0, g); bx(1.5, 0.22, 2.5, WD.mat({ color: '#FFF8EE' }), 0, 0.5, 0, g);
    bx(1.52, 0.18, 1.6, WD.mat({ color: '#7FC8E8' }), 0, 0.66, 0.42, g); bx(0.9, 0.2, 0.5, WD.mat({ color: '#FFFFFF' }), 0, 0.7, -0.95, g); bx(1.6, 1.0, 0.12, WD.mat({ color: '#9A6337' }), 0, 0.6, -1.3, g);
    const dk = PR.desk(1.4); dk.position.set(2.3, 0, -4.6); BR.scene.add(dk); }
  const brRiya = person('riya', KID); BR.scene.add(brRiya.group);

  const LB = WD.interior(E, { w: 8, depth: 7, wall: '#BFD6E2', motif: '#CFE2EC', floor: '#7A8A99', ceiling: '#E8EEF2', signText: null, counterOn: false, litter: false, picture: false, bulbs: true });
  { const sb = WD.signBoard('SCIENCE LAB', { w: 2.6, h: 0.46, bg: '#2E4E8A', fg: '#F2E6CF' }); sb.position.set(0, 3.55, -6.86); LB.scene.add(sb); }
  const panelDesk = PR.desk(3.2); panelDesk.position.set(-0.4, 0, -4.2); LB.scene.add(panelDesk);
  const math = PR.poster(['MATH TEST', '37 x 8 = ?', '144 / 12 = ?', '!NO CALCULATORS'], { w: 1.4, h: 1.8 }); math.position.set(-3.85, 2.1, -2.2); math.rotation.y = Math.PI / 2; LB.scene.add(math);
  const tv = new THREE.Group(); tv.position.set(2.6, 0, -1.4); tv.rotation.y = -0.9; LB.scene.add(tv);
  bx(0.9, 0.8, 0.6, WD.mat({ color: '#6B3E26' }), 0, 0.4, 0, tv); bx(1.5, 1.0, 0.18, WD.mat({ color: '#2A2638' }), 0, 1.35, 0, tv);
  const tvTex = WD.canvasTex('tvscreen', 256, 170, (g) => { const gr = g.createLinearGradient(0, 0, 0, 170); gr.addColorStop(0, '#8FD3F2'); gr.addColorStop(1, '#BFE6C8'); g.fillStyle = gr; g.fillRect(0, 0, 256, 170);
    g.fillStyle = '#5DA83E'; g.beginPath(); g.ellipse(128, 190, 200, 80, 0, 0, 7); g.fill(); g.fillStyle = '#F2D23A'; g.beginPath(); g.arc(200, 45, 22, 0, 7); g.fill();
    g.fillStyle = '#FFFFFF'; g.beginPath(); g.ellipse(70, 50, 34, 14, 0, 0, 7); g.fill(); });
  { const sc = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 0.88), new THREE.MeshBasicMaterial({ map: tvTex, toneMapped: false })); sc.position.set(0, 1.35, 0.1); tv.add(sc); }
  const sci = [person('sci1'), person('sci2'), person('sci3')]; sci.forEach((p, i) => { p.at(-1.5 + i * 1.1, 0, -4.9); LB.scene.add(p.group); });
  const lbRiya = person('riya', KID); LB.scene.add(lbRiya.group);
  const labPeople = [...sci, lbRiya];

  // ── 0a · "Your mom's voice can calm you down" ──
  { const st = cut(0);
    add({ id: 'S01', at: st, note: 'bedroom, Riya on the phone with mom, tears turn into a smile; MOM call screen beside her', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const calm = clamp((t - Wd('calm', 0)) / 0.4);
      brRiya.at(-0.6, 0, -2.2); brRiya.set({ mood: calm > 0.5 ? 'happy' : 'sad', tears: 1 - calm, armR: [150, 150], holdR: PROPS.phone, armL: [20, 10], blink: blink(t), v: 'ph' });
      shoot(BR.scene, [brRiya], V3(0.9, 1.7, 1.2), V3(0.2, 1.35, -0.2), V3(-0.5, 1.15, -2.3), null, k, LOOKS.room);
      blit();
      callScreen(820, 820, 1, t, 'MOM', 'connected'); hookBanner(['YOUR MOM\'S VOICE', '= A HUG?'], 1 - clamp((lt - 2.0) / 0.3));
    } });
    cue(st + 0.02, 'ding', { gain: 0.6 }); cue(Wd('calm', 0), 'sparkle', { gain: 0.5 }); }
  // ── 0b · "...as much as her hug." ──
  const hugPose = (t, hold) => {
    mdMom.at(0.25, 0, -2.4); mdRiya.at(-0.25, 0, -2.2);
    mdMom.set({ mood: 'happy', armL: [100, 60], armR: [100, 60], blink: blink(t, 0.7) });
    mdRiya.set({ mood: hold ? 'laugh' : 'happy', armL: [110, 50], armR: [110, 50], blink: blink(t) });
  };
  { const st = Wd('much', 0) - 0.1;
    add({ id: 'S02', at: st, note: 'sunset, mom hugs Riya in front of the house; hearts rise', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)); hugPose(t, 1);
      shoot(MD.scene, [mdMom, mdRiya], V3(1.6, 1.6, 2.8), V3(0.7, 1.4, 1.3), V3(0, 1.2, -2.3), null, k, LOOKS.field);
      blit(); hearts(t, clamp(lt / 0.3));
    } });
    cue(st, 'whoosh'); cue(st + 0.1, 'pop', { gain: 0.6 }); }

  // ── 1 · "But one way of talking to her does almost nothing." ──
  { const st = cut(1), wn = Wd('nothing', 1);
    add({ id: 'S03', at: st, note: 'Riya on the bed with her phone; a chat with mom pops up; red ??? stamp on "nothing"', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d));
      brRiya.at(-2.0, 0.6, -3.3); brRiya.set({ legs: 'sit', mood: 'sly', armR: [120, 120], holdR: PROPS.phone, armL: [20, 10], blink: blink(t), v: 'ph' });
      shoot(BR.scene, [brRiya], V3(-0.5, 1.9, -0.2), V3(-0.9, 1.65, -1.1), V3(-1.75, 1.2, -3.4), null, k, LOOKS.room);
      blit();
      phoneScreen(800, 640, clamp(lt / 0.25), 'MOM', [{ me: 0, text: 'how was school?', at: st + 0.3 }, { me: 1, text: 'fine', at: st + 0.9 }, { me: 0, text: 'just fine?', at: st + 1.5 }], t);
      stamp('???', 800, 1080, clamp((t - wn) / 0.2), '#C8283A', 0.1);
    } });
    cue(st, 'whoosh'); [0.3, 0.9, 1.5].forEach((o) => cue(st + o, 'pop', { gain: 0.5 })); cue(wn, 'boing', { gain: 0.6 }); }

  // ── 2 · "See, scientists in Wisconsin" ──
  { const st = cut(2);
    add({ id: 'S04', at: st, note: 'crane into the SCIENCE LAB, three scientists at the panel desk', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); lbRiya.group.visible = false;
      sci.forEach((p, i) => p.set({ mood: i === 1 ? 'smug' : 'neutral', armL: [40, -60], armR: [30, -40], blink: blink(t, i) }));
      shoot(LB.scene, sci, V3(0.6, 3.2, 1.8), V3(0.0, 1.9, -0.6), V3(-0.4, 2.2, -5), V3(-0.4, 1.5, -4.6), k, LOOKS.lab);
      blit();
    } });
    cue(st, 'whoosh'); cue(Wd('scientists', 2), 'ding', { gain: 0.6 }); }

  // ── 3 · "gave girls aged seven to twelve a surprise speech," ──
  { const st = cut(3), ws = Wd('speech', 3);
    add({ id: 'S05', at: st, note: 'Riya walks up in front of the panel, freezes on "speech" (shock + sweat), SPEECH! stamp', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const walk = eio(clamp(lt / (ws - st)));
      lbRiya.group.visible = true; lbRiya.at(lerp(1.8, 0.2, walk), 0, -1.9);
      lbRiya.set({ legs: walk < 1 ? 'walk' : 'stand', phase: t * 9, mood: t > ws ? 'shock' : 'neutral', sweat: t > ws ? 1 : 0, armL: [20, 10], armR: [20, 10], blink: blink(t) });
      sci.forEach((p, i) => p.set({ mood: 'neutral', armL: [40, -60], armR: [30, -40], look: [0.4, 0.3], blink: blink(t, i + 0.5) }));
      shoot(LB.scene, labPeople, V3(2.6, 1.55, 1.4), V3(1.6, 1.4, 0.6), V3(0.4, 1.1, -2.6), null, k, LOOKS.lab);
      blit();
      stamp('SPEECH!', 540, 470, clamp((t - ws) / 0.18), '#C8283A', -0.1);
    } });
    cue(st, 'whoosh'); cue(ws, 'boing', { gain: 0.8 }); }

  // ── 4 · "and math problems, in front of strangers." ──
  { const st = cut(4), wst = Wd('strangers', 4);
    add({ id: 'S06', at: st, note: 'push in on the MATH TEST poster, then whip to the stern panel on "strangers"', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const whip = eio(clamp((t - wst + 0.25) / 0.35));
      lbRiya.at(0.2, 0, -1.9); lbRiya.set({ mood: 'worried', sweat: 1, armL: [70, -110], armR: [20, 10], blink: blink(t) });
      sci.forEach((p, i) => p.set({ mood: whip > 0.5 ? 'angry' : 'neutral', armL: [40, -60], armR: [30, -40], look: [0.5, 0.3], blink: blink(t, i) }));
      const a = mix(mix(V3(-1.4, 1.9, -1.3), V3(-1.8, 2.0, -1.8), k), V3(-1.0, 1.7, 0.9), whip), to = mix(V3(-3.8, 2.1, -2.2), V3(-0.4, 1.4, -4.6), whip);
      shoot(LB.scene, labPeople, a, a, to, null, 0, LOOKS.lab);
      blit();
    } });
    cue(st, 'whoosh'); cue(wst - 0.2, 'whoosh', { gain: 0.8 }); }

  // ── 5 · "Their stress shot through the roof." ──
  { const st = cut(5), wr = Wd('roof', 5), wsx = Wd('stress', 5);
    add({ id: 'S07', at: st, note: 'close on Riya; STRESS meter shoots to full red on "roof", camera shakes', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)); const up = eob(clamp((t - wsx) / (wr - wsx + 0.1)));
      lbRiya.at(0.2, 0, -1.9); lbRiya.set({ mood: 'shock', sweat: 1, armL: [150, 30], armR: [150, 30], blink: 0 });
      const sh = t > wr ? Math.sin(t * 60) * 0.02 * (1 - clamp((t - wr) / 0.5)) : 0;
      shoot(LB.scene, labPeople, V3(0.9 + sh, 1.5, 0.4), V3(0.6 + sh, 1.3, -0.6), V3(0.2, 1.0, -1.9), null, k, LOOKS.lab);
      blit();
      meter(310, 260, 'STRESS', lerp(0.15, 1, up), up > 0.7 ? '#E5484D' : '#F2A93B', clamp(lt / 0.2));
    } });
    cue(st, 'whoosh'); cue(wsx, 'boing', { gain: 0.5 }); cue(wr, 'slam', { gain: 0.6 }); }

  // ── 6 · "Then, some got a hug from mom," ──
  { const st = cut(6);
    add({ id: 'S08', at: st, note: 'sunset hug, camera circles; HUG card', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); hugPose(t, 0);
      shoot(MD.scene, [mdMom, mdRiya], V3(-1.8, 1.5, 1.6), V3(-0.8, 1.45, 0.6), V3(0, 1.1, -2.3), null, k, LOOKS.field);
      blit(); stamp('HUG', 540, 420, clamp(lt / 0.2), '#2F8F5B', -0.08);
    } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop'); }

  // ── 7 · "some got a phone call," ──
  { const st = cut(7);
    add({ id: 'S09', at: st, note: 'bedroom, Riya on the phone, smiling; CALL card', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d));
      brRiya.at(1.4, 0, -3.0); brRiya.set({ mood: 'happy', armR: [150, 150], holdR: PROPS.phone, armL: [40, -20], blink: blink(t), v: 'ph' });
      shoot(BR.scene, [brRiya], V3(0.0, 1.5, 0.2), V3(0.4, 1.45, -0.8), V3(1.4, 1.1, -3.1), null, k, LOOKS.room);
      blit(); stamp('CALL', 540, 420, clamp(lt / 0.2), '#3C6FB6', 0.08);
    } });
    cue(st, 'whoosh'); cue(st + 0.05, 'ding', { gain: 0.6 }); }

  // ── 8 · "and some just watched a movie." ──
  const movieShot = (t, mood) => { lbRiya.at(1.4, 0, -0.4); lbRiya.set({ legs: 'sit', mood, armL: [20, 10], armR: [20, 10], look: [0.6, 0], blink: blink(t) }); };
  { const st = cut(8);
    add({ id: 'S10', at: st, note: 'Riya sits in front of a TV playing a calm nature movie, bored; MOVIE card', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); movieShot(t, 'tired'); sci.forEach((p) => p.set({ mood: 'neutral', armL: [40, -60], armR: [30, -40] }));
      shoot(LB.scene, labPeople, V3(-1.3, 1.8, 2.6), V3(-0.8, 1.7, 1.9), V3(1.9, 0.9, -0.9), null, k, LOOKS.lab);
      blit(); stamp('MOVIE', 540, 420, clamp(lt / 0.2), '#7A5236', -0.06);
    } });
    cue(st, 'whoosh'); cue(st + 0.05, 'plop', { gain: 0.6 }); }

  // ── 9 · "The hug and the call worked almost the same." ──
  { const st = cut(9);
    add({ id: 'S11', at: st, note: 'sunset hug wide; two meters (HUG / CALL) drain from red to green together', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); hugPose(t, 1); const down = eio(clamp((lt - 0.3) / (d - 0.6)));
      shoot(MD.scene, [mdMom, mdRiya], V3(0, 2.4, 6), V3(0, 1.8, 3.6), V3(0, 1.6, -3), null, k, LOOKS.field);
      blit();
      meter(310, 230, 'HUG: STRESS', lerp(1, 0.25, down), down > 0.5 ? '#4CC16A' : '#E5484D', clamp(lt / 0.2));
      meter(310, 410, 'CALL: STRESS', lerp(1, 0.28, down), down > 0.5 ? '#4CC16A' : '#E5484D', clamp((lt - 0.15) / 0.2));
    } });
    cue(st, 'whoosh'); cue(Wd('same', 9), 'ding'); }

  // ── 10 · "Stress dropped, and the bonding hormone, oxytocin, went up." ──
  { const st = cut(10), wo = Wd('oxytocin', 10);
    add({ id: 'S12', at: st, note: 'close on Riya laughing on the phone; STRESS drops, OXYTOCIN fills with hearts', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const dn = eo(clamp(lt / 0.8)), up = eo(clamp((t - wo + 0.1) / 0.7));
      brRiya.at(1.4, 0, -3.0); brRiya.set({ mood: up > 0.3 ? 'laugh' : 'happy', armR: [150, 150], holdR: PROPS.phone, armL: [40, -20], blink: blink(t), v: 'ph' });
      shoot(BR.scene, [brRiya], V3(0.6, 1.5, -0.9), V3(0.95, 1.4, -1.6), V3(1.4, 1.2, -3.1), null, k, LOOKS.room);
      blit();
      meter(310, 230, 'STRESS', lerp(1, 0.2, dn), dn > 0.5 ? '#4CC16A' : '#E5484D', clamp(lt / 0.2));
      meter(310, 410, 'OXYTOCIN', lerp(0.1, 0.95, up), '#F2557A', clamp((t - wo + 0.3) / 0.2));
      if (up > 0) hearts(t, up);
    } });
    cue(st, 'whoosh'); cue(Wd('dropped', 10), 'plop', { gain: 0.6 }); cue(wo, 'sparkle', { gain: 0.8 }); }

  // ── 11 · "The movie did nothing." ──
  { const st = cut(11), wn = Wd('nothing', 11);
    add({ id: 'S13', at: st, note: 'Riya at the TV, unimpressed; STRESS stuck at red, NOPE stamp', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); movieShot(t, 'sad');
      shoot(LB.scene, labPeople, V3(0.2, 1.75, 2.2), V3(0.5, 1.65, 1.6), V3(1.6, 0.95, -0.6), null, k, LOOKS.lab);
      blit(); meter(310, 260, 'STRESS', 0.95 + Math.sin(t * 20) * 0.02, '#E5484D', clamp(lt / 0.2));
      stamp('NOPE', 540, 600, clamp((t - wn) / 0.2), '#C8283A', -0.14);
    } });
    cue(st, 'whoosh'); cue(wn, 'stamp', { gain: 0.8 }); }

  // ── 12 · "Then, a second study tried texting." ──
  { const st = cut(12), wt = Wd('texting', 12);
    add({ id: 'S14', at: st, note: 'Riya back in the lab, phone in hand; scientists lean in; TEXT card', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d));
      lbRiya.at(0.2, 0, -1.9); lbRiya.set({ mood: 'sly', armR: [120, 120], holdR: PROPS.phone, armL: [60, -80], blink: blink(t), v: 'ph' });
      sci.forEach((p, i) => p.set({ mood: t > wt ? 'smug' : 'neutral', armL: [40, -60], armR: [30, -40], lean: 6, look: [0.4, 0.3], blink: blink(t, i) }));
      shoot(LB.scene, labPeople, V3(-1.8, 1.9, 1.8), V3(-1.1, 1.75, 1.0), V3(-0.1, 1.15, -2.7), null, k, LOOKS.lab);
      blit(); stamp('TEXT', 540, 420, clamp((t - wt) / 0.2), '#3C6FB6', 0.08);
    } });
    cue(st, 'whoosh'); cue(wt, 'pop', { gain: 0.7 }); }

  // ── 13 · "Girls who only texted mom" ──
  { const st = cut(13);
    add({ id: 'S15', at: st, note: 'big phone: a text chat with mom', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d));
      lbRiya.at(0.2, 0, -1.9); lbRiya.set({ mood: 'worried', armR: [120, 120], holdR: PROPS.phone, armL: [60, -80], blink: blink(t), v: 'ph' });
      shoot(LB.scene, labPeople, V3(1.0, 1.5, 0.8), V3(0.9, 1.45, 0.3), V3(0.5, 1.2, -1.9), null, k, LOOKS.lab);
      blit();
      phoneScreen(790, 640, clamp(lt / 0.2), 'MOM', [{ me: 1, text: 'that was scary', at: st + 0.2 }, { me: 0, text: 'you did great!!', at: st + 0.8 }, { me: 0, text: 'love you', at: st + 1.3 }], t);
    } });
    [0.2, 0.8, 1.3].forEach((o) => cue(st + o, 'pop', { gain: 0.5 })); }

  // ── 14 · "stayed as stressed as girls who got no help at all." ──
  { const st = cut(14), wa = Wd('all', 14), wno = Wd('no', 14);
    add({ id: 'S16', at: st, note: 'Riya still sweating; meters TEXT and NO HELP both stuck red; SAME stamp', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d));
      lbRiya.at(0.2, 0, -1.9); lbRiya.set({ mood: 'worried', sweat: 1, armR: [120, 120], holdR: PROPS.phone, armL: [20, 10], blink: blink(t), v: 'ph' });
      sci.forEach((p, i) => p.set({ mood: t > wno ? 'shock' : 'neutral', armL: [40, -60], armR: [30, -40], look: [0.4, 0.3], blink: blink(t, i) }));
      shoot(LB.scene, labPeople, V3(1.8, 1.7, 1.6), V3(1.2, 1.55, 0.7), V3(-0.2, 1.2, -3.0), null, k, LOOKS.lab);
      blit();
      meter(310, 230, 'TEXT: STRESS', 0.93 + Math.sin(t * 18) * 0.02, '#E5484D', clamp(lt / 0.2));
      meter(310, 410, 'NO HELP: STRESS', 0.95 + Math.sin(t * 17) * 0.02, '#E5484D', clamp((t - wno) / 0.2));
      stamp('SAME', 540, 720, clamp((t - wa) / 0.2), '#C8283A', -0.1);
    } });
    cue(st, 'whoosh'); cue(wno, 'boing', { gain: 0.6 }); cue(wa, 'stamp', { gain: 0.8 }); }

  // ── 15 · "So next time you type, I'm fine," ──
  { const st = cut(15), wf = Wd('fine', 15);
    add({ id: 'S17', at: st, note: 'Riya on the bed typing "i\'m fine" with tears', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d));
      brRiya.at(-2.0, 0.6, -3.3); brRiya.set({ legs: 'sit', mood: 'sad', tears: 1, armR: [120, 120], holdR: PROPS.phone, armL: [20, 10], blink: blink(t), v: 'ph' });
      shoot(BR.scene, [brRiya], V3(-0.7, 1.6, -0.8), V3(-1.0, 1.45, -1.4), V3(-1.75, 1.15, -3.4), null, k, LOOKS.room);
      blit();
      phoneScreen(800, 640, clamp(lt / 0.2), 'MOM', [{ me: 0, text: 'how are you?', at: st }, { me: 1, text: "i'm fine", at: wf - 0.4 }], t,
        (y) => { const a = clamp((t - wf - 0.1) / 0.3); if (a > 0) { ctx.globalAlpha = a; ctx.fillStyle = '#9B958A'; ctx.font = '800 30px Inter'; ctx.textAlign = 'right'; ctx.fillText('(not fine)', 190, y + 10); ctx.globalAlpha = 1; } });
    } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop', { gain: 0.5 }); cue(wf - 0.1, 'pop', { gain: 0.6 }); }

  // ── 16 · "just call her. Because," ──
  { const st = cut(16), wc = Wd('call', 16);
    add({ id: 'S18', at: st, note: 'Riya stands, presses call; CALLING MOM screen; her face lights up — loops into the start', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)); const on = clamp((t - wc) / 0.25);
      brRiya.at(-0.6, 0, -2.2); brRiya.set({ mood: on > 0.5 ? 'happy' : 'worried', tears: 1 - on, armR: [150, 150], holdR: PROPS.phone, armL: [20, 10], blink: blink(t), v: 'ph' });
      shoot(BR.scene, [brRiya], V3(0.6, 1.55, 0.4), V3(0.2, 1.4, -0.4), V3(-0.5, 1.15, -2.3), null, k, LOOKS.room);
      blit();
      callScreen(800, 520, on, t, 'MOM', 'calling...');
    } });
    cue(st, 'whoosh'); cue(wc, 'ding', { gain: 0.8 }); }

  return { shots: S, cues: CUES };
}
