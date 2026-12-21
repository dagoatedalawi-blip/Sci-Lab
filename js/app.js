
import * as THREE from 'three';
import { createHands } from './hands.js';
import { createControls } from './controls.js';
import { buildAtrium, buildLaboratory } from './laboratories.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xdce8f2);
scene.fog = new THREE.Fog(0xdce8f2, 18, 65);

const camera = new THREE.PerspectiveCamera(
  70,
  window.innerWidth / window.innerHeight,
  0.1,
  150
);
camera.position.set(0, 1.7, 7);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: 'high-performance'
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;

document.querySelector('#app').appendChild(renderer.domElement);

const ambient = new THREE.HemisphereLight(0xffffff, 0x9baabd, 2);
scene.add(ambient);

const sunlight = new THREE.DirectionalLight(0xffffff, 3);
sunlight.position.set(8, 14, 7);
sunlight.castShadow = true;
scene.add(sunlight);

const fill = new THREE.PointLight(0xb9d8ff, 35, 30);
fill.position.set(-7, 5, -5);
scene.add(fill);

const hands = createHands(scene);
const controls = createControls(camera, renderer.domElement);

let currentRoom = 'atrium';
let interactiveObjects = [];
let hovered = null;
let grabbed = null;
let previousTime = 0;

const clock = new THREE.Clock();
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

const world = new THREE.Group();
scene.add(world);

function clearWorld() {
  while (world.children.length) {
    const child = world.children[0];
    world.remove(child);
    child.traverse?.(object => {
      if (object.geometry) object.geometry.dispose();
      if (object.material) {
        if (Array.isArray(object.material)) {
          object.material.forEach(material => material.dispose());
        } else {
          object.material.dispose();
        }
      }
    });
  }
  interactiveObjects = [];
  hovered = null;
}

function enterAtrium() {
  currentRoom = 'atrium';
  clearWorld();
  interactiveObjects = buildAtrium(world, enterLaboratory);
  showMessage('Central Atrium', 'Explore the four scientific departments.');
  updateRoomLabel();
}

function enterLaboratory(subject) {
  currentRoom = subject;
  clearWorld();
  interactiveObjects = buildLaboratory(world, subject, returnToAtrium);
  showMessage(
    subject,
    'Approach the workstations and interact with the experiments.'
  );
  updateRoomLabel();
}

function returnToAtrium() {
  enterAtrium();
}

function showMessage(title, description) {
  const panel = document.querySelector('#department-panel');
  if (!panel) return;

  panel.querySelector('h2').textContent = title;
  panel.querySelector('p').textContent = description;
  panel.classList.add('visible');
}

function updateRoomLabel() {
  const label = document.querySelector('#room-label');
  if (label) label.textContent = currentRoom.toUpperCase();
}

function getHoveredObject() {
  raycaster.setFromCamera(pointer, camera);
  const targets = interactiveObjects.map(item => item.hitbox || item);
  const hits = raycaster.intersectObjects(targets, true);

  if (!hits.length) return null;

  let object = hits[0].object;

  while (object && !object.userData.interaction) {
    object = object.parent;
  }

  return object?.userData.interaction ? object : null;
}

function useObject(object) {
  if (!object) return;
  const action = object.userData.action;
  if (typeof action === 'function') action();
}

function grabObject(object) {
  if (!object || grabbed) return;
  grabbed = object;
}

function releaseObject() {
  grabbed = null;
}

function onPointerMove(event) {
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
}

renderer.domElement.addEventListener('pointermove', onPointerMove);

renderer.domElement.addEventListener('pointerdown', event => {
  if (event.button === 0) useObject(hovered);
});

renderer.domElement.addEventListener('contextmenu', event => {
  event.preventDefault();
});

window.__atlasHovered = null;
window.__atlasUse = useObject;
window.__atlasGrab = grabObject;
window.__atlasRelease = releaseObject;

function resize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

window.addEventListener('resize', resize);

function animate(time) {
  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.05);

  controls.update(delta);

  hovered = getHoveredObject();
  window.__atlasHovered = hovered;

  if (grabbed) {
    const target = controls.getGrabPosition();
    grabbed.position.lerp(target, Math.min(delta * 8, 1));
  }

  hands.update?.(delta, hovered, grabbed);

  renderer.render(scene, camera);
}

enterAtrium();
requestAnimationFrame(animate);
