import { nightRoom } from './night-rooms.js';
import { loadKenneyDisplay } from './kenney-glb.js';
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

  nightRoom(scene,solids,id);
  if (!radio) {
    // A lit scale model sits on the panoramic-window shelf as a focal detail
    // for the ferry archive room. The original licensed GLB stays in assets/source.
    box(0, 1.725, -6.55, 2.54, .075, .34, '#253b34');
    box(0, 1.773, -6.55, 2.39, .022, .28, '#c5a978');
    loadKenneyDisplay(scene, 'ship-ocean-liner-small.glb', [0, 1.79, -6.55], .12)
      .then((model) => {
        model.rotation.y = Math.PI / 2;
        model.traverse((part) => {
          if (!part.isMesh) return;
          part.material = part.material.clone();
          part.material.emissive = new THREE.Color('#23332c');
          part.material.emissiveIntensity = .22;
        });
      })
      .catch((error) => console.warn('Ferry display model unavailable', error));
  }
  if(radio){
    station('sign-out',-3.55,1.3,2.27,[2.2,2.06,1.18,1.03],[2.18,1.12]);
    station('dispatch-log',3.55,1.55,2.34,[1.95,2.24,1.27,1.12],[1.95,1.23]);
    station('captions',3.52,-2.05,2.36,[2.2,2.14,1.2,1.07],[2.17,1.12]);
  }else{
    station('weekly-ledger',-3.55,1.42,2.66,[2.2,2.5,1.34,1.25],[2.18,1.32]);
    station('rain-ledger',3.46,1.37,2.29,[2.28,2.06,1.18,1.03],[2.25,1.12]);
  }
  const consoleZ = -4.8;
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
  return { door, solids, stations, spawn: { x: 0, z: 6.15 } };
}
