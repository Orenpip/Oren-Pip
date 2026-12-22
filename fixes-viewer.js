import * as THREE from 'three';
import { GLTFLoader } from './three/GLTFLoader.js';
import { OrbitControls } from './three/OrbitControls.js';
import { RoomEnvironment } from './three/RoomEnvironment.js';

const box = document.getElementById('viewer');
const note = document.getElementById('viewer-note');

export async function start() {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.72;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#3a4147');
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.03).texture;
  scene.environmentIntensity = 0.55;

  const sun = new THREE.DirectionalLight('#ffffff', 2.4);
  sun.position.set(-5, 11, 1);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 25 });
  sun.shadow.normalBias = 0.03;
  scene.add(sun);

  const gltf = await new GLTFLoader().loadAsync('img/fixes.glb', e => {
    note.textContent = `Loading ${(e.loaded / 1e6).toFixed(1)} MB`;
  });
  gltf.scene.traverse(o => {
    if (!o.isMesh) return;
    o.castShadow = o.receiveShadow = true;
    for (const map of [o.material.map, o.material.normalMap]) if (map) map.anisotropy = 8;
  });
  scene.add(gltf.scene);

  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 0.6, 0);
  controls.maxPolarAngle = 1.45;
  controls.minDistance = 3;
  controls.maxDistance = 26;
  controls.enablePan = false;

  const draw = () => renderer.render(scene, camera);
  const size = new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = box;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    draw();
  });
  camera.position.set(-7.6, 9, 10.6).multiplyScalar(box.clientWidth < 600 ? 1.35 : 1);
  controls.update();
  controls.addEventListener('change', draw);
  box.replaceChildren(renderer.domElement);
  renderer.domElement.setAttribute('aria-label', '3D model of the FIXES device. Drag to rotate, scroll or pinch to zoom.');
  size.observe(box);
}
