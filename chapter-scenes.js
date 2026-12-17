import { furnishStory } from './story-rooms.js';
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
  scene.background = new THREE.Color(wall);
  scene.fog = new THREE.Fog(wall, 15, 28);
  scene.add(new THREE.HemisphereLight(radio ? '#d6eaff' : '#fff1d5', '#646f77', 2.05));
  const lamp = new THREE.DirectionalLight(radio ? '#8fadeb' : '#ffd491', 2.05);
  lamp.position.set(-4, 5, 3);
  scene.add(lamp);
  box(0, -.13, 0, 11.4, .25, 14.4, floor);
  box(0, 4.3, 0, 11.3, .18, 14.4, dark);
  box(0, 2.1, -7.1, 11.4, 4.2, .18, wall);
  box(-5.64, 2.1, 0, .18, 4.2, 14.4, wall);
  box(5.64, 2.1, 0, .18, 4.2, 14.4, wall);
  box(-5.1, 2.1, 7.1, 1.05, 4.2, .2, wall);
  box(1.55, 2.1, 7.1, 8.25, 4.2, .2, wall);
  box(-3.6, 3.65, 7.1, 1.95, 1.1, .2, wall);
  box(-3.63, 1.4, 8.4, 3.6, 2.8, .15, accent);
  const door = new THREE.Group();
  door.position.set(-4.55, 0, 7.01);
  scene.add(door);
  box(.93, 1.53, 0, 1.86, 3.05, .16, dark, door);
  box(.93, 2.15, -.095, .7, .55, .06, accent, door);
  box(1.58, 1.12, -.13, .22, .07, .11, accent, door);
  furnishStory(scene, solids, chapter);
  return { door, solids, stations: [...(newsroom ? newsroomStations : radio ? radioStations : archiveStations), exit], spawn: { x: 0, z: 4.7 } };
}
