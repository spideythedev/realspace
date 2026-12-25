import './style.css';
import * as THREE from 'three';

const sceneRoot = document.querySelector('#scene');
const intro = document.querySelector('#intro');
const enterButton = document.querySelector('#enter');
const status = document.querySelector('#status');
const helpToggle = document.querySelector('#help-toggle');
const helpPanel = document.querySelector('#help-panel');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xb9cbd0);
scene.fog = new THREE.FogExp2(0xb9cbd0, 0.007);

const camera = new THREE.PerspectiveCamera(68, window.innerWidth / window.innerHeight, 0.1, 500);
camera.position.set(0, 1.7, 17);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: 'high-performance'
});

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
sceneRoot.appendChild(renderer.domElement);

function createSurfaceTexture(baseColor, seed, density = 1800, size = 512) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext('2d');
  context.fillStyle = baseColor;
  context.fillRect(0, 0, size, size);

  let state = seed >>> 0;
  const random = () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };

  for (let i = 0; i < density; i += 1) {
    const shade = random() > 0.5 ? 255 : 0;
    const alpha = 0.025 + random() * 0.075;
    context.fillStyle = `rgba(${shade}, ${shade}, ${shade}, ${alpha})`;
    const x = random() * size;
    const y = random() * size;
    const radius = 0.4 + random() * 1.8;
    context.fillRect(x, y, radius, radius);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
  return texture;
}

const asphaltTexture = createSurfaceTexture('#343a3a', 17, 4200);
asphaltTexture.repeat.set(5, 38);

const pavementTexture = createSurfaceTexture('#aaa99d', 31, 2600);
pavementTexture.repeat.set(2, 34);

const groundTexture = createSurfaceTexture('#66766a', 53, 5200);
groundTexture.repeat.set(22, 40);

const concreteTexture = createSurfaceTexture('#8e9690', 79, 2200);
concreteTexture.repeat.set(2, 2);

const materials = {
  ground: new THREE.MeshStandardMaterial({ color: 0xffffff, map: groundTexture, roughness: 1 }),
  road: new THREE.MeshStandardMaterial({ color: 0xffffff, map: asphaltTexture, roughness: 0.96 }),
  pavement: new THREE.MeshStandardMaterial({ color: 0xffffff, map: pavementTexture, roughness: 1 }),
  concrete: new THREE.MeshStandardMaterial({ color: 0xffffff, map: concreteTexture, roughness: 0.94 }),
  white: new THREE.MeshStandardMaterial({ color: 0xe5e1d4, roughness: 0.88 }),
  dark: new THREE.MeshStandardMaterial({ color: 0x333c3d, roughness: 0.72 }),
  glass: new THREE.MeshStandardMaterial({
    color: 0x536d73,
    roughness: 0.22,
    metalness: 0.35
  }),
  leaf: new THREE.MeshStandardMaterial({ color: 0x536b4e, roughness: 1 }),
  trunk: new THREE.MeshStandardMaterial({ color: 0x594b3c, roughness: 1 }),
  line: new THREE.MeshStandardMaterial({ color: 0xd8d2b9, roughness: 1 })
};

const hemiLight = new THREE.HemisphereLight(0xdce9ed, 0x59604b, 1.8);
scene.add(hemiLight);

const sun = new THREE.DirectionalLight(0xffe2bd, 3.2);
sun.position.set(-35, 55, 25);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -65;
sun.shadow.camera.right = 65;
sun.shadow.camera.top = 65;
sun.shadow.camera.bottom = -65;
sun.shadow.normalBias = 0.025;
sun.shadow.bias = -0.00015;
sun.shadow.camera.far = 180;
scene.add(sun);

const fill = new THREE.DirectionalLight(0xc4dce8, 0.65);
fill.position.set(25, 18, -35);
scene.add(fill);

function addBox(parent, x, y, z, width, height, depth, material, castShadow = true) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function addCylinder(parent, x, y, z, radiusTop, radiusBottom, height, material, segments = 8) {
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(radiusTop, radiusBottom, height, segments),
    material
  );
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function createBuilding(x, z, width, depth, height, color, seed) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  scene.add(group);

  const facade = new THREE.MeshStandardMaterial({ color, roughness: 0.92 });
  addBox(group, 0, height / 2, 0, width, height, depth, facade);
  addBox(group, 0, height + 0.12, 0, width + 0.3, 0.24, depth + 0.3, materials.concrete, false);

  const floors = Math.max(1, Math.floor(height / 3.2));
  const columns = Math.max(2, Math.floor(width / 2.2));
  const windowMaterial = new THREE.MeshStandardMaterial({
    color: 0x526c72,
    roughness: 0.28,
    metalness: 0.18
  });
  const trimMaterial = new THREE.MeshStandardMaterial({ color: 0xc2bcae, roughness: 0.85 });

  for (let floor = 0; floor < floors; floor += 1) {
    for (let column = 0; column < columns; column += 1) {
      const windowWidth = Math.min(1.15, width / (columns + 1) * 0.55);
      const windowHeight = 1.45;
      const px = -width / 2 + (column + 1) * width / (columns + 1);
      const py = 1.15 + floor * 3.05;
      if (py + windowHeight / 2 > height - 0.45) continue;

      const window = addBox(group, px, py, depth / 2 + 0.012, windowWidth, windowHeight, 0.035, windowMaterial, false);
      window.material = windowMaterial;
      addBox(group, px, py - windowHeight / 2 - 0.07, depth / 2 + 0.035, windowWidth + 0.12, 0.12, 0.1, trimMaterial, false);

      if ((seed + floor * 7 + column * 3) % 5 === 0) {
        addBox(group, px, py + 0.05, depth / 2 + 0.09, windowWidth + 0.1, 0.08, 0.3, materials.dark, false);
      }
    }
  }

  addBox(group, 0, 0.8, depth / 2 + 0.08, 1.35, 1.6, 0.12, materials.dark, false);
  addBox(group, 0, 1.65, depth / 2 + 0.16, 1.18, 0.04, 0.04, materials.white, false);
  return group;
}

