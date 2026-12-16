import * as THREE from './vendor/three.module.min.js';
import { createHands } from './hands.js?v=language';
import { createChapterScene } from './chapter-scenes.js?v=language';

const stations = [
  { id: 'lectern', title: t("講台"), x: -3.65, z: -4.55, y: 1.65, hit: [1.35, 1.5, .95, .85] },
  { id: 'board', title: t("佈告欄"), x: 5.25, z: -1.95, y: 2.6, hit: [.44, 1.65, 3.35, 2.5] },
  { id: 'projector', title: t("投影幕"), x: 0, z: -6.65, y: 2.35, hit: [3.35, 1.95, .18, 2.57] },
  { id: 'blackboard', title: t("黑板"), x: 2.98, z: -6.72, y: 2.45, hit: [2.36, 2.16, .22, 2.4] },
  { id: 'locker', title: t("後排置物櫃"), x: 3.85, z: 6.4, y: 2.25, hit: [2.8, 2.26, .4, 1.15] },
  { id: 'door', title: t("教室門口"), x: -3.7, z: 6.75, y: 2.45, hit: [1.99, 3.12, .32, 1.56] },
];
const spawn = { x: 0, z: 5.15 };
const deskRows = [-2.2, 0, 2.2];
const deskColumns = [-2.1, 2.1];
const TWO_PI = Math.PI * 2;

