import * as THREE from './vendor/three.module.min.js';
import { createHarborScene } from './harbor-scenes.js?v=short-rooms';

const palettes = {
  page47: { wall: '#41475e', floor: '#302b35', dark: '#191e2c', desk: '#975e42', accent: '#ffcd82', light: '#ffe6c9' },
  interview: { wall: '#42394d', floor: '#30283a', dark: '#251f2e', desk: '#6b5357', accent: '#f0ad8f', light: '#f1cfb4' },
  notice: { wall: '#6a7153', floor: '#4c5545', dark: '#343c29', desk: '#85734c', accent: '#e2d69b', light: '#fbedd4' },
  photo: { wall: '#3c5d64', floor: '#30464d', dark: '#263a41', desk: '#537175', accent: '#9de4e2', light: '#cae6f1' },
};

export function createShortScene(scene, id) {
  if (Object.hasOwn(harborCases, id)) return createHarborScene(scene, id);
  const { wall, floor, dark, desk, accent, light } = palettes[id];
  const solids = [];
  const stations = [];
  const materials = new Map();
  const left = [-3.55, 1.42];
  const right = [3.5, 1.48];
  const rearRight = [3.53, -2.12];
  const console = [0, -4.8];

  function material(color, lit = true) {
    const key = `${color}:${lit}`;
    if (!materials.has(key)) materials.set(key, lit
      ? new THREE.MeshLambertMaterial({ color }) : new THREE.MeshBasicMaterial({ color }));
    return materials.get(key);
  }

  function box(x, y, z, w, h, depth, color, parent = scene, lit = true) {
    const piece = new THREE.Mesh(new THREE.BoxGeometry(w, h, depth), material(color, lit));
    piece.position.set(x, y, z);
    parent.add(piece);
  }

  function graphic(canvas, width, height, x, y, z) {
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), new THREE.MeshBasicMaterial({ map: texture }));
    mesh.position.set(x, y, z);
    scene.add(mesh);
  }

  function label(title, x, y, z, width) {
    const canvas = document.createElement('canvas');
    canvas.width = 768;
    canvas.height = 150;
    const pen = canvas.getContext('2d');
    pen.fillStyle = dark;
    pen.fillRect(0, 0, 768, 150);
    pen.fillStyle = accent;
    pen.fillRect(18, 20, 6, 110);
    pen.font = '650 61px system-ui, sans-serif';
    pen.fillText(title, 52, 96, 676);
    graphic(canvas, width, width * 150 / 768, x, y, z);
  }

  function prop(key, [x, z], width = 2.1, height = 1.65, depth = 1.15, signY = 1.94, labelFace = z - .15) {
    const title = shortStationTitle(id, key);
    stations.push({ id: key, title, x, z, y: signY + .15, hit: [width, height, depth, height / 2] });
    solids.push({ x, z, w: width, d: depth });
    label(title, x, signY, labelFace, Math.min(width, 2.7));
  }

  function table([x, z], width = 2.15) {
    box(x, .92, z, width, .13, 1.14, desk);
    for (const sign of [-1, 1]) box(x + sign * (width / 2 - .15), .43, z, .13, .86, 1.05, dark);
    box(x, .57, z - .46, width - .25, .14, .12, dark);
  }

  function folder(x, z, tint = accent) {
    for (let n = 0; n < 3; n++) box(x + .035 * n, 1.015 + .023 * n, z + .032 * n, .54, .022, .6, n ? '#dad7bc' : tint);
    for (let n = 0; n < 5; n++) box(x + .07, 1.076, z - .1 + n * .076, .37, .008, .017, '#7a7d70');
  }

  function display(x, y, z, w, h, color) {
    box(x, y, z, w + .15, h + .14, .15, dark);
    box(x, y, z + .083, w, h, .016, color, scene, false);
  }

  function reel(x, y, z) {
    for (const [radius, offset, shade] of [[.23, 0, '#cbb0a3'], [.135, .024, '#493746'], [.046, .043, '#e8c6a5']]) {
      const disk = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, .035, 28), material(shade));
      disk.rotation.x = Math.PI / 2;
      disk.position.set(x, y, z + offset);
      scene.add(disk);
    }
  }

  scene.background = new THREE.Color(dark);
  scene.fog = new THREE.Fog(dark, 16, 29);
  scene.add(new THREE.HemisphereLight(light, '#64626a', 2.13));
  const key = new THREE.DirectionalLight(light, 1.6);
  key.position.set(-4, 6, 3);
  scene.add(key);
  box(0, -.11, 0, 11.4, .22, 14.35, floor);
  box(0, 4.33, 0, 11.4, .17, 14.35, dark);
  box(0, 2.14, -7.06, 11.4, 4.28, .17, wall);
  for (const side of [-1, 1]) {
    box(side * 5.64, 2.14, 0, .18, 4.28, 14.35, wall);
    box(side * 5.52, .12, 0, .15, .24, 14.02, dark);
  }
  for (const z of [-4.7, -.7, 3.55]) box(0, 4.19, z, 3.5, .09, .24, light, scene, false);
  label(shortCases[id].scene, 0, 3.62, -6.94, 5);

  if (id === 'page47') {
    // City windows behind the copy desk.
    for (const x of [-3.55, 3.55]) {
      display(x, 2.36, -6.88, 3.2, 2.22, '#273058');
      for (let i = 0; i < 7; i++) {
        const px = x - 1.32 + i * .44;
        const h = .48 + ((i * 3 + (x > 0 ? 2 : 0)) % 7) * .22;
        box(px, 1.25 + h / 2, -6.76, .43, h, .04, dark);
        for (let j = 0; j < h - .2; j += .23)
          box(px, 1.4 + j, -6.73, .16, .07, .02, (i + Math.round(j * 4)) % 3 ? '#687493' : accent, scene, false);
      }
      box(x, 2.36, -6.69, .09, 2.25, .08, dark);
    }
    for (const [point, key, code] of [[left, 'bulletin', 'L-08'], [right, 'report', 'N-12'], [rearRight, 'session', 'AI  /  21:15']]) {
      const [x, z] = point;
      table(point);
      if (key === 'session') {
        display(x, 1.5, z - .28, 1.65, .84, '#213f46');
        for (let i = 0; i < 3; i++) box(x + (i % 2 ? .22 : -.22), 1.22 + i * .15, z - .17, .92, .08, .02, i % 2 ? accent : '#80ccc6');
        box(x, 1.02, z + .28, 1.2, .06, .32, dark);
      } else {
        display(x, 1.46, z - .28, 1.56, .78, '#b28a62');
        for (const dx of [-.44, 0, .44]) box(x + dx, 1.35, z - .16, .37, .39, .02, '#f4e5c5');
        folder(x, z + .2);
      }
      label(code, x, 1.7, z - .14, 1.22);
      prop(key, point, 2.15, 2, 1.15, 2.23, z - .1);
    }
  } else if (id === 'interview') {
    for (const x of [-4.26, -3.18, -2.1, 2.1, 3.18, 4.26]) {
      box(x, 2.58, -6.91, .94, 1.91, .21, dark);
      for (let i = 0; i < 7; i++) box(x, 1.81 + i * .23, -6.79, .83, .056, .047, '#534259');
    }
    display(0, 2.74, -6.88, 2.5, .85, '#4a404f');
    for (const x of [-.85, -.43, 0, .43, .85]) box(x, 2.74, -6.78, .03, .83, .025, '#30242d');
    for (const [point, file] of [[left, 'clip-b'], [right, 'clip-a'], [rearRight, 'clip-c']]) {
      const [x, z] = point;
      table(point);
      display(x, 1.28, z - .31, 1.48, .44, '#574850');
      reel(x - .35, 1.51, z - .19);
      reel(x + .35, 1.51, z - .19);
      for (const a of [-.35, 0, .35]) box(x + a, 1.082, z + .25, .16, .045, .14, accent);
      prop(file, point, 2.15, 1.8);
    }
    for (const x of [-2, 2]) {
      box(x, 1.35, -5.48, .58, 1.25, .58, dark);
      box(x, 1.53, -5.16, .32, .32, .05, '#80616a');
    }
  } else if (id === 'notice') {
    for (const x of [-4.15, 4.15]) {
      display(x, 2.48, -6.9, 1.73, 2.16, '#8b825d');
      box(x - .47, 2.75, -6.785, .6, 1.25, .033, '#d1b97d');
      box(x + .34, 2.35, -6.785, .56, .64, .033, '#eddbaf');
    }
    display(left[0], 1.39, left[1] - .06, 1.67, 1.49, '#b4845f');
    for (const y of [1.2, 1.48, 1.76]) box(left[0], y, left[1] + .045, 1.22, .072, .022, '#f2d4aa');
    box(left[0], .52, left[1], 1.52, .92, .62, dark);
    prop('forward', left, 1.94, 1.98, .86, 2.27, left[1] + .1);
    table(right);
    display(right[0], 1.31, right[1] - .24, 1.3, .55, '#577b69');
    prop('draft', right, 2.15);
    table(rearRight);
    folder(rearRight[0], rearRight[1] + .14, '#ba8d56');
    box(rearRight[0] + .65, 1.19, rearRight[1] - .16, .39, .39, .36, '#6c7861');
    prop('receipt', rearRight, 2.15);
    const board = [-3.52, -2.2];
    box(board[0], .76, board[1], .82, 1.49, .63, dark);
    display(board[0], 1.74, board[1], 1.57, .77, '#4d7261');
    label('16:00', board[0], 1.75, board[1] + .104, 1.31);
    prop('arrival-board', board, 1.76, 2.21, .85, 2.32, board[1] + .12);
  } else {
    for (const x of [-3.65, 3.65]) {
      display(x, 2.68, -6.88, 2.25, 1.54, '#476d75');
      box(x, 2.24, -6.78, 2.18, .13, .03, '#679396');
      for (const dx of [-.55, .55]) box(x + dx, 2.68, -6.77, .055, 1.5, .04, dark);
    }
    table(left);
    display(left[0], 1.59, left[1] - .23, 1.94, 1.3, '#375f65');
    const photo = new THREE.TextureLoader().load('./river-evidence.jpg');
    photo.colorSpace = THREE.SRGBColorSpace;
    const print = new THREE.Mesh(new THREE.PlaneGeometry(1.82, 1.21), new THREE.MeshBasicMaterial({ map: photo }));
    print.position.set(left[0], 1.59, left[1] - .126);
    scene.add(print);
    prop('river-photo', left, 2.18, 2.26, 1.15, 2.44, left[1] - .09);
    table(right);
    display(right[0], 1.56, right[1] - .23, 1.63, .95, '#416766');
    for (let row = 0; row < 3; row++) for (let col = 0; col < 3; col++) {
      box(right[0] - .51 + col * .51, 1.26 + row * .3, right[1] - .124, .47, .26, .02, row === 1 ? '#6597a2' : '#8ba99b');
    }
    prop('survey-map', right, 2.18, 2.13, 1.15, 2.22);
    box(rearRight[0], 1.12, rearRight[1], 2.08, 2.24, .93, dark);
    for (const y of [.37, .95, 1.53]) {
      box(rearRight[0], y, rearRight[1] + .48, 1.82, .09, .52, desk);
      for (let i = 0; i < 5; i++) {
        box(rearRight[0] - .68 + i * .32, y + .19, rearRight[1] + .57, .24, .32, .32, ['#84917c', '#967b63', '#607c85'][i % 3]);
      }
    }
    prop('photo-archive', rearRight, 2.11, 2.3, 1.05, 2.31, rearRight[1] + .61);
  }

  const [consoleX, consoleZ] = console;
  table(console, 3.2);
  display(consoleX, 1.51, consoleZ - .35, 2.36, .89, id === 'interview' ? '#5e435d' : '#3c6262');
  if (id === 'interview') {
    for (let i = 0; i < 19; i++) {
      const h = .09 + Math.abs(Math.cos(i * 1.23)) * .58;
      box(-1.05 + i * .116, 1.52, consoleZ - .246, .055, h, .015, accent, scene, false);
    }
  } else {
    for (let row = 0; row < 3; row++) {
      box(-.68, 1.28 + row * .23, consoleZ - .246, .17, .14, .016, accent, scene, false);
      box(.24, 1.28 + row * .23, consoleZ - .246, 1.36, .065, .016, '#9cb5aa', scene, false);
    }
  }
  for (let i = 0; i < 11; i++) box(-1.11 + i * .22, 1.012, consoleZ + .28, .15, .036, .115, i % 3 ? '#a69a89' : accent);
  prop('console', console, 3.2, 2.12, 1.19, 2.35, consoleZ - .21);

  box(-5.12, 2.16, 7.05, .99, 4.32, .19, wall);
  box(1.44, 2.16, 7.05, 8.14, 4.32, .19, wall);
  box(-3.65, 3.71, 7.05, 2.12, 1.21, .19, wall);
  box(-3.65, 1.41, 8.16, 3.64, 2.82, .15, accent);
  const door = new THREE.Group();
  door.position.set(-4.64, 0, 6.99);
  scene.add(door);
  box(.96, 1.56, 0, 1.93, 3.11, .15, dark, door);
  box(.96, 2.21, -.09, .79, .43, .046, accent, door);
  box(1.58, 1.1, -.13, .19, .075, .11, '#c9a275', door);
  stations.push({ id: 'door', title: shortStationTitle(id, 'door'), x: -3.65, z: 6.74, y: 2.59,
    hit: [1.99, 3.12, .33, 1.56] });

  return { door, solids, stations, spawn: { x: 0, z: 4.55 } };
}
