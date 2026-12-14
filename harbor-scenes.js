import * as THREE from './vendor/three.module.min.js';

export function createHarborScene(scene, id) {
  const radio = id === 'harbor-radio';
  const wall = radio ? '#384154' : '#526961';
  const floor = radio ? '#363b46' : '#3a524b';
  const frame = radio ? '#202637' : '#253b34';
  const desk = radio ? '#625654' : '#526a60';
  const accent = radio ? '#ffc791' : '#9fe3d0';
  const solids = [];
  const stations = [];
  const materials = new Map();

  function box(x, y, z, width, height, depth, color, parent = scene, lit = true) {
    const key = `${color}:${lit}`;
    if (!materials.has(key)) materials.set(key, lit
      ? new THREE.MeshLambertMaterial({ color }) : new THREE.MeshBasicMaterial({ color }));
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), materials.get(key));
    mesh.position.set(x, y, z);
    parent.add(mesh);
  }

  function sign(title, x, y, z, width) {
    const card = document.createElement('canvas');
    card.width = 768;
    card.height = 140;
    const pen = card.getContext('2d');
    pen.fillStyle = frame;
    pen.fillRect(0, 0, 768, 140);
    pen.fillStyle = accent;
    pen.fillRect(22, 24, 6, 92);
    pen.font = '650 58px system-ui, sans-serif';
    pen.fillText(title, 52, 90, 666);
    const texture = new THREE.CanvasTexture(card);
    texture.colorSpace = THREE.SRGBColorSpace;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, width * 140 / 768), new THREE.MeshBasicMaterial({ map: texture }));
    mesh.position.set(x, y, z);
    scene.add(mesh);
  }

  function station(key, x, z, markerY, hit, obstacle) {
    stations.push({ id: key, title: shortStationTitle(id, key), x, z, y: markerY, hit });
    if (obstacle) solids.push({ x, z, w: obstacle[0], d: obstacle[1] });
  }

  function workTable(x, z, width) {
    box(x, .92, z, width, .14, 1.12, desk);
    for (const side of [-1, 1]) {
      box(x + side * (width / 2 - .14), .43, z, .14, .86, 1.05, frame);
    }
    box(x, .65, z - .48, width - .24, .2, .1, frame);
  }

  function papers(x, z, color) {
    for (let layer = 0; layer < 3; layer++) {
      box(x - layer * .035, 1.02 + layer * .02, z + layer * .06, .57, .026, .68, layer === 0 ? color : '#e0d8bc');
    }
    for (let line = 0; line < 4; line++) box(x - .07, 1.078, z - .05 + line * .1, .36, .009, .018, '#778d82');
  }

  scene.background = new THREE.Color('#142527');
  scene.fog = new THREE.Fog('#142527', 16, 29);
  scene.add(new THREE.HemisphereLight(radio ? '#d3defa' : '#d9f0e3', '#606075', 2.2));
  const key = new THREE.DirectionalLight(radio ? '#ffd3a8' : '#bfe5d5', 1.7);
  key.position.set(-3, 6, 4);
  scene.add(key);
  box(0, -.12, 0, 11.4, .24, 14.35, floor);
  box(0, 4.35, 0, 11.4, .18, 14.35, frame);
  box(0, 2.15, -7.05, 11.4, 4.3, .17, wall);
  for (const side of [-1, 1]) {
    box(side * 5.64, 2.15, 0, .18, 4.3, 14.35, wall);
    box(side * 5.52, .13, 0, .12, .26, 14.1, frame);
    box(side * 1.04, .008, 0, .035, .012, 13.8, radio ? '#d59d69' : '#6d9f91');
  }
  for (const z of [-5, -1, 3]) box(0, 4.2, z, 3.8, .07, .24, radio ? '#fce2b9' : '#d1eee2', scene, false);
  for (let z = -6; z <= 6; z++) box(0, .002, z, 11.05, .009, .018, frame);
  const roomTitle = harborCases[id].scene;
  sign(roomTitle, 0, 3.72, -6.935, 4.7);

  const windowWidth = radio ? 4.15 : 7.1;
  box(0, 2.5, -6.93, windowWidth + .24, 1.72, .16, frame);
  const texture = new THREE.TextureLoader().load('./harbor-night.jpg');
  texture.colorSpace = THREE.SRGBColorSpace;
  const view = new THREE.Mesh(new THREE.PlaneGeometry(windowWidth, 1.48), new THREE.MeshBasicMaterial({ map: texture, color: '#93a7aa' }));
  view.position.set(0, 2.5, -6.835);
  scene.add(view);
  for (const x of [-windowWidth / 6, windowWidth / 6]) box(x, 2.5, -6.79, .065, 1.48, .07, frame);

  if (radio) {
    const dispatch = [-3.55, 1.3];
    workTable(...dispatch, 2.18);
    papers(-3.3, 1.32, '#b1a173');
    box(-4.14, 1.19, 1.15, .32, .4, .25, frame);
    box(-4.18, 1.51, 1.15, .04, .4, .04, '#333b3a');
    box(-4.14, 1.22, 1.29, .12, .07, .025, accent, scene, false);
    sign(shortStationTitle(id, 'sign-out'), -3.55, 1.78, .85, 1.65);
    station('sign-out', ...dispatch, 1.68, [2.2, 1.5, 1.18, .82], [2.18, 1.12]);

    const cabinet = [3.55, 1.55];
    box(3.55, 1.05, 1.55, 1.95, 2.1, .92, frame);
    for (const y of [.35, .91, 1.47]) {
      box(3.55, y, 2.03, 1.7, .41, .055, '#6a655b');
      box(3.55, y, 2.071, .42, .055, .05, accent);
    }
    sign(shortStationTitle(id, 'dispatch-log'), 3.55, 1.89, 2.061, 1.58);
    station('dispatch-log', ...cabinet, 2.25, [1.95, 2.24, 1.04, 1.12], [1.95, .98]);

    const captionDesk = [3.52, -2.05];
    workTable(...captionDesk, 2.17);
    box(3.52, 1.42, -2.25, 1.55, .86, .27, frame);
    box(3.52, 1.43, -2.108, 1.33, .66, .017, '#396369', scene, false);
    for (const y of [1.24, 1.42, 1.6]) box(3.52, y, -2.092, 1.04, .032, .014, '#bbe0c9', scene, false);
    sign(shortStationTitle(id, 'captions'), 3.52, 2.07, -2.09, 1.6);
    station('captions', ...captionDesk, 2.12, [2.2, 1.94, 1.2, 1], [2.17, 1.12]);
  } else {
    const shelfX = -3.55;
    const shelfZ = 1.42;
    box(shelfX, 1.3, shelfZ, 2.18, 2.6, .82, frame);
    for (const y of [.42, 1.07, 1.74]) {
      box(shelfX, y, shelfZ + .4, 1.97, .055, .45, desk);
      for (let i = 0; i < 7; i++) {
        box(shelfX - .81 + i * .26, y + .25, shelfZ + .44, .18, .46, .29, ['#9c825e', '#8eaf9a', '#83856c'][i % 3]);
        box(shelfX - .81 + i * .26, y + .39, shelfZ + .60, .12, .066, .012, '#e6e5c5');
      }
    }
    sign(shortStationTitle(id, 'weekly-ledger'), shelfX, 2.35, shelfZ + .6, 1.9);
    station('weekly-ledger', shelfX, shelfZ, 2.66, [2.2, 2.66, 1.1, 1.33], [2.18, 1.02]);

    const rainDesk = [3.46, 1.37];
    workTable(...rainDesk, 2.25);
    papers(3.62, 1.48, '#708e85');
    box(2.88, 1.13, 1.13, .45, .25, .46, '#6d6650');
    sign(shortStationTitle(id, 'rain-ledger'), 3.46, 1.78, .99, 1.77);
    station('rain-ledger', ...rainDesk, 1.87, [2.28, 1.62, 1.18, .86], [2.25, 1.12]);
  }

  const consoleZ = -4.8;
  workTable(0, consoleZ, 3.1);
  box(0, 1.56, consoleZ - .34, 2.48, 1.11, .28, frame);
  box(0, 1.56, consoleZ - .191, 2.2, .86, .018, radio ? '#265655' : '#365852', scene, false);
  if (radio) {
    for (let i = 0; i < 15; i++) {
      const h = .1 + Math.abs(Math.sin(i * 1.25)) * .5;
      box(-.96 + i * .135, 1.25 + h / 2, consoleZ - .177, .063, h, .018, accent, scene, false);
    }
  } else {
    for (const [i, size] of [.38, 1.33].entries()) {
      box(-.94 + size / 2, 1.42 + i * .32, consoleZ - .174, size, .13, .018, accent, scene, false);
    }
  }
  for (let i = 0; i < 9; i++) box(-.94 + i * .24, 1.025, consoleZ + .36, .15, .045, .14, i % 3 ? '#8f9e83' : accent);
  sign(shortStationTitle(id, 'console'), 0, 2.32, consoleZ - .17, 2.18);
  station('console', 0, consoleZ, 2.28, [3.1, 2.14, 1.3, 1.07], [3.1, 1.12]);

  box(-5.12, 2.16, 7.05, .99, 4.32, .19, wall);
  box(1.44, 2.16, 7.05, 8.14, 4.32, .19, wall);
  box(-3.65, 3.71, 7.05, 2.12, 1.21, .19, wall);
  box(-3.65, 1.41, 8.16, 3.64, 2.82, .15, accent);
  const door = new THREE.Group();
  door.position.set(-4.64, 0, 6.99);
  scene.add(door);
  box(.96, 1.56, 0, 1.93, 3.11, .15, frame, door);
  box(.96, 2.21, -.09, .79, .43, .046, accent, door);
  box(1.58, 1.1, -.13, .19, .075, .11, '#c9a275', door);
  station('door', -3.65, 6.74, 2.59, [1.99, 3.12, .33, 1.56]);
  return { door, solids, stations, spawn: { x: 0, z: 4.55 } };
}