function classroomModel(scene) {
  const materials = new Map();
  const solids = [];
  const material = (color) => {
    if (!materials.has(color)) materials.set(color, new THREE.MeshLambertMaterial({ color }));
    return materials.get(color);
  };

  function box(x, y, z, w, h, d, color, parent = scene) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material(color));
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }

  function obstacle(x, z, w, d) {
    solids.push({ x, z, w, d });
  }

  scene.background = new THREE.Color('#787b67');
  scene.fog = new THREE.Fog('#787b67', 16, 31);
  scene.add(new THREE.HemisphereLight('#ecf4dc', '#89816a', 2.05));
  const sun = new THREE.DirectionalLight('#ffe1aa', 2.2);
  sun.position.set(-5, 4, -3);
  scene.add(sun);

  box(0, -.115, 0, 11.4, .23, 14.4, '#6e7a6a');
  for (let x = -5; x <= 5; x++) {
    box(x, .002, 0, .016, .005, 14, '#647263');
  }
  for (let z = -6; z <= 6; z++) {
    box(0, .003, z, 11.2, .005, .016, '#647263');
  }
  box(0, 4.28, 0, 11.3, .14, 14.3, '#46584f');
  const plaster = '#6c8174';
  box(0, 2.1, -7.1, 11.4, 4.2, .18, plaster);
  box(5.62, 2.1, 0, .18, 4.2, 14.3, plaster);
  box(-5.62, 2.1, 0, .18, 4.2, 14.3, '#61786a');
  // The back wall leaves an opening for the animated door.
  box(-5.1, 2.1, 7.1, 1.05, 4.2, .2, plaster);
  box(1.55, 2.1, 7.1, 8.25, 4.2, .2, plaster);
  box(-3.6, 3.65, 7.1, 1.95, 1.1, .2, plaster);
  box(0, .14, -6.98, 11.15, .28, .14, '#354941');
  for (const x of [-5.51, 5.51]) box(x, .14, 0, .13, .28, 14, '#354941');

  for (const z of [-4.7, -.95, 2.8]) {
    box(-5.49, 2.68, z, .13, 2.15, 2.78, '#344e49');
    const pane = box(-5.4, 2.68, z, .08, 1.94, 2.57, '#c1c681');
    pane.material = new THREE.MeshBasicMaterial({ color: '#948e69' });
    box(-5.33, 2.68, z, .08, 1.95, .055, '#4e6254');
    box(-5.32, 2.63, z, .08, .055, 2.6, '#4e6254');
    box(-5.31, 1.6, z, .27, .1, 2.9, '#8c9678');
  }
  for (const z of [-4.8, 0, 4.8]) {
    box(0, 4.16, z, 2.8, .13, .4, '#334a40');
    const bulb = box(0, 4.08, z, 2.55, .04, .23, '#e8e6c9');
    bulb.material = new THREE.MeshBasicMaterial({ color: '#cdd4af' });
  }

  box(.75, 2.4, -6.92, 7.8, 2.35, .12, '#66523b');
  box(.75, 2.4, -6.83, 7.65, 2.2, .07, '#28473c');
  box(.75, 1.28, -6.71, 7.78, .07, .19, '#928262');
  box(0, 2.57, -6.65, 3.35, 1.93, .055, '#b8c6ab');
  box(0, 3.55, -6.64, 3.55, .09, .13, '#293c35');
  box(0, 1.57, -6.64, 3.44, .07, .1, '#293c35');
  box(0, 2.65, -6.61, 2.75, 1.18, .025, '#355766');
  box(-.48, 2.86, -6.585, 1.42, .06, .016, '#a5c8bc');
  box(-.48, 2.6, -6.585, 1.42, .06, .016, '#65a39c');
  box(-.67, 2.32, -6.585, 1.04, .06, .016, '#78aab0');
  const chalkCanvas = document.createElement('canvas');
  chalkCanvas.width = 720;
  chalkCanvas.height = 390;
  const chalk = chalkCanvas.getContext('2d');
  chalk.fillStyle = '#ccd3b7';
  chalk.font = 'bold 74px system-ui, sans-serif';
  chalk.fillText(t("先找原始資料"), 43, 118, 633);
  chalk.fillRect(44, 146, 452, 6);
  chalk.font = '54px system-ui, sans-serif';
  chalk.fillText(t("再和貼文比一比"), 46, 246, 630);
  const chalkTexture = new THREE.CanvasTexture(chalkCanvas);
  chalkTexture.colorSpace = THREE.SRGBColorSpace;
  const chalkText = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 1.35), new THREE.MeshBasicMaterial({
    map: chalkTexture, transparent: true, depthWrite: false,
  }));
  chalkText.position.set(3.02, 2.35, -6.78);
  scene.add(chalkText);
  box(2.75, 1.335, -6.68, .16, .043, .037, '#e6e2c7');
  box(3.17, 1.352, -6.66, .25, .075, .105, '#455c4b');

  box(-3.65, .57, -4.55, 1.02, 1.14, .65, '#846245');
  box(-3.65, 1.16, -4.55, 1.32, .13, .87, '#af8b5f');
  box(-3.62, 1.235, -4.53, .43, .021, .32, '#c4c495');
  box(-4.03, 1.24, -4.62, .22, .025, .17, '#566b63');
  obstacle(-3.65, -4.55, 1.32, .87);

  for (const x of deskColumns) {
    for (const [row, z] of deskRows.entries()) {
      box(x, .82, z, 1.48, .09, .77, '#8b6d4f');
      box(x, .71, z - .13, 1.33, .14, .38, '#604d3b');
      for (const dx of [-.63, .63]) {
        for (const dz of [-.29, .29]) box(x + dx, .39, z + dz, .055, .78, .055, '#395048');
      }
      box(x, .47, z + .67, .55, .075, .47, '#a2845f');
      box(x, .81, z + .9, .55, .32, .07, '#a2845f');
      for (const dx of [-.22, .22]) {
        for (const dz of [.46, .85]) box(x + dx, .215, z + dz, .045, .43, .045, '#395048');
        box(x + dx, .57, z + .88, .045, .52, .045, '#395048');
      }
      const colors = ['#9ba68a', '#b79b72', '#718e81'];
      box(x + .29, .88, z - .12, .34, .03, .24, colors[row]);
      obstacle(x, z + .245, 1.48, 1.27);
    }
  }

  box(5.47, 2.5, -1.95, .14, 1.65, 3.35, '#533f2c');
  box(5.375, 2.5, -1.95, .06, 1.49, 3.16, '#aa8456');
  for (const [z, y, w, h, color] of [
    [-3, 2.7, .48, .68, '#c8c597'], [-2.3, 2.73, .62, .55, '#b3b678'],
    [-1.49, 2.66, .62, .68, '#c8b99a'], [-.86, 2.59, .38, .54, '#d0a37e'],
    [-2.55, 2.02, .91, .28, '#8faba1'], [-1.23, 2.06, .69, .25, '#ced3a1'],
  ]) {
    box(5.32, y, z, .025, h, w, color);
    for (let line = 0; line < 3; line++) {
      box(5.3, y + h * (.24 - .22 * line), z, .013, .014, w * (.7 - line * .08), '#6a7561');
    }
  }

  box(3.85, 1.13, 6.63, 2.8, 2.26, .62, '#49635e');
  for (const x of [2.94, 3.85, 4.76]) {
    box(x, 1.14, 6.3, .85, 2.14, .1, '#638278');
    box(x + .26, 1.13, 6.22, .06, .27, .08, '#d2c095');
    for (let i = 0; i < 3; i++) box(x, 1.85 - i * .105, 6.232, .46, .038, .04, '#354e49');
  }
  obstacle(3.85, 6.63, 2.8, .72);

  box(-4.56, 1.59, 7.02, .13, 3.18, .23, '#344638');
  box(-2.64, 1.59, 7.02, .13, 3.18, .23, '#344638');
  box(-3.6, 3.14, 7.02, 2.01, .14, .23, '#344638');
  box(-3.6, 3.48, 6.985, .92, .23, .04, '#b3cc72');
  box(-3.6, .016, 7.02, 1.8, .032, .5, '#a17658');
  box(-3.6, 2.01, 8.85, 4.2, 4.02, .13, '#9d7954');
  box(-3.6, -.095, 8.08, 4.2, .19, 1.7, '#aa8b64');
  const door = new THREE.Group();
  door.position.set(-4.49, 0, 7.03);
  scene.add(door);
  box(.895, 1.54, 0, 1.79, 3.03, .13, '#816247', door);
  box(.95, 2.21, -.075, .6, .65, .045, '#334b45', door);
  box(.95, 2.21, -.106, .47, .52, .035, '#99a996', door);
  box(1.54, 1.18, -.1, .17, .07, .09, '#d4b56f', door);
  return { solids, door };
}

