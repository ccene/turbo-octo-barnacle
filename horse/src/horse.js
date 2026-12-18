import * as THREE from 'three';

const COAT_COLOR = 0x7a4526;
const POINTS_COLOR = 0x241a14;
const MANE_COLOR = 0x1c1410;
const MUZZLE_COLOR = 0x4a3226;
const HOOF_COLOR = 0x2b2622;
const HEAD_TILT = 0.55;
const EAR_BASE_TILT = 0.18;

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function smoothstep(min, max, value) {
  const x = Math.min(1, Math.max(0, (value - min) / (max - min)));
  return x * x * (2 - x);
}

function curveFrom(points) {
  return new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), false, 'centripetal');
}

function taperedTube(curve, { segments = 24, radialSegments = 12, radius, flattenX = 1 }) {
  const geometry = new THREE.TubeGeometry(curve, segments, 1, radialSegments, false);
  const position = geometry.attributes.position;
  const center = new THREE.Vector3();
  const vertex = new THREE.Vector3();
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    curve.getPointAt(t, center);
    const r = radius(t);
    for (let j = 0; j <= radialSegments; j++) {
      const index = i * (radialSegments + 1) + j;
      vertex.fromBufferAttribute(position, index).sub(center);
      vertex.x *= flattenX;
      vertex.multiplyScalar(r);
      vertex.add(center);
      position.setXYZ(index, vertex.x, vertex.y, vertex.z);
    }
  }
  geometry.computeVertexNormals();
  const normal = geometry.attributes.normal;
  const first = new THREE.Vector3();
  const last = new THREE.Vector3();
  for (let i = 0; i <= segments; i++) {
    const a = i * (radialSegments + 1);
    const b = a + radialSegments;
    first.fromBufferAttribute(normal, a);
    last.fromBufferAttribute(normal, b);
    first.add(last).normalize();
    normal.setXYZ(a, first.x, first.y, first.z);
    normal.setXYZ(b, first.x, first.y, first.z);
  }
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  return geometry;
}

function strandCone(radius, height, radialSegments = 6) {
  const geometry = new THREE.ConeGeometry(radius, height, radialSegments);
  geometry.rotateX(Math.PI);
  geometry.translate(0, -height / 2, 0);
  return geometry;
}

