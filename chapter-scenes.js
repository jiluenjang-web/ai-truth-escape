import * as THREE from './vendor/three.module.min.js';

const radioStations = [
  { id: 'tapes', title: t("錄音架"), x: -4.1, z: -3.9, y: 2, hit: [1.8, 2.6, .8, 1.3] },
  { id: 'station-log', title: t("值班桌"), x: 3.75, z: -.7, y: 1.65, hit: [2.1, 1.6, 1.3, .8] },
  { id: 'radio-console', title: t("播音台"), x: 0, z: -5.2, y: 1.8, hit: [2.8, 1.8, 1.25, .9] },
];
const archiveStations = [
  { id: 'archive-index', title: t("檔案索引"), x: -3.9, z: -3.9, y: 2, hit: [2.1, 2.5, .8, 1.35] },
  { id: 'legend', title: t("路線圖例"), x: 5.33, z: -1, y: 2.05, hit: [.3, 2.15, 2.1, 1.85] },
  { id: 'dispatch', title: t("傳送台"), x: 0, z: -5.2, y: 1.8, hit: [2.7, 1.8, 1.3, .9] },
];
const newsroomStations = [
  { id: 'compare-desk', title: t("截圖比對台"), x: -3.9, z: -2.8, y: 2.05, hit: [2.2, 1.9, 1.2, 1.05] },
  { id: 'source-desk', title: t("證據桌"), x: 3.75, z: -.7, y: 1.65, hit: [2.25, 1.5, 1.2, .8] },
  { id: 'news-desk', title: t("直播編輯台"), x: 0, z: -5.2, y: 1.8, hit: [2.8, 1.8, 1.3, .9] },
];
const exit = { id: 'door', title: t("出口"), x: -3.7, z: 6.75, y: 2.45, hit: [1.99, 3.12, .32, 1.56] };

