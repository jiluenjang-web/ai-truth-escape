import * as THREE from './vendor/three.module.min.js';

// Small GLB reader for the single-mesh, embedded-geometry Kenney display models.
export async function loadKenneyDisplay(scene, model, position, scale = 1) {
  const base = new URL('./assets/source/kenney-watercraft/Models/GLB%20format/', import.meta.url);
  const response = await fetch(new URL(model, base));
  if (!response.ok) throw new Error(`Kenney model unavailable: ${model}`);
  const bytes = await response.arrayBuffer();
  const view = new DataView(bytes);
  if (view.getUint32(0, true) !== 0x46546c67) throw new Error('Invalid GLB model');
  let cursor = 12, doc, binary;
  while (cursor < bytes.byteLength) {
    const length = view.getUint32(cursor, true);
    const type = view.getUint32(cursor + 4, true);
    const chunk = bytes.slice(cursor + 8, cursor + 8 + length);
    if (type === 0x4e4f534a) doc = JSON.parse(new TextDecoder().decode(chunk));
    if (type === 0x004e4942) binary = chunk;
    cursor += 8 + length;
  }
  const component = { 5121: [1, Uint8Array], 5123: [2, Uint16Array], 5125: [4, Uint32Array], 5126: [4, Float32Array] };
  function readAccessor(index) {
    const a = doc.accessors[index], b = doc.bufferViews[a.bufferView], [size, Type] = component[a.componentType];
    const count = a.count * ({ SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[a.type]);
    const offset = (b.byteOffset || 0) + (a.byteOffset || 0);
    const length = count * size;
    const aligned = offset % size === 0;
    if (aligned && (!b.byteStride || b.byteStride === size * count / a.count)) return new Type(binary.slice(offset, offset + length));
    const values = new Type(count), stride = b.byteStride || size * count / a.count, per = count / a.count;
    const source = new DataView(binary);
    for (let i = 0; i < a.count; i++) for (let j = 0; j < per; j++) {
      const at = offset + i * stride + j * size;
      values[i * per + j] = Type === Float32Array ? source.getFloat32(at, true) : Type === Uint16Array ? source.getUint16(at, true) : Type === Uint32Array ? source.getUint32(at, true) : source.getUint8(at);
    }
    return values;
  }
  const root = new THREE.Group();
  for (const node of (doc.nodes || []).filter((item) => item.mesh !== undefined)) {
    for (const primitive of doc.meshes[node.mesh].primitives) {
      const geometry = new THREE.BufferGeometry();
      const attrs = primitive.attributes;
      geometry.setAttribute('position', new THREE.BufferAttribute(readAccessor(attrs.POSITION), 3));
      if (attrs.NORMAL !== undefined) geometry.setAttribute('normal', new THREE.BufferAttribute(readAccessor(attrs.NORMAL), 3));
      if (attrs.TEXCOORD_0 !== undefined) geometry.setAttribute('uv', new THREE.BufferAttribute(readAccessor(attrs.TEXCOORD_0), 2));
      if (primitive.indices !== undefined) geometry.setIndex(new THREE.BufferAttribute(readAccessor(primitive.indices), 1));
      if (!geometry.getAttribute('normal')) geometry.computeVertexNormals();
      const info = doc.materials?.[primitive.material] || {};
      const pbr = info.pbrMetallicRoughness || {};
      const material = new THREE.MeshLambertMaterial({ color: pbr.baseColorFactor || 0xffffff, side: info.doubleSided ? THREE.DoubleSide : THREE.FrontSide });
      if (pbr.baseColorTexture) {
        const image = doc.images[pbr.baseColorTexture.index];
        const texUrl = new URL(image.uri, base);
        material.map = await new Promise((resolve, reject) => new THREE.TextureLoader().load(texUrl.href, resolve, undefined, reject));
        material.map.colorSpace = THREE.SRGBColorSpace;
        material.needsUpdate = true;
      }
      root.add(new THREE.Mesh(geometry, material));
    }
    if (node.translation) root.position.fromArray(node.translation);
    if (node.rotation) root.quaternion.fromArray(node.rotation);
    if (node.scale) root.scale.fromArray(node.scale);
  }
  root.position.add(new THREE.Vector3(...position));
  root.scale.multiplyScalar(scale);
  root.traverse((item) => { if (item.isMesh) { item.castShadow = true; item.receiveShadow = true; } });
  scene.add(root);
  return root;
}