function createTree(x, z, scale = 1) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.scale.setScalar(scale);
  scene.add(group);

  addCylinder(group, 0, 1.8, 0, 0.12, 0.2, 3.6, materials.trunk, 7);

  const crownMaterial = materials.leaf;
  const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(1.35, 1), crownMaterial);
  crown.position.set(0, 4.1, 0);
  crown.scale.set(1, 1.2, 0.95);
  crown.castShadow = true;
  crown.receiveShadow = true;
  group.add(crown);

  const second = new THREE.Mesh(new THREE.IcosahedronGeometry(0.95, 1), crownMaterial);
  second.position.set(0.65, 4.6, 0.2);
  second.castShadow = true;
  group.add(second);
}

function createLamp(x, z) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  scene.add(group);
  addCylinder(group, 0, 2.3, 0, 0.055, 0.075, 4.6, materials.dark, 8);
  addBox(group, 0.22, 4.5, 0, 0.5, 0.08, 0.08, materials.dark, false);
  addBox(group, 0.47, 4.34, 0, 0.3, 0.22, 0.28, materials.white, false);
}

function createCar(x, z, color, rotation = 0) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.rotation.y = rotation;
  scene.add(group);

  const bodyMaterial = new THREE.MeshStandardMaterial({ color, roughness: 0.32, metalness: 0.42 });
  addBox(group, 0, 0.62, 0, 2.1, 0.65, 4.1, bodyMaterial);
  addBox(group, 0, 1.12, -0.2, 1.7, 0.62, 2.1, materials.glass);
  addBox(group, 0, 1.45, -0.2, 1.75, 0.08, 2.15, materials.dark, false);

  const wheelMaterial = new THREE.MeshStandardMaterial({ color: 0x202526, roughness: 0.9 });
  for (const side of [-1, 1]) {
    for (const end of [-1, 1]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.2, 16), wheelMaterial);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(side * 1.03, 0.42, end * 1.25);
      wheel.castShadow = true;
      group.add(wheel);
    }
  }
}

function createRoad() {
  addBox(scene, 0, -0.12, 0, 15, 0.24, 180, materials.road, false);
  addBox(scene, -9.1, -0.04, 0, 3.2, 0.18, 180, materials.pavement);
  addBox(scene, 9.1, -0.04, 0, 3.2, 0.18, 180, materials.pavement);
  addBox(scene, 0, -0.08, 0, 0.13, 0.035, 180, materials.line, false);

  for (let z = -84; z < 90; z += 10) {
    addBox(scene, 0, 0.015, z, 0.16, 0.035, 4.4, materials.line, false);
  }

  addBox(scene, 0, -0.3, 0, 90, 0.3, 180, materials.ground, false);
}

function buildEnvironment() {
  createRoad();

  for (let z = -78; z <= 78; z += 26) {
    createBuilding(-19, z, 12, 13, 9 + ((z + 78) % 3) * 2, 0xb7aa94, z + 80);
    createBuilding(19, z - 8, 13, 15, 12 + ((z + 78) % 4), 0x9daba6, z + 82);
    createTree(-10.8, z + 8, 0.9);
    createTree(10.8, z - 4, 1);
    createLamp(-8.1, z - 8);
    createLamp(8.1, z + 5);
  }

  createCar(-3.2, 7, 0x8c4939, 0);
  createCar(3.2, -17, 0x596b76, Math.PI);
  createCar(-3.2, -43, 0xaaa28c, 0);

  for (let i = 0; i < 32; i += 1) {
    const z = -88 + i * 5.5;
    const side = i % 2 === 0 ? -1 : 1;
    createTree(side * (27 + (i % 3) * 3), z, 0.8 + (i % 4) * 0.12);
  }
}

buildEnvironment();

const keys = new Set();
const movement = { forward: false, backward: false, left: false, right: false };
const clock = new THREE.Clock();
const direction = new THREE.Vector3();
const velocity = new THREE.Vector3();
const up = new THREE.Vector3(0, 1, 0);

let yaw = 0;
let pitch = 0;
let playing = false;
let pointerLocked = false;