export function createChapterScene(scene, chapter) {
  const radio = chapter === 1;
  const newsroom = chapter === 3;
  const wall = newsroom ? '#463b52' : radio ? '#263447' : '#405146';
  const floor = newsroom ? '#352b45' : radio ? '#2e3a50' : '#48574b';
  const accent = newsroom ? '#f58b78' : radio ? '#6fe0d7' : '#e7bb6b';
  const dark = newsroom ? '#2a2036' : radio ? '#1a2433' : '#263730';
  const solids = [];
  const materials = new Map();
  function box(x, y, z, w, h, d, shade, parent = scene) {
    if (!materials.has(shade)) materials.set(shade, new THREE.MeshLambertMaterial({ color: shade }));
    const part = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), materials.get(shade));
    part.position.set(x, y, z);
    parent.add(part);
  }
  function obstacle(x, z, w, d) { solids.push({ x, z, w, d }); }
  function sign(copy, x, y, z, width, rotate = 0) {
    const artwork = document.createElement('canvas');
    artwork.width = 600;
    artwork.height = 150;
    const ink = artwork.getContext('2d');
    ink.fillStyle = dark;
    ink.fillRect(0, 0, 600, 150);
    ink.fillStyle = accent;
    ink.fillRect(15, 20, 5, 110);
    ink.font = '700 57px system-ui, sans-serif';
    ink.fillText(copy, 43, 97, 530);
    const texture = new THREE.CanvasTexture(artwork);
    texture.colorSpace = THREE.SRGBColorSpace;
    const label = new THREE.Mesh(new THREE.PlaneGeometry(width, width / 4), new THREE.MeshBasicMaterial({ map: texture }));
    label.position.set(x, y, z);
    label.rotation.y = rotate;
    scene.add(label);
  }

  scene.background = new THREE.Color(wall);
  scene.fog = new THREE.Fog(wall, 15, 28);
  scene.add(new THREE.HemisphereLight(radio ? '#d6eaff' : '#fff1d5', '#646f77', 2.05));
  const lamp = new THREE.DirectionalLight(radio ? '#8fadeb' : '#ffd491', 2.05);
  lamp.position.set(-4, 5, 3);
  scene.add(lamp);
  box(0, -.13, 0, 11.4, .25, 14.4, floor);
  for (let z = -6; z < 7; z++) box(0, .004, z, 11.1, .011, .021, dark);
  box(0, 4.3, 0, 11.3, .18, 14.4, dark);
  box(0, 2.1, -7.1, 11.4, 4.2, .18, wall);
  box(-5.64, 2.1, 0, .18, 4.2, 14.4, wall);
  box(5.64, 2.1, 0, .18, 4.2, 14.4, wall);
  box(-5.1, 2.1, 7.1, 1.05, 4.2, .2, wall);
  box(1.55, 2.1, 7.1, 8.25, 4.2, .2, wall);
  box(-3.6, 3.65, 7.1, 1.95, 1.1, .2, wall);
  for (const z of [-4.8, 0, 4.8]) box(0, 4.17, z, 3.8, .12, .19, accent);
  box(-3.63, 1.4, 8.4, 3.6, 2.8, .15, accent);
  const door = new THREE.Group();
  door.position.set(-4.55, 0, 7.01);
  scene.add(door);
  box(.93, 1.53, 0, 1.86, 3.05, .16, dark, door);
  box(.93, 2.15, -.095, .7, .55, .06, accent, door);
  box(1.58, 1.12, -.13, .22, .07, .11, accent, door);
  sign(newsroom ? t("校園新聞編輯室") : radio ? t("深夜電台") : t("地下檔案庫"), 0, 3.44, -6.96, 4.5);

  if (radio) {
    for (const side of [-1, 1]) {
      for (const z of [-5.8, -4.6, -3.4, -2.2, -1]) {
        box(side * 5.47, 2.67, z, .12, 1.9, .85, '#394e64');
        for (let i = 0; i < 5; i++) box(side * 5.39, 2 + i * .33, z, .06, .045, .83, dark);
      }
    }
    box(-4.1, 1.29, -3.9, 1.84, 2.58, .79, dark);
    for (const h of [.42, .92, 1.42, 1.92]) {
      box(-4.1, h, -3.43, 1.82, .055, .56, '#566c83');
      for (let i = 0; i < 7; i++) box(-4.75 + i * .215, h + .14, -3.49, .12, .24, .29, ['#9da9bd','#946574','#629d99'][i % 3]);
    }
    obstacle(-4.1, -3.9, 1.84, .95);
    box(3.75, .87, -.7, 2.1, .12, 1.3, '#707486');
    box(3.75, .41, -.75, 1.82, .8, .98, dark);
    box(3.7, .96, -.6, .53, .035, .47, '#decba7');
    obstacle(3.75, -.7, 2.1, 1.3);
    for (const x of [-3.1, 3.1]) {
      box(x, 2, -6.79, 1.14, 1.6, .47, dark);
      for (const y of [1.65, 2.29]) box(x, y, -6.53, .72, .42, .064, '#394e64');
    }
  } else if (newsroom) {
    box(0, 2.57, -6.88, 7.2, 1.1, .12, dark);
    for (const x of [-2.35, 0, 2.35]) {
      box(x, 2.6, -6.78, 2.12, .91, .13, '#535675');
      for (const [i, width] of [.82, 1.24, 1.08].entries()) box(x - .9 + width / 2, 2.84 - i * .2, -6.70, width, .055, .035, i ? '#8bb0bc' : accent);
    }
    sign(t("直播準備中"), 4.2, 3.5, -6.95, 1.64);
    for (const [x, z, width] of [[-3.9, -2.8, 2.2], [3.75, -.7, 2.25]]) {
      box(x, .83, z, width, .13, 1.2, '#86758f');
      for (const side of [-1, 1]) box(x + side * .95, .38, z, .11, .75, 1.08, dark);
      obstacle(x, z, width, 1.2);
    }
    for (const x of [-4.48, -3.32]) {
      box(x, 1.42, -3.05, 1.07, .8, .21, dark);
      box(x, 1.43, -2.928, .92, .64, .023, '#426778');
      box(x, 1.44, -2.91, .47, .055, .024, accent);
    }
    for (const [i, ink] of ['#f5dcc3', '#dedbe9', '#f4efcf'].entries()) box(3.04 + i * .67, .91, -.57, .47, .035, .6, ink);
    box(0, 2.52, -5.25, .72, .23, .32, dark);
    box(0, 2.52, -5.077, .48, .10, .045, accent);
  } else {
    for (const x of [-4.6, 4.6]) for (const z of [2.7, 4.25, -5.55]) {
      box(x, 1.51, z, 1.4, 3.02, 1, dark);
      for (const y of [.51, 1.14, 1.77, 2.4]) {
        box(x, y, z - .52, 1.25, .54, .075, '#647b67');
        box(x, y, z - .58, .44, .08, .065, accent);
      }
      obstacle(x, z, 1.4, 1);
    }
    box(-3.9, 1.36, -3.9, 2.1, 2.72, .83, '#6d6049');
    for (const h of [.5, 1.1, 1.7, 2.3]) {
      box(-3.9, h, -3.47, 2.02, .045, .55, accent);
      for (let i = 0; i < 8; i++) box(-4.71 + i * .23, h + .16, -3.47, .145, .27, .27, ['#b0a68a','#a77958','#739487'][i % 3]);
    }
    obstacle(-3.9, -3.9, 2.1, .95);
    box(5.48, 2, -1, .16, 2, 2.14, '#875a44');
    sign(t("路線圖例"), 5.38, 2.35, -1, 1.72, -Math.PI / 2);
    for (const z of [-1.63, -1.2, -.77, -.34]) box(5.37, 1.74, z, .05, .13, .26, accent);
  }
  box(0, .65, -5.2, 2.8, 1.3, 1.25, dark);
  box(0, 1.34, -5.2, 2.94, .10, 1.32, newsroom ? '#86758f' : radio ? '#5d708a' : '#87775c');
  box(0, 1.64, -5.54, 1.54, .57, .24, dark);
  box(0, 1.64, -5.401, 1.37, .43, .025, '#2d6565');
  for (let i = 0; i < 8; i++) box(-1.12 + i * .32, 1.42, -4.88, .18, .06, .12, i % 2 ? accent : '#a7b097');
  obstacle(0, -5.2, 2.94, 1.32);
  return { door, solids, stations: [...(newsroom ? newsroomStations : radio ? radioStations : archiveStations), exit], spawn: { x: 0, z: 4.7 } };
}