export function createClassroom({ stage, markers, joystick, onTarget, onInteract, onFailure, initialScene = 0, createScene }) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.autoClear = false;
  stage.append(renderer.domElement);

  const camera = new THREE.PerspectiveCamera(64, 1, .06, 32);
  camera.rotation.order = 'YXZ';
  const scenes = new Map();
  let scene, door, solids, currentSpawn;
  let targets = [];
  let hitMeshes = [];
  const hands = createHands();
  const raycaster = new THREE.Raycaster();
  const cursor = new THREE.Vector2();
  const hitMaterial = new THREE.MeshBasicMaterial();
  function makeTarget(station) {
    const marker = document.createElement('span');
    marker.className = 'room-marker';
    marker.textContent = station.title;
    markers.append(marker);
    const [w, h, d, y] = station.hit;
    const hit = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), hitMaterial);
    hit.position.set(station.x, y, station.z);
    hit.updateMatrixWorld();
    hit.userData.station = station.id;
    return { ...station, marker, hit, anchor: new THREE.Vector3(station.x, station.y, station.z) };
  }
  const interactionDistance = 2.45;

  const keys = new Set();
  const movementKeys = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyE'];
  const pointers = new Map();
  const projection = new THREE.Vector3();
  const cameraSpace = new THREE.Vector3();
  const touchVector = { x: 0, z: 0 };
  let yaw = 0;
  let pitch = 0;
  let width = 1;
  let height = 1;
  let near = null;
  let enabled = false;
  let paused = false;
  let escaped = false;
  let frame = 0;
  let previous = 0;
  let walking = false;
  joystick.hidden = true;

  function setView() {
    camera.rotation.set(pitch, yaw, 0);
    camera.updateMatrixWorld();
  }

  function resize() {
    const { clientWidth, clientHeight } = stage;
    if (!clientWidth || !clientHeight) return;
    if (width !== clientWidth || height !== clientHeight) clearInput();
    width = clientWidth;
    height = clientHeight;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.fov = width < height ? 78 : 64;
    camera.updateProjectionMatrix();
    hands.resize(width, height);
  }

  function canWalk(x, z) {
    const radius = .23;
    if (Math.abs(x) > 5.23 || Math.abs(z) > 6.72) return false;
    return !solids.some((item) =>
      Math.abs(x - item.x) < item.w / 2 + radius && Math.abs(z - item.z) < item.d / 2 + radius);
  }

  function updateMovement(dt) {
    const side = Number(keys.has('KeyD')) - Number(keys.has('KeyA')) + touchVector.x;
    const forward = Number(keys.has('KeyW')) - Number(keys.has('KeyS')) - touchVector.z;
    yaw += (Number(keys.has('ArrowLeft')) - Number(keys.has('ArrowRight'))) * 1.8 * dt;
    pitch = THREE.MathUtils.clamp(pitch + (Number(keys.has('ArrowUp')) - Number(keys.has('ArrowDown'))) * dt, -.85, .85);
    yaw %= TWO_PI;
    const move = 3.15 * dt / Math.max(1, Math.hypot(side, forward));
    const dx = (Math.cos(yaw) * side - Math.sin(yaw) * forward) * move;
    const dz = (-Math.sin(yaw) * side - Math.cos(yaw) * forward) * move;
    const { x, z } = camera.position;
    if (canWalk(x + dx, z)) camera.position.x += dx;
    if (canWalk(camera.position.x, z + dz)) camera.position.z += dz;
    walking = Math.abs(camera.position.x - x) + Math.abs(camera.position.z - z) > .0001;
  }

  function distanceTo(target) {
    return Math.hypot(camera.position.x - target.x, camera.position.z - target.z);
  }

  function updateMarkers() {
    let closest = null;
    let closestScore = Infinity;
    for (const target of targets) {
      const distance = distanceTo(target);
      cameraSpace.copy(target.anchor).applyMatrix4(camera.matrixWorldInverse);
      projection.copy(target.anchor).project(camera);
      const visible = cameraSpace.z < -.35 && Math.abs(projection.x) < .92 && Math.abs(projection.y) < .91;
      const score = visible ? distance + .85 * Math.abs(projection.x) : distance + 3;
      if (distance < interactionDistance && score < closestScore) {
        closest = target;
        closestScore = score;
      }
      target.marker.hidden = !visible;
      if (visible) {
        target.marker.style.left = `${(projection.x + 1) * width / 2}px`;
        target.marker.style.top = `${(1 - projection.y) * height / 2}px`;
      }
      target.marker.dataset.near = String(distance < interactionDistance);
    }
    if (scene.userData.focusMarkers && closest) {
      for (const target of targets) if (target !== closest) target.marker.hidden = true;
    }
    if (closest !== near) {
      near = closest;
      onTarget(near?.id ?? null, near?.title ?? '');
    }
  }

  function draw(time) {
    const dt = previous ? Math.min((time - previous) / 1000, .04) : 0;
    previous = time;
    if (!paused) updateMovement(dt);
    else walking = false;
    setView();
    if (escaped && door.rotation.y > -1.25) door.rotation.y = Math.max(-1.25, door.rotation.y - 3 * dt);
    updateMarkers();
    renderer.clear();
    renderer.render(scene, camera);
    hands.draw(renderer, dt, walking);
    if (enabled) frame = requestAnimationFrame(draw);
  }

  function clearInput() {
    keys.clear();
    pointers.clear();
    touchVector.x = 0;
    touchVector.z = 0;
    joystick.hidden = true;
  }

  function keyboard(event) {
    if (!enabled || paused || event.target !== stage || !movementKeys.includes(event.code)) return;
    event.preventDefault();
    if (event.code === 'KeyE') {
      if (!event.repeat && near) onInteract(near.id);
      return;
    }
    keys.add(event.code);
  }

  function pointerStart(event) {
    if (!enabled || paused || (event.pointerType === 'mouse' && event.button !== 0)) return;
    const movement = event.pointerType === 'touch' && event.clientX < width / 2;
    if ([...pointers.values()].some((pointer) => pointer.movement === movement)) return;
    stage.focus({ preventScroll: true });
    stage.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, {
      movement, x: event.clientX, y: event.clientY,
      startX: event.clientX, startY: event.clientY, dragged: false,
    });
    if (movement) {
      joystick.hidden = false;
      joystick.style.left = `${event.clientX}px`;
      joystick.style.top = `${event.clientY}px`;
      joystick.firstElementChild.style.transform = '';
    }
  }

  function pointerMove(event) {
    const pointer = pointers.get(event.pointerId);
    if (!pointer || paused) return;
    const dx = event.clientX - pointer.x;
    const dy = event.clientY - pointer.y;
    if (!pointer.dragged) {
      pointer.dragged = Math.hypot(event.clientX - pointer.startX, event.clientY - pointer.startY) > 8;
      if (!pointer.dragged && event.pointerType === 'touch') return;
    }
    if (pointer.movement) {
      const range = Math.max(40, Math.hypot(dx, dy));
      touchVector.x = dx / range;
      touchVector.z = dy / range;
      joystick.firstElementChild.style.transform = `translate(${touchVector.x * 35}px,${touchVector.z * 35}px)`;
      return;
    }
    yaw -= dx * .005;
    pitch = THREE.MathUtils.clamp(pitch - dy * .004, -.85, .85);
    pointer.x = event.clientX;
    pointer.y = event.clientY;
  }

  function pointerEnd(event) {
    const pointer = pointers.get(event.pointerId);
    if (pointer?.movement) {
      joystick.hidden = true;
      touchVector.x = 0;
      touchVector.z = 0;
    }
    pointers.delete(event.pointerId);
    if (!pointer || pointer.dragged || paused || event.type !== 'pointerup') return;
    const bounds = stage.getBoundingClientRect();
    cursor.set(2 * (event.clientX - bounds.left) / bounds.width - 1,
      1 - 2 * (event.clientY - bounds.top) / bounds.height);
    // The label can sit above the physical hit box, especially in portrait.
    if (event.pointerType === 'touch') {
      const label = targets.find(entry => {
        const { marker } = entry;
        if (marker.hidden || distanceTo(entry) >= interactionDistance) return false;
        const rect = marker.getBoundingClientRect();
        return event.clientX >= rect.left && event.clientX <= rect.right &&
          event.clientY >= rect.top - 5 && event.clientY <= rect.bottom + 5;
      });
      if (label) {
        onInteract(label.id, cursor.clone());
        return;
      }
    }
    raycaster.setFromCamera(cursor, camera);
    const hit = raycaster.intersectObjects(hitMeshes, false)[0];
    const target = hit && targets.find(({ id }) => id === hit.object.userData.station);
    if (target && distanceTo(target) < interactionDistance) onInteract(target.id, cursor.clone());
  }

  stage.addEventListener('keydown', keyboard);
  stage.addEventListener('keyup', (event) => keys.delete(event.code));
  stage.addEventListener('blur', clearInput);
  stage.addEventListener('pointerdown', pointerStart);
  stage.addEventListener('pointermove', pointerMove);
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) stage.addEventListener(event, pointerEnd);
  window.addEventListener('blur', clearInput);
  new ResizeObserver(resize).observe(stage);
  renderer.domElement.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    onFailure();
  });

  function reset() {
    camera.position.set(currentSpawn.x, 1.65, currentSpawn.z);
    yaw = 0;
    pitch = -.025;
    escaped = false;
    door.rotation.y = 0;
    hands.reset();
    delete stage.dataset.interaction;
    clearInput();
    setView();
  }

  function setChapter(chapter) {
    if (!scenes.has(chapter)) {
      const next = new THREE.Scene();
      const model = createScene
        ? createScene(next, chapter)
        : chapter ? createChapterScene(next, chapter) : { ...classroomModel(next), stations, spawn };
      scenes.set(chapter, { scene: next, ...model });
    }
    const model = scenes.get(chapter);
    scene = model.scene;
    door = model.door;
    solids = model.solids;
    currentSpawn = model.spawn;
    for (const target of targets) target.hit.geometry.dispose();
    markers.replaceChildren();
    targets = model.stations.map(makeTarget);
    hitMeshes = targets.map((target) => target.hit);
    near = null;
    onTarget(null, '');
    reset();
  }

  setChapter(initialScene);
  return {
    setChapter,
    contextLost: () => renderer.getContext().isContextLost(),
    resume() {
      if (enabled) return;
      enabled = true;
      paused = false;
      previous = 0;
      resize();
      frame = requestAnimationFrame(draw);
    },
    stop() {
      enabled = false;
      cancelAnimationFrame(frame);
      clearInput();
      hands.reset();
      delete stage.dataset.interaction;
    },
    pause(value) {
      paused = value;
      clearInput();
      if (!value) hands.putDown();
    },
    animateInteraction(id, kind, details, aim, complete) {
      if (!aim) {
        const target = targets.find((entry) => entry.id === id);
        projection.copy(target.anchor).project(camera);
        cameraSpace.copy(target.anchor).applyMatrix4(camera.matrixWorldInverse);
        aim = cameraSpace.z < -.35 && Math.abs(projection.x) < 1 && Math.abs(projection.y) < 1
          ? { x: projection.x, y: projection.y } : { x: .03, y: .02 };
      }
      if (!hands.play(kind, aim, details, () => {
        delete stage.dataset.interaction;
        complete();
      })) return false;
      stage.dataset.interaction = kind;
      paused = true;
      clearInput();
      return true;
    },
    reset,
    openDoor() { escaped = true; },
    faceDoor() {
      const target = targets.find(({ id }) => id === 'door');
      yaw = Math.atan2(camera.position.x - target.x, camera.position.z - target.z);
      pitch = 0;
      setView();
    },
  };
}
