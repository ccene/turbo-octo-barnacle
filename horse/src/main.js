import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import GUI from 'three/addons/libs/lil-gui.module.min.js';
import { createHorse } from './horse.js';

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xccd6dd, 16, 45);

const skyCanvas = document.createElement('canvas');
skyCanvas.width = 2;
skyCanvas.height = 256;
const skyContext = skyCanvas.getContext('2d');
const skyGradient = skyContext.createLinearGradient(0, 0, 0, 256);
skyGradient.addColorStop(0, '#7fa3c8');
skyGradient.addColorStop(0.55, '#c3d2dc');
skyGradient.addColorStop(1, '#ccd6dd');
skyContext.fillStyle = skyGradient;
skyContext.fillRect(0, 0, 2, 256);
const skyTexture = new THREE.CanvasTexture(skyCanvas);
skyTexture.colorSpace = THREE.SRGBColorSpace;
scene.background = skyTexture;

const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 120);
camera.position.set(3.6, 2.0, 4.0);

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 1.0, 0);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.minDistance = 1.6;
controls.maxDistance = 14;
controls.maxPolarAngle = Math.PI * 0.49;
controls.autoRotateSpeed = 1.4;
controls.update();

const pmremGenerator = new THREE.PMREMGenerator(renderer);
scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
pmremGenerator.dispose();

const hemisphereLight = new THREE.HemisphereLight(0xe8f0ff, 0x8a7a5a, 0.45);
scene.add(hemisphereLight);

const sunLight = new THREE.DirectionalLight(0xfff1de, 1.9);
sunLight.position.set(4, 6.5, 3);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.left = -4;
sunLight.shadow.camera.right = 4;
sunLight.shadow.camera.top = 4;
sunLight.shadow.camera.bottom = -4;
sunLight.shadow.camera.near = 1;
sunLight.shadow.camera.far = 18;
sunLight.shadow.bias = -0.0002;
sunLight.shadow.normalBias = 0.02;
scene.add(sunLight);

const ground = new THREE.Mesh(
  new THREE.CircleGeometry(60, 64),
  new THREE.MeshStandardMaterial({ color: 0x93a06f, roughness: 1, metalness: 0 })
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

const horse = createHorse();
scene.add(horse.group);

const params = {
  gait: 'walk',
  speed: 1,
  autoRotate: false,
  coatColor: '#7a4526',
  maneColor: '#1c1410',
};

const gui = new GUI({ title: 'Horse' });
gui.add(params, 'gait', ['idle', 'walk', 'trot']).name('Gait');
gui.add(params, 'speed', 0, 2, 0.01).name('Speed');
gui.add(params, 'autoRotate').name('Auto-rotate').onChange((value) => {
  controls.autoRotate = value;
});
gui.addColor(params, 'coatColor').name('Coat').onChange((value) => horse.setCoatColor(value));
gui.addColor(params, 'maneColor').name('Mane & tail').onChange((value) => horse.setManeColor(value));

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let pointerDownAt = null;

function pickHorse(event) {
  pointer.set(
    (event.clientX / window.innerWidth) * 2 - 1,
    -(event.clientY / window.innerHeight) * 2 + 1
  );
  raycaster.setFromCamera(pointer, camera);
  return raycaster.intersectObject(horse.group, true).length > 0;
}

renderer.domElement.addEventListener('pointerdown', (event) => {
  pointerDownAt = { x: event.clientX, y: event.clientY };
});

renderer.domElement.addEventListener('pointerup', (event) => {
  if (!pointerDownAt) return;
  const distance = Math.hypot(event.clientX - pointerDownAt.x, event.clientY - pointerDownAt.y);
  pointerDownAt = null;
  if (distance < 6 && pickHorse(event)) horse.triggerHeadToss();
});

renderer.domElement.addEventListener('pointermove', (event) => {
  document.body.style.cursor = pickHorse(event) ? 'pointer' : 'default';
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

const clock = new THREE.Clock();
renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 0.05);
  horse.update(dt, params);
  controls.update();
  renderer.render(scene, camera);
});