export function createHorse() {
  const coatMaterial = new THREE.MeshPhysicalMaterial({
    color: COAT_COLOR,
    roughness: 0.62,
    metalness: 0,
    clearcoat: 0.25,
    clearcoatRoughness: 0.55,
  });
  const pointsMaterial = new THREE.MeshStandardMaterial({ color: POINTS_COLOR, roughness: 0.7 });
  const maneMaterial = new THREE.MeshStandardMaterial({ color: MANE_COLOR, roughness: 0.85 });
  const muzzleMaterial = new THREE.MeshStandardMaterial({ color: MUZZLE_COLOR, roughness: 0.9 });
  const hoofMaterial = new THREE.MeshStandardMaterial({ color: HOOF_COLOR, roughness: 0.45 });
  const eyeMaterial = new THREE.MeshStandardMaterial({ color: 0x0b0806, roughness: 0.12 });
  const glintMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const nostrilMaterial = new THREE.MeshStandardMaterial({ color: 0x140d0a, roughness: 0.95 });

  const root = new THREE.Group();
  root.name = 'horse';
  const body = new THREE.Group();
  root.add(body);
  const torso = new THREE.Group();
  body.add(torso);

  function addMesh(parent, geometry, material, position, scale, rotation) {
    const mesh = new THREE.Mesh(geometry, material);
    if (position) mesh.position.set(...position);
    if (scale) mesh.scale.set(...scale);
    if (rotation) mesh.rotation.set(...rotation);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  addMesh(torso, new THREE.CapsuleGeometry(0.29, 0.72, 6, 24), coatMaterial, [0, 1.2, -0.02], [0.8, 1, 1.05], [Math.PI / 2, 0, 0]);
  addMesh(torso, new THREE.SphereGeometry(0.24, 20, 16), coatMaterial, [0, 1.17, 0.52], [0.85, 1.05, 0.95]);
  addMesh(torso, new THREE.SphereGeometry(0.27, 20, 16), coatMaterial, [0, 1.24, -0.52], [0.85, 1, 1]);
  addMesh(torso, new THREE.SphereGeometry(0.2, 16, 14), coatMaterial, [0.16, 1.22, -0.48], [0.65, 1.05, 1.15]);
  addMesh(torso, new THREE.SphereGeometry(0.2, 16, 14), coatMaterial, [-0.16, 1.22, -0.48], [0.65, 1.05, 1.15]);
  addMesh(torso, new THREE.SphereGeometry(0.14, 16, 12), coatMaterial, [0.14, 1.22, 0.38], [0.7, 1.2, 1]);
  addMesh(torso, new THREE.SphereGeometry(0.14, 16, 12), coatMaterial, [-0.14, 1.22, 0.38], [0.7, 1.2, 1]);
  addMesh(torso, new THREE.SphereGeometry(0.12, 16, 12), coatMaterial, [0, 1.47, 0.3], [0.7, 0.8, 1.4]);

  const neck = new THREE.Group();
  neck.position.set(0, 1.38, 0.5);
  body.add(neck);
  const neckCurve = curveFrom([[0, 0, 0], [0, 0.16, 0.16], [0, 0.34, 0.3], [0, 0.44, 0.4]]);
  const neckRadius = (t) => 0.2 - 0.08 * t;
  addMesh(neck, taperedTube(neckCurve, { segments: 20, radialSegments: 14, radius: neckRadius, flattenX: 0.7 }), coatMaterial);

  function crestPoint(t) {
    const point = neckCurve.getPointAt(t);
    const tangent = neckCurve.getTangentAt(t);
    const offset = new THREE.Vector3(0, tangent.z, -tangent.y).normalize().multiplyScalar(neckRadius(t) * 0.92);
    return point.add(offset);
  }

  const crestPoints = [];
  const crestSegments = 9;
  for (let i = 0; i <= crestSegments; i++) {
    crestPoints.push(crestPoint(0.04 + (i / crestSegments) * 0.9));
  }
  const crestCurve = new THREE.CatmullRomCurve3(crestPoints, false, 'centripetal');
  addMesh(neck, taperedTube(crestCurve, { segments: 16, radialSegments: 8, radius: (t) => 0.035 - 0.02 * t, flattenX: 0.5 }), maneMaterial);

  const maneRandom = mulberry32(7);
  for (let i = 0; i < 14; i++) {
    const t = 0.08 + (i / 13) * 0.84;
    const height = 0.1 + maneRandom() * 0.08;
    const strand = new THREE.Mesh(strandCone(0.016 + maneRandom() * 0.01, height), maneMaterial);
    strand.position.copy(crestPoint(t)).add(new THREE.Vector3(0.02, -0.015, 0));
    strand.rotation.x = 0.15 + maneRandom() * 0.3;
    strand.rotation.z = 0.15 + maneRandom() * 0.3;
    strand.castShadow = true;
    neck.add(strand);
  }

  const head = new THREE.Group();
  head.position.set(0, 0.44, 0.4);
  head.rotation.x = HEAD_TILT;
  neck.add(head);

  addMesh(head, new THREE.SphereGeometry(0.105, 20, 16), coatMaterial, [0, 0.01, 0.06], [0.78, 0.95, 1.05]);
  const faceCurve = curveFrom([[0, 0, 0.08], [0, -0.015, 0.26], [0, -0.035, 0.44]]);
  addMesh(head, taperedTube(faceCurve, { segments: 12, radialSegments: 12, radius: (t) => 0.075 - 0.025 * t, flattenX: 0.75 }), coatMaterial);
  addMesh(head, new THREE.SphereGeometry(0.055, 16, 14), muzzleMaterial, [0, -0.045, 0.45], [0.9, 0.8, 1.05]);
  addMesh(head, new THREE.SphereGeometry(0.07, 16, 14), coatMaterial, [0, -0.075, 0.18], [0.75, 0.75, 1.25]);
  addMesh(head, new THREE.SphereGeometry(0.011, 8, 8), nostrilMaterial, [0.026, -0.038, 0.482], [1, 0.8, 0.6]);
  addMesh(head, new THREE.SphereGeometry(0.011, 8, 8), nostrilMaterial, [-0.026, -0.038, 0.482], [1, 0.8, 0.6]);
  addMesh(head, new THREE.SphereGeometry(0.021, 14, 12), eyeMaterial, [0.078, 0.035, 0.14]);
  addMesh(head, new THREE.SphereGeometry(0.021, 14, 12), eyeMaterial, [-0.078, 0.035, 0.14]);
  addMesh(head, new THREE.SphereGeometry(0.005, 6, 6), glintMaterial, [0.086, 0.042, 0.148]);
  addMesh(head, new THREE.SphereGeometry(0.005, 6, 6), glintMaterial, [-0.086, 0.042, 0.148]);

  function buildEar(side) {
    const ear = new THREE.Group();
    ear.position.set(0.05 * side, 0.1, 0.0);
    ear.rotation.z = -0.22 * side;
    ear.rotation.x = EAR_BASE_TILT;
    const earCurve = curveFrom([[0, 0, 0], [0, 0.07, 0.005], [0, 0.13, 0.012]]);
    addMesh(ear, taperedTube(earCurve, { segments: 6, radialSegments: 8, radius: (t) => 0.026 - 0.023 * t, flattenX: 1.35 }), coatMaterial);
    head.add(ear);
    return ear;
  }
  const earLeft = buildEar(1);
  const earRight = buildEar(-1);

  const forelockRandom = mulberry32(19);
  for (let i = 0; i < 4; i++) {
    const height = 0.08 + forelockRandom() * 0.05;
    const strand = new THREE.Mesh(strandCone(0.014 + forelockRandom() * 0.008, height), maneMaterial);
    strand.position.set((forelockRandom() - 0.5) * 0.05, 0.1, 0.02 + forelockRandom() * 0.02);
    strand.rotation.x = -0.7 - forelockRandom() * 0.4;
    strand.rotation.z = (forelockRandom() - 0.5) * 0.3;
    strand.castShadow = true;
    head.add(strand);
  }

  function buildFrontLeg(side) {
    const upper = new THREE.Group();
    upper.position.set(0.15 * side, 1.26, 0.4);
    body.add(upper);
    const upperCurve = curveFrom([[0, 0.02, 0], [0, -0.3, -0.03], [0, -0.55, -0.01], [0, -0.71, 0]]);
    addMesh(upper, taperedTube(upperCurve, { segments: 16, radialSegments: 12, radius: (t) => 0.088 - 0.042 * t + 0.012 * Math.sin(Math.PI * t), flattenX: 0.8 }), coatMaterial);

    const lower = new THREE.Group();
    lower.position.set(0, -0.71, 0);
    upper.add(lower);
    addMesh(lower, new THREE.SphereGeometry(0.045, 12, 10), pointsMaterial, [0, 0, 0], [1, 1, 1.1]);
    const cannonCurve = curveFrom([[0, 0, 0], [0, -0.33, 0.01]]);
    addMesh(lower, taperedTube(cannonCurve, { segments: 8, radialSegments: 10, radius: (t) => 0.037 - 0.005 * t, flattenX: 0.9 }), pointsMaterial);
    addMesh(lower, new THREE.SphereGeometry(0.04, 12, 10), pointsMaterial, [0, -0.33, 0.01]);

    const hoof = new THREE.Group();
    hoof.position.set(0, -0.33, 0.01);
    lower.add(hoof);
    const pasternCurve = curveFrom([[0, 0, 0], [0, -0.1, 0.035]]);
    addMesh(hoof, taperedTube(pasternCurve, { segments: 6, radialSegments: 10, radius: (t) => 0.036 + 0.008 * t, flattenX: 0.95 }), pointsMaterial);
    addMesh(hoof, new THREE.CylinderGeometry(0.05, 0.064, 0.1, 14), hoofMaterial, [0, -0.17, 0.055], [1, 1, 1.15]);
    return { upper, lower, hoof, front: true };
  }

  function buildHindLeg(side) {
    const upper = new THREE.Group();
    upper.position.set(0.17 * side, 1.3, -0.46);
    body.add(upper);
    const upperCurve = curveFrom([[0, 0.04, 0], [0, -0.3, 0.08], [0, -0.55, 0.02], [0, -0.76, -0.05]]);
    addMesh(upper, taperedTube(upperCurve, { segments: 18, radialSegments: 12, radius: (t) => 0.125 - 0.075 * t + 0.012 * Math.sin(Math.PI * t), flattenX: 0.78 }), coatMaterial);

    const lower = new THREE.Group();
    lower.position.set(0, -0.76, -0.05);
    upper.add(lower);
    addMesh(lower, new THREE.SphereGeometry(0.048, 12, 10), pointsMaterial);
    addMesh(lower, new THREE.SphereGeometry(0.028, 10, 8), pointsMaterial, [0, 0.03, -0.045]);
    const cannonCurve = curveFrom([[0, 0, 0], [0, -0.29, 0.04]]);
    addMesh(lower, taperedTube(cannonCurve, { segments: 8, radialSegments: 10, radius: (t) => 0.036 - 0.004 * t, flattenX: 0.9 }), pointsMaterial);
    addMesh(lower, new THREE.SphereGeometry(0.04, 12, 10), pointsMaterial, [0, -0.29, 0.04]);

    const hoof = new THREE.Group();
    hoof.position.set(0, -0.29, 0.04);
    lower.add(hoof);
    const pasternCurve = curveFrom([[0, 0, 0], [0, -0.11, 0.04]]);
    addMesh(hoof, taperedTube(pasternCurve, { segments: 6, radialSegments: 10, radius: (t) => 0.036 + 0.009 * t, flattenX: 0.95 }), pointsMaterial);
    addMesh(hoof, new THREE.CylinderGeometry(0.05, 0.064, 0.12, 14), hoofMaterial, [0, -0.19, 0.06], [1, 1, 1.15]);
    return { upper, lower, hoof, front: false };
  }

  const legs = {
    LF: buildFrontLeg(1),
    RF: buildFrontLeg(-1),
    LH: buildHindLeg(1),
    RH: buildHindLeg(-1),
  };

  const tail = new THREE.Group();
  tail.position.set(0, 1.4, -0.7);
  body.add(tail);
  const dockCurve = curveFrom([[0, 0, 0], [0, -0.12, -0.06], [0, -0.2, -0.1]]);
  addMesh(tail, taperedTube(dockCurve, { segments: 8, radialSegments: 10, radius: (t) => 0.05 - 0.02 * t, flattenX: 0.85 }), maneMaterial);

  const tailStrands = [];
  const tailRandom = mulberry32(42);
  for (let i = 0; i < 16; i++) {
    const length = 0.5 + tailRandom() * 0.25;
    const strandCurve = curveFrom([
      [0, 0, 0],
      [(tailRandom() - 0.5) * 0.04, -length * 0.45, -length * 0.1],
      [(tailRandom() - 0.5) * 0.07, -length * 0.85, -length * 0.22],
      [(tailRandom() - 0.5) * 0.09, -length, -length * 0.3],
    ]);
    const strand = new THREE.Mesh(
      taperedTube(strandCurve, { segments: 8, radialSegments: 6, radius: (t) => 0.024 * (1 - t) + 0.003, flattenX: 0.7 }),
      maneMaterial
    );
    strand.position.set((tailRandom() - 0.5) * 0.05, -0.16 - tailRandom() * 0.06, -0.08 - tailRandom() * 0.04);
    strand.castShadow = true;
    tail.add(strand);
    tailStrands.push({ mesh: strand, phase: tailRandom() * Math.PI * 2 });
  }

  const GAITS = {
    walk: {
      frequency: 1.15,
      upperAmp: 0.26,
      kneeAmp: 0.75,
      bobAmp: 0.022,
      bobOffset: 0.25,
      nodAmp: 0.05,
      swing: [0.3, 0.7],
      offsets: { LH: 0.7, LF: 0.45, RH: 0.2, RF: 0.95 },
    },
    trot: {
      frequency: 1.9,
      upperAmp: 0.4,
      kneeAmp: 0.95,
      bobAmp: 0.045,
      bobOffset: 0.475,
      nodAmp: 0.09,
      swing: [0.225, 0.775],
      offsets: { LF: 0.775, RH: 0.775, RF: 0.275, LH: 0.275 },
    },
  };

  const state = {
    time: 0,
    phase: 0,
    frequency: 0,
    upperAmp: 0,
    kneeAmp: 0,
    bobAmp: 0,
    nodAmp: 0,
    tossTime: -1,
  };

  function earFlick(time, offset) {
    const local = (time + offset) % 5.3;
    const x = (local - 0.15) / 0.07;
    return Math.exp(-x * x) * 0.35;
  }

  function update(dt, params = {}) {
    const gaitName = params.gait === 'walk' || params.gait === 'trot' ? params.gait : 'idle';
    const speed = Math.max(0, params.speed ?? 1);
    const gait = GAITS[gaitName] || null;
    const motionScale = gait ? smoothstep(0.04, 0.3, speed) : 0;
    const blend = Math.min(1, dt * 4);
    state.frequency += ((gait ? gait.frequency * speed : 0) - state.frequency) * blend;
    state.upperAmp += ((gait ? gait.upperAmp * motionScale : 0) - state.upperAmp) * blend;
    state.kneeAmp += ((gait ? gait.kneeAmp * motionScale : 0) - state.kneeAmp) * blend;
    state.bobAmp += ((gait ? gait.bobAmp * motionScale : 0) - state.bobAmp) * blend;
    state.nodAmp += ((gait ? gait.nodAmp * motionScale : 0) - state.nodAmp) * blend;
    state.time += dt;
    state.phase = (state.phase + dt * state.frequency) % 1;
    const time = state.time;
    const phase = state.phase;

    const legBlend = Math.min(1, dt * 10);
    for (const name of Object.keys(legs)) {
      const leg = legs[name];
      let upperTarget = 0;
      let lowerTarget = 0;
      if (gait) {
        const p = (phase + gait.offsets[name]) % 1;
        const swingStart = gait.swing[0];
        const swingEnd = gait.swing[1];
        const swingDuration = swingEnd - swingStart;
        const amp = state.upperAmp * (leg.front ? 1 : 0.85);
        if (p >= swingStart && p < swingEnd) {
          const s = (p - swingStart) / swingDuration;
          upperTarget = amp * Math.cos(Math.PI * s);
          lowerTarget = state.kneeAmp * Math.sin(Math.PI * s) * (leg.front ? 1 : 0.8);
        } else {
          const s = ((p - swingEnd + 1) % 1) / (1 - swingDuration);
          upperTarget = -amp * Math.cos(Math.PI * s);
          lowerTarget = (leg.front ? 0.5 : 0.35) * Math.max(0, -upperTarget);
        }
      }
      leg.upper.rotation.x += (upperTarget - leg.upper.rotation.x) * legBlend;
      leg.lower.rotation.x += (lowerTarget - leg.lower.rotation.x) * legBlend;
      leg.hoof.rotation.x = -(leg.upper.rotation.x + leg.lower.rotation.x) * 0.7;
    }

    const idleWeight = 1 - Math.min(1, state.upperAmp * 4);
    const bobOffset = gait ? gait.bobOffset : 0.25;
    body.position.y =
      state.bobAmp * (0.5 + 0.5 * Math.cos(4 * Math.PI * (phase - bobOffset))) -
      state.upperAmp * 0.05;
    body.rotation.x = state.bobAmp * 0.6 * Math.sin(4 * Math.PI * phase + 1.2);
    neck.rotation.x = state.nodAmp * Math.sin(4 * Math.PI * phase + Math.PI) + 0.05 * Math.sin(time * 0.5) * idleWeight;
    neck.rotation.z = 0.035 * Math.sin(time * 0.32) * idleWeight;
    head.rotation.x = HEAD_TILT - neck.rotation.x * 0.55 + 0.03 * Math.sin(time * 0.7) * idleWeight;

    const breath = Math.sin(time * 1.7);
    torso.scale.set(1 + 0.008 * breath, 1 + 0.01 * breath, 1);

    tail.rotation.z = 0.1 * Math.sin(time * 0.9) + 0.04 * Math.sin(time * 1.7 + 1.3);
    tail.rotation.x = 0.06 * Math.sin(time * 0.6 + 0.5);
    for (const strand of tailStrands) {
      strand.mesh.rotation.x = 0.05 * Math.sin(time * 1.4 + strand.phase);
      strand.mesh.rotation.z = 0.06 * Math.sin(time * 1.1 + strand.phase);
    }

    const earBase = EAR_BASE_TILT - (gaitName === 'trot' ? 0.3 * motionScale : 0);
    earLeft.rotation.x = earBase - earFlick(time, 0);
    earRight.rotation.x = earBase - earFlick(time, 2.9);

    if (state.tossTime >= 0) {
      state.tossTime += dt;
      const progress = state.tossTime / 0.9;
      if (progress >= 1) {
        state.tossTime = -1;
        head.rotation.z = 0;
      } else {
        const envelope = Math.sin(Math.PI * progress);
        neck.rotation.x -= 0.35 * envelope;
        head.rotation.x -= 0.25 * envelope;
        head.rotation.z = 0.22 * Math.sin(progress * Math.PI * 6) * envelope;
      }
    } else {
      head.rotation.z += (0 - head.rotation.z) * Math.min(1, dt * 6);
    }
  }

  function triggerHeadToss() {
    if (state.tossTime < 0) state.tossTime = 0;
  }

  function setCoatColor(value) {
    coatMaterial.color.set(value);
  }

  function setManeColor(value) {
    maneMaterial.color.set(value);
  }

  return {
    group: root,
    materials: {
      coat: coatMaterial,
      points: pointsMaterial,
      mane: maneMaterial,
      muzzle: muzzleMaterial,
      hoof: hoofMaterial,
    },
    update,
    triggerHeadToss,
    setCoatColor,
    setManeColor,
  };
}
