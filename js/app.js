
import * as THREE from 'three';
import { createHands } from './hands.js';
import { createControls } from './controls.js';
import { buildAtrium, buildLaboratory } from './laboratories.js';

// DOM elements
const $ = id => document.getElementById(id);

const canvas = $('world');
const loading = $('loading');
const welcomePanel = $('welcomePanel');
const departmentCard = $('departmentCard');
const locationName = $('locationName');
const interactionLabel = $('interactionLabel');
const interactionName = $('interactionName');
const interactionAction = $('interactionAction');

// Scene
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
  canvas,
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

// Lighting
scene.add(
  new THREE.HemisphereLight(0xffffff, 0x9baabd, 2)
);

const sunlight = new THREE.DirectionalLight(0xffffff, 3);
sunlight.position.set(8, 14, 7);
sunlight.castShadow = true;
scene.add(sunlight);

const fill = new THREE.PointLight(0xb9d8ff, 35, 30);
fill.position.set(-7, 5, -5);
scene.add(fill);

// World
const world = new THREE.Group();
scene.add(world);

const hands = createHands(scene);
const controls = createControls(camera, renderer.domElement);

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

let currentRoom = 'atrium';
let interactiveObjects = [];
let hovered = null;
let grabbed = null;
let facilityEntered = false;

const clock = new THREE.Clock();

// Department information
const descriptions = {
  Biology: 'Explore anatomy, cells, genetics and the systems of life.',
  Chemistry: 'Investigate atoms, molecules, reactions and chemical structures.',
  Physics: 'Experiment with electricity, magnetism, forces and motion.',
  Astronomy: 'Explore planets, stars, orbital systems and the universe.'
};

const departmentCodes = {
  Biology: 'DEPARTMENT 01 / 04',
  Chemistry: 'DEPARTMENT 02 / 04',
  Physics: 'DEPARTMENT 03 / 04',
  Astronomy: 'DEPARTMENT 04 / 04'
};

// UI helpers
function showToast(message) {
  const toast = $('toast');
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add('visible');

  setTimeout(() => {
    toast.classList.remove('visible');
  }, 2200);
}

function showDepartment(subject) {
  if ($('departmentTitle')) {
    $('departmentTitle').textContent = subject;
  }

  if ($('departmentDescription')) {
    $('departmentDescription').textContent =
      descriptions[subject] ||
      'Explore the interactive scientific workstations.';
  }

  if ($('departmentCode')) {
    $('departmentCode').textContent =
      departmentCodes[subject] || 'LABORATORY / ACTIVE';
  }

  departmentCard?.classList.remove('hidden');
  departmentCard?.classList.add('visible');

  if (locationName) {
    locationName.textContent = subject.toUpperCase() + ' LABORATORY';
  }
}

function hideDepartment() {
  departmentCard?.classList.add('hidden');
  departmentCard?.classList.remove('visible');
}

function updateLocation(name) {
  if (locationName) {
    locationName.textContent = name.toUpperCase();
  }
}

// Clear previous room
function clearWorld() {
  while (world.children.length > 0) {
    const child = world.children[0];
    world.remove(child);
  }

  interactiveObjects = [];
  hovered = null;
  grabbed = null;

  interactionLabel?.classList.add('hidden');
}

// Navigation
function enterAtrium() {
  currentRoom = 'atrium';

  clearWorld();
  hideDepartment();

  interactiveObjects = buildAtrium(
    world,
    enterLaboratory
  );

  updateLocation('CENTRAL ATRIUM');
  showToast('Welcome to the Central Atrium');
}

function enterLaboratory(subject) {
  currentRoom = subject;

  clearWorld();

  interactiveObjects = buildLaboratory(
    world,
    subject,
    returnToAtrium
  );

  showDepartment(subject);
  showToast(subject + ' laboratory loaded');
}

function returnToAtrium() {
  enterAtrium();
}

// Object interaction
function getHoveredObject() {
  raycaster.setFromCamera(pointer, camera);

  const hits = raycaster.intersectObjects(
    interactiveObjects,
    true
  );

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

  if (typeof action === 'function') {
    action();
  } else {
    showToast('Selected: ' + (object.userData.name || 'Object'));
  }
}

function grabObject(object) {
  if (!object || grabbed) return;

  grabbed = object;
  showToast('Object grabbed');
}

function releaseObject() {
  grabbed = null;
}

// Mouse position
renderer.domElement.addEventListener('pointermove', event => {
  const rect = renderer.domElement.getBoundingClientRect();

  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
});

// Mouse interaction
renderer.domElement.addEventListener('pointerdown', event => {
  if (event.button === 0 && facilityEntered) {
    useObject(hovered);
  }
});

renderer.domElement.addEventListener('contextmenu', event => {
  event.preventDefault();
});

// Connections for controls.js
window.__atlasHovered = null;
window.__atlasUse = useObject;
window.__atlasGrab = grabObject;
window.__atlasRelease = releaseObject;

// Buttons
$('enterBtn')?.addEventListener('click', () => {
  facilityEntered = true;

  welcomePanel?.classList.add('hidden');

  enterAtrium();
});

$('returnAtrium')?.addEventListener('click', returnToAtrium);

$('resetView')?.addEventListener('click', () => {
  camera.position.set(0, 1.7, 7);
  camera.rotation.set(0, 0, 0);
  showToast('View reset');
});

function toggleHelp() {
  $('helpOverlay')?.classList.toggle('hidden');
}

$('helpBtn')?.addEventListener('click', toggleHelp);
$('closeHelp')?.addEventListener('click', toggleHelp);
$('closeHelpButton')?.addEventListener('click', toggleHelp);

// Resize
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();

  renderer.setSize(
    window.innerWidth,
    window.innerHeight
  );
});

// Animation
function animate() {
  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.05);

  controls.update(delta);

  if (facilityEntered) {
    hovered = getHoveredObject();
  } else {
    hovered = null;
  }

  window.__atlasHovered = hovered;

  if (hovered && facilityEntered) {
    interactionLabel?.classList.remove('hidden');

    if (interactionName) {
      interactionName.textContent =
        hovered.userData.name || 'Scientific object';
    }

    if (interactionAction) {
      interactionAction.textContent = 'CLICK TO INTERACT';
    }
  } else {
    interactionLabel?.classList.add('hidden');
  }

  if (grabbed) {
    const target = controls.getGrabPosition();

    grabbed.position.lerp(
      target,
      Math.min(delta * 8, 1)
    );
  }

  hands.update?.(delta, hovered, grabbed);

  renderer.render(scene, camera);

  // Hide loading screen after the first successful render.
  if (loading && loading.style.display !== 'none') {
    loading.style.display = 'none';
  }
}

// Start
try {
  animate();
} catch (error) {
  console.error('ATLAS initialization failed:', error);

  if (loading) {
    loading.innerHTML =
      '<div class="loading-title">ATLAS</div>' +
      '<div class="loading-sub">FACILITY ERROR — PLEASE REFRESH</div>';
  }
}
const loadingScreen = document.getElementById('loading');

if (loadingScreen) {
  loadingScreen.style.display = 'none';
}
