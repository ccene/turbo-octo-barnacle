import * as THREE from 'three';
import { createHorse } from '../src/horse.js';

let failures = 0;

function check(name, condition, detail = '') {
  if (condition) {
    console.log(`ok   ${name}`);
  } else {
    failures++;
    console.error(`FAIL ${name} ${detail}`);
  }
}

const horse = createHorse();
const scene = new THREE.Scene();
scene.add(horse.group);

let meshCount = 0;
horse.group.traverse((object) => {
  if (object.isMesh) meshCount++;
});
check('mesh count > 40', meshCount > 40, `got ${meshCount}`);

horse.update(0.016, { gait: 'idle', speed: 0 });
scene.updateMatrixWorld(true);
const restBox = new THREE.Box3().setFromObject(horse.group);
const restSize = restBox.getSize(new THREE.Vector3());
check('height plausible', restSize.y > 1.7 && restSize.y < 2.3, `y=${restSize.y.toFixed(3)}`);
check('length plausible', restSize.z > 1.8 && restSize.z < 2.8, `z=${restSize.z.toFixed(3)}`);
check('width plausible', restSize.x > 0.3 && restSize.x < 0.9, `x=${restSize.x.toFixed(3)}`);
check('hooves on ground at rest', restBox.min.y > -0.05 && restBox.min.y < 0.08, `minY=${restBox.min.y.toFixed(3)}`);

function assertFinite(label) {
  let bad = 0;
  horse.group.traverse((object) => {
    for (const value of object.matrixWorld.elements) {
      if (!Number.isFinite(value)) bad++;
    }
  });
  check(`finite matrices (${label})`, bad === 0, `bad=${bad}`);
}

const scenarios = [
  { gait: 'walk', speed: 1 },
  { gait: 'trot', speed: 1.4 },
  { gait: 'idle', speed: 0 },
  { gait: 'walk', speed: 0 },
  { gait: 'walk', speed: 2 },
  { gait: 'trot', speed: 0.2 },
];

let minY = Infinity;
for (const scenario of scenarios) {
  for (let i = 0; i < 600; i++) {
    horse.update(1 / 60, scenario);
    if (i % 10 === 0) {
      scene.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(horse.group);
      minY = Math.min(minY, box.min.y);
    }
  }
  assertFinite(`${scenario.gait}@${scenario.speed}`);
}
check('no deep ground penetration', minY > -0.06, `minY=${minY.toFixed(3)}`);

horse.triggerHeadToss();
for (let i = 0; i < 120; i++) horse.update(1 / 60, { gait: 'walk', speed: 1 });
assertFinite('head toss');

horse.setCoatColor('#aa3322');
check('coat color set', horse.materials.coat.color.getHexString() === 'aa3322');
horse.setManeColor('#123456');
check('mane color set', horse.materials.mane.color.getHexString() === '123456');

horse.update(0, { gait: 'walk', speed: 1 });
horse.update(0.016);
assertFinite('edge cases');

if (failures > 0) {
  console.error(`${failures} check(s) failed`);
  process.exit(1);
}
console.log('all checks passed');