function setPlaying(value) {
  playing = value;
  document.body.classList.toggle('is-playing', value);
  intro.classList.toggle('is-hidden', value);
  status.textContent = value ? 'EXPLORATION MODE' : 'ENVIRONMENT PAUSED';
}

function requestPointerLock() {
  if (!renderer.domElement.requestPointerLock) {
    status.textContent = 'MOUSE LOOK UNAVAILABLE';
    return;
  }

  try {
    const request = renderer.domElement.requestPointerLock();
    if (request && typeof request.catch === 'function') {
      request.catch(() => {
        status.textContent = 'CLICK THE SCENE TO ENABLE MOUSE LOOK';
      });
    }
  } catch {
    status.textContent = 'CLICK THE SCENE TO ENABLE MOUSE LOOK';
  }
}

renderer.domElement.addEventListener('click', () => {
  if (playing && !pointerLocked && renderer.domElement.requestPointerLock) {
    requestPointerLock();
  }
});

document.addEventListener('pointerlockerror', () => {
  status.textContent = 'MOUSE LOOK UNAVAILABLE — USE KEYBOARD CONTROLS';
});

enterButton.addEventListener('click', () => {
  setPlaying(true);
  requestPointerLock();
});

document.addEventListener('pointerlockchange', () => {
  pointerLocked = document.pointerLockElement === renderer.domElement;
  if (!pointerLocked && playing) setPlaying(false);
});

document.addEventListener('mousemove', (event) => {
  if (!pointerLocked) return;
  yaw -= event.movementX * 0.002;
  pitch -= event.movementY * 0.002;
  pitch = THREE.MathUtils.clamp(pitch, -1.25, 1.25);
});

let touchLookPointer = null;
let lastTouchX = 0;
let lastTouchY = 0;

renderer.domElement.addEventListener('pointerdown', (event) => {
  if (!playing || event.pointerType !== 'touch') return;
  touchLookPointer = event.pointerId;
  lastTouchX = event.clientX;
  lastTouchY = event.clientY;
  renderer.domElement.setPointerCapture(event.pointerId);
});

renderer.domElement.addEventListener('pointermove', (event) => {
  if (event.pointerId !== touchLookPointer) return;
  yaw -= (event.clientX - lastTouchX) * 0.004;
  pitch -= (event.clientY - lastTouchY) * 0.004;
  pitch = THREE.MathUtils.clamp(pitch, -1.25, 1.25);
  lastTouchX = event.clientX;
  lastTouchY = event.clientY;
});

function stopTouchLook(event) {
  if (event.pointerId === touchLookPointer) touchLookPointer = null;
}

renderer.domElement.addEventListener('pointerup', stopTouchLook);
renderer.domElement.addEventListener('pointercancel', stopTouchLook);

document.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) {
    event.preventDefault();
  }
  keys.add(key);
});

document.addEventListener('keyup', (event) => keys.delete(event.key.toLowerCase()));
function clearInput() {
  keys.clear();
  movement.forward = false;
  movement.backward = false;
  movement.left = false;
  movement.right = false;
}

window.addEventListener('blur', clearInput);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) clearInput();
});

helpToggle.addEventListener('click', () => {
  helpPanel.hidden = !helpPanel.hidden;
});

document.querySelectorAll('[data-move]').forEach((button) => {
  const name = button.dataset.move;
  const start = (event) => {
    event.preventDefault();
    movement[name] = true;
  };
  const stop = (event) => {
    event.preventDefault();
    movement[name] = false;
  };

  button.addEventListener('pointerdown', start);
  button.addEventListener('pointerup', stop);
  button.addEventListener('pointerleave', stop);
  button.addEventListener('pointercancel', stop);
});

function updateMovement(delta) {
  const forward = keys.has('w') || keys.has('arrowup') || movement.forward;
  const backward = keys.has('s') || keys.has('arrowdown') || movement.backward;
  const left = keys.has('a') || keys.has('arrowleft') || movement.left;
  const right = keys.has('d') || keys.has('arrowright') || movement.right;

  direction.set(0, 0, 0);
  if (forward) direction.z -= 1;
  if (backward) direction.z += 1;
  if (left) direction.x -= 1;
  if (right) direction.x += 1;
  if (direction.lengthSq() === 0) return;

  direction.normalize();
  const speed = keys.has('shift') ? 13 : 6;
  const sin = Math.sin(yaw);
  const cos = Math.cos(yaw);

  velocity.set(
    direction.x * cos - direction.z * sin,
    0,
    direction.x * sin + direction.z * cos
  );

  camera.position.addScaledVector(velocity, speed * delta);
  camera.position.x = THREE.MathUtils.clamp(camera.position.x, -7, 7);
  camera.position.z = THREE.MathUtils.clamp(camera.position.z, -86, 86);
}

function animate() {
  requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), 0.05);

  if (playing) updateMovement(delta);

  camera.rotation.order = 'YXZ';
  camera.rotation.y = yaw;
  camera.rotation.x = pitch;
  renderer.render(scene, camera);
}

animate();

function resize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
}

window.addEventListener('resize', resize);

if ('ontouchstart' in window) {
  status.textContent = 'TOUCH CONTROLS AVAILABLE';
}
