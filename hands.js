import * as THREE from './vendor/three.module.min.js';

const SKIN = new THREE.MeshLambertMaterial({ color: '#bd815e' });
const SLEEVE = new THREE.MeshLambertMaterial({ color: '#384a43' });
const CUFF = new THREE.MeshLambertMaterial({ color: '#263831' });
const THUMB = new THREE.MeshLambertMaterial({ color: '#cc9473' });
const ease = (value) => {
  const t = THREE.MathUtils.clamp(value, 0, 1);
  return t * t * (3 - 2 * t);
};

function part(parent, shape, material, x, y, z) {
  const mesh = new THREE.Mesh(shape, material);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

function createHand(side) {
  const hand = new THREE.Group();
  const arm = part(hand, new THREE.CylinderGeometry(.108, .158, .79, 8), SLEEVE, 0, -.52, -.035);
  arm.scale.z = .79;
  const cuff = part(hand, new THREE.CylinderGeometry(.109, .124, .098, 8), CUFF, 0, -.18, -.035);
  cuff.scale.z = .8;
  const wrist = part(hand, new THREE.CapsuleGeometry(.071, .12, 2, 7), SKIN, 0, -.085, -.028);
  wrist.scale.z = .78;
  const palm = part(hand, new THREE.CapsuleGeometry(.092, .075, 3, 8), SKIN, 0, .035, .002);
  palm.scale.set(1.06, 1, .56);
  const fingers = [.145, .162, .147, .109].map((length, i) => {
    const finger = new THREE.Group();
    finger.position.set(side * ((i - 1.5) * .043), .105, .007);
    const segment = part(finger, new THREE.CapsuleGeometry(.023, length - .046, 2, 6), SKIN, 0, length / 2, 0);
    segment.scale.z = .9;
    hand.add(finger);
    return finger;
  });
  const thumb = part(hand, new THREE.CapsuleGeometry(.03, .078, 2, 7), THUMB, side * -.101, .041, .037);
  thumb.rotation.z = side * .63;
  return { hand, thumb, fingers };
}

function makePaper() {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 460;
  const ctx = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sheet = new THREE.Group();
  part(sheet, new THREE.BoxGeometry(.94, .68, .015), new THREE.MeshLambertMaterial({ color: '#9a845e' }), 0, 0, 0);
  part(sheet, new THREE.PlaneGeometry(.925, .665), new THREE.MeshBasicMaterial({ map: texture }), 0, 0, .009);
  function label(title, folder) {
    ctx.fillStyle = folder ? '#d7b680' : '#e9dfc2';
    ctx.fillRect(0, 0, 640, 460);
    ctx.fillStyle = folder ? '#61462e' : '#28473d';
    ctx.fillRect(40, 33, 560, 50);
    ctx.fillStyle = '#f8efd9';
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.fillText(folder ? t("原始資料・檔案夾") : t("校園調查・原始資料"), 58, 67);
    ctx.fillStyle = '#28332c';
    ctx.font = 'bold 43px system-ui, sans-serif';
    ctx.fillText(title, 52, 152, 536);
    ctx.fillStyle = '#7e8674';
    for (const [i, size] of [525, 443, 506, 290].entries()) ctx.fillRect(54, 206 + i * 39, size, 7);
    ctx.strokeStyle = '#85574a';
    ctx.lineWidth = 4;
    ctx.strokeRect(439, 359, 149, 52);
    ctx.fillStyle = '#85574a';
    ctx.font = 'bold 23px system-ui, sans-serif';
    ctx.fillText(t("校內資料"), 457, 393, 116);
    texture.needsUpdate = true;
  }
  return { sheet, label };
}

export function createHands() {
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 12);
  camera.position.z = 5;
  scene.add(new THREE.HemisphereLight('#fff1da', '#666f67', 1.65));
  const key = new THREE.DirectionalLight('#fff3d4', 2.15);
  key.position.set(-3, 2, 4);
  scene.add(key);
  const left = createHand(-1);
  const right = createHand(1);
  const { sheet, label } = makePaper();
  const pulse = new THREE.Mesh(new THREE.RingGeometry(.061, .08, 28), new THREE.MeshBasicMaterial({
    color: '#dcff8f', transparent: true, depthTest: false,
  }));
  pulse.renderOrder = 8;
  scene.add(left.hand, right.hand, sheet, pulse);
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let aspect = 1;
  let gesture = null;
  let step = 0;

  function resize(width, height) {
    aspect = width / height;
    camera.left = -aspect;
    camera.right = aspect;
    camera.updateProjectionMatrix();
  }

  function positionHand(rig, side, stance, x, y, z, angle, scale) {
    rig.hand.position.set(x, y, z);
    rig.hand.rotation.set(stance === 'hold' ? -.13 : .08, side * -.1, angle);
    rig.hand.scale.setScalar(scale);
    rig.fingers.forEach((finger, i) => {
      finger.rotation.x = stance === 'point' ? (i === 0 ? -.08 : 1.8) : stance === 'hold' ? .56 : .4;
      finger.rotation.z = stance === 'rest' ? side * (i - 1.5) * -.10 : side * (i - 1.5) * .04;
    });
    rig.thumb.rotation.x = stance === 'hold' ? -.42 : .05;
  }

  function draw(renderer, dt, moving) {
    if (moving && !reducedMotion.matches) step += dt * 8.8;
    if (gesture && !gesture.done) gesture.time += dt;
    const g = gesture;
    const compact = Math.min(1, aspect / .83);
    const bob = moving && !g && !reducedMotion.matches ? Math.sin(step) * .036 : 0;
    const scale = .82 + compact * .18;
    const restX = aspect * .73;
    const restY = -1.01 + (1 - compact) * -.015;
    positionHand(left, -1, 'rest', -restX, restY + bob, .18, -.22, scale);
    positionHand(right, 1, 'rest', restX, restY - bob, .18, .22, scale);
    sheet.visible = false;
    pulse.visible = false;

    if (g?.kind === 'take' || g?.kind === 'put') {
      const p = g.kind === 'take' ? ease((g.time / g.duration - .15) / .58) : 1 - ease(g.time / g.duration);
      const grip = g.kind === 'take' ? ease(g.time / (g.duration * .22)) : ease(p / .23);
      const sheetScale = .48 + compact * .52;
      sheet.visible = p > .14;
      sheet.position.set(0, THREE.MathUtils.lerp(-1.43, -.08, p), .17);
      sheet.scale.setScalar(sheetScale);
      sheet.rotation.set(THREE.MathUtils.lerp(-.52, -.01, p), 0, THREE.MathUtils.lerp(-.10, .025, p));
      const gripY = sheet.position.y - .27 * sheetScale;
      for (const [rig, side] of [[left, -1], [right, 1]]) {
        positionHand(rig, side, grip > .8 ? 'hold' : 'rest',
          side * THREE.MathUtils.lerp(restX, .425 * sheetScale, grip),
          THREE.MathUtils.lerp(restY, gripY, grip), .29, side * (.22 + .18 * grip),
          .78 * sheetScale + .14);
      }
    } else if (g?.kind === 'tap') {
      const fraction = Math.min(1, g.time / g.duration);
      const reach = fraction < .58 ? ease(fraction / .53) : 1 - ease((fraction - .58) / .42);
      const x = THREE.MathUtils.clamp(g.aim.x, -.94, .94) * aspect;
      const y = THREE.MathUtils.clamp(g.aim.y, -.86, .86);
      const turn = THREE.MathUtils.clamp((restX - x) * .40, -.45, .6);
      positionHand(right, 1, 'point',
        THREE.MathUtils.lerp(restX, x + Math.sin(turn) * .23 + .045, reach),
        THREE.MathUtils.lerp(restY, y - .23, reach), .29, THREE.MathUtils.lerp(.22, turn, reach), scale);
      if (fraction > .42 && fraction < .87) {
        const flash = (fraction - .42) / .45;
        pulse.visible = true;
        pulse.position.set(x, y, .48);
        pulse.scale.setScalar(.55 + flash * 1.35);
        pulse.material.opacity = (1 - flash) * .9;
      }
    }

    renderer.clearDepth();
    renderer.render(scene, camera);
    if (g && !g.done && g.time >= g.duration) {
      const complete = g.complete;
      if (g.kind === 'take') g.done = true;
      else gesture = null;
      complete?.();
    }
  }

  return {
    resize,
    draw,
    play(kind, aim, details, complete) {
      if (gesture && !gesture.done && gesture.kind !== 'put') return false;
      if (kind === 'take') label(details.title, details.folder);
      gesture = { kind, aim, time: 0, duration: reducedMotion.matches ? .20 : kind === 'take' ? .79 : .50, complete };
      return true;
    },
    putDown() {
      if (gesture?.kind === 'take') gesture = { kind: 'put', time: 0, duration: reducedMotion.matches ? .14 : .36 };
    },
    reset() { gesture = null; step = 0; },
  };
}
