
import * as THREE from 'three';

const materials = {
  white: new THREE.MeshStandardMaterial({ color: 0xf4f7fb, roughness: 0.35 }),
  glass: new THREE.MeshPhysicalMaterial({
    color: 0xc8e5f5,
    roughness: 0.12,
    metalness: 0.05,
    transparent: true,
    opacity: 0.3
  }),
  blue: new THREE.MeshStandardMaterial({ color: 0x83bce5, roughness: 0.3 }),
  purple: new THREE.MeshStandardMaterial({ color: 0xb9a9e8, roughness: 0.35 }),
  peach: new THREE.MeshStandardMaterial({ color: 0xf2bda8, roughness: 0.4 }),
  dark: new THREE.MeshStandardMaterial({ color: 0x344b61, roughness: 0.5 }),
  metal: new THREE.MeshStandardMaterial({ color: 0xb9c6d2, metalness: 0.8, roughness: 0.25 })
};

function box(parent, w, h, d, x, y, z, material) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    material
  );
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function sphere(parent, radius, x, y, z, material) {
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 24, 16),
    material
  );
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  parent.add(mesh);
  return mesh;
}

function cylinder(parent, radiusTop, radiusBottom, height, x, y, z, material) {
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(radiusTop, radiusBottom, height, 24),
    material
  );
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  parent.add(mesh);
  return mesh;
}

function makeFloor(parent, size = 28) {
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(size, size),
    new THREE.MeshStandardMaterial({
      color: 0xe9eff5,
      roughness: 0.65,
      metalness: 0.05
    })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  parent.add(floor);

  const grid = new THREE.GridHelper(size, size, 0xc2d1df, 0xd8e1ea);
  grid.position.y = 0.012;
  parent.add(grid);
}

function makeWalls(parent, size = 28, height = 7) {
  box(parent, size, height, 0.25, 0, height / 2, -size / 2, materials.white);
  box(parent, size, height, 0.25, 0, height / 2, size / 2, materials.white);
  box(parent, 0.25, height, size, -size / 2, height / 2, 0, materials.white);
  box(parent, 0.25, height, size, size / 2, height / 2, 0, materials.white);

  for (let i = -1; i <= 1; i++) {
    box(parent, 0.035, height - 1, size - 0.8,
      i * 4, height / 2, 0, materials.glass);
  }
}

function addLabel(parent, text, x, y, z, color = '#344b61') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;

  const context = canvas.getContext('2d');
  context.clearRect(0, 0, 512, 128);
  context.fillStyle = 'rgba(255,255,255,0.88)';
  context.roundRect(8, 8, 496, 112, 22);
  context.fill();

  context.font = 'bold 42px Arial';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillStyle = color;
  context.fillText(text.toUpperCase(), 256, 64);

  const texture = new THREE.CanvasTexture(canvas);
  const material = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    depthWrite: false
  });

  const label = new THREE.Mesh(
    new THREE.PlaneGeometry(2.4, 0.6),
    material
  );

  label.position.set(x, y, z);
  parent.add(label);
  return label;
}

function addInteraction(mesh, action, name) {
  mesh.userData.interaction = true;
  mesh.userData.action = action;
  mesh.userData.name = name;
  return mesh;
}

function createExhibit(parent, name, x, z, color, modelBuilder, action) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  parent.add(group);

  cylinder(group, 1.15, 1.25, 0.25, 0, 0.13, 0, materials.white);
  cylinder(group, 0.9, 0.9, 0.08, 0, 0.3, 0, materials.metal);
  cylinder(group, 0.72, 0.72, 0.04, 0, 0.36, 0, color);

  modelBuilder(group);

  const label = addLabel(group, name, 0, 2.8, 0);
  label.lookAt(0, 2.8, 5);

  const hit = new THREE.Mesh(
    new THREE.CylinderGeometry(1.2, 1.2, 3.2, 16),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 })
  );
  hit.position.y = 1.7;
  addInteraction(hit, action, name);
  group.add(hit);

  return group;
}

function makeSkeleton(parent) {
  const bone = new THREE.MeshStandardMaterial({
    color: 0xe7dfca,
    roughness: 0.7
  });

  sphere(parent, 0.22, 0, 2.1, 0, bone);
  box(parent, 0.12, 0.75, 0.12, 0, 1.55, 0, bone);

  for (let i = 0; i < 5; i++) {
    const rib = new THREE.Mesh(
      new THREE.TorusGeometry(0.32 - i * 0.025, 0.025, 8, 24, Math.PI),
      bone
    );
    rib.position.set(0, 1.85 - i * 0.13, 0);
    rib.rotation.z = Math.PI;
    parent.add(rib);
  }

  cylinder(parent, 0.12, 0.18, 0.3, 0, 1.08, 0, bone);

  for (const side of [-1, 1]) {
    const leg = cylinder(parent, 0.055, 0.08, 0.85, side * 0.13, 0.55, 0, bone);
    leg.rotation.z = side * -0.08;

    const arm = cylinder(parent, 0.045, 0.06, 0.75, side * 0.42, 1.6, 0, bone);
    arm.rotation.z = side * -0.55;

    sphere(parent, 0.09, side * 0.42, 1.15, 0, bone);
  }
}

function makeMolecule(parent) {
  const atoms = [
    [0, 1.5, 0, 0.2, materials.blue],
    [0.65, 2, 0, 0.13, materials.peach],
    [-0.65, 2, 0, 0.13, materials.purple],
    [0.65, 1, 0.4, 0.13, materials.peach],
    [-0.65, 1, -0.4, 0.13, materials.blue],
    [0, 2.4, 0.4, 0.12, materials.purple]
  ];

  const points = atoms.map(a => new THREE.Vector3(a[0], a[1], a[2]));

  for (const [a, b] of [[0,1],[0,2],[0,3],[0,4],[1,5]]) {
    const direction = points[b].clone().sub(points[a]);
    const rod = cylinder(
      parent, 0.035, 0.035, direction.length(),
      (points[a].x + points[b].x) / 2,
      (points[a].y + points[b].y) / 2,
      (points[a].z + points[b].z) / 2,
      materials.metal
    );
    rod.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      direction.normalize()
    );
  }

  atoms.forEach(a => sphere(parent, a[3], a[0], a[1], a[2], a[4]));
}

function makeCircuit(parent) {
  box(parent, 1.4, 0.08, 1, 0, 1.1, 0, materials.dark);

  for (let i = 0; i < 5; i++) {
    box(parent, 0.12, 0.13, 0.12,
      -0.5 + i * 0.25, 1.22, 0, materials.metal);
  }

  for (const x of [-0.5, 0.5]) {
    cylinder(parent, 0.09, 0.09, 0.18, x, 1.3, 0.25, materials.peach);
  }

  for (let i = 0; i < 4; i++) {
    const wire = new THREE.Mesh(
      new THREE.TorusGeometry(0.18, 0.025, 8, 24),
      materials.blue
    );
    wire.position.set(-0.45 + i * 0.3, 1.3, -0.25);
    parent.add(wire);
  }
}

function makeSolarSystem(parent) {
  sphere(parent, 0.35, 0, 1.5, 0,
    new THREE.MeshStandardMaterial({
      color: 0xffcf7a,
      emissive: 0xffa83d,
      emissiveIntensity: 0.5
    }));

  const planetData = [
    [0.65, 0.09, materials.metal],
    [1.05, 0.14, materials.peach],
    [1.5, 0.12, materials.blue],
    [2, 0.17, materials.purple]
  ];

  planetData.forEach(([distance, radius, material], index) => {
    const orbit = new THREE.Mesh(
      new THREE.TorusGeometry(distance, 0.008, 8, 80),
      materials.metal
    );
    orbit.rotation.x = Math.PI / 2;
    orbit.position.y = 1.5;
    parent.add(orbit);

    sphere(parent, radius, distance, 1.5, 0, material);
  });
}

export function buildAtrium(parent, enterLaboratory) {
  makeFloor(parent, 30);
  makeWalls(parent, 30, 8);

  const ceiling = box(parent, 30, 0.3, 30, 0, 8, 0, materials.white);

  const light = new THREE.PointLight(0xffffff, 70, 35);
  light.position.set(0, 7, 0);
  parent.add(light);

  const central = new THREE.Group();
  parent.add(central);

  cylinder(central, 2.3, 2.5, 0.25, 0, 0.12, 0, materials.white);
  cylinder(central, 1.9, 1.9, 0.08, 0, 0.3, 0, materials.blue);

  addLabel(central, 'Science Facility', 0, 3.3, 0, '#536b83');

  const exhibits = [
    {
      name: 'Biology',
      x: -6,
      z: -5,
      color: materials.peach,
      model: makeSkeleton
    },
    {
      name: 'Chemistry',
      x: 6,
      z: -5,
      color: materials.purple,
      model: makeMolecule
    },
    {
      name: 'Physics',
      x: -6,
      z: 5,
      color: materials.blue,
      model: makeCircuit
    },
    {
      name: 'Astronomy',
      x: 6,
      z: 5,
      color: materials.peach,
      model: makeSolarSystem
    }
  ];

  return exhibits.map(item => {
    const group = createExhibit(
      parent,
      item.name,
      item.x,
      item.z,
      item.color,
      item.model,
      () => enterLaboratory(item.name)
    );
    return group.children.find(child => child.userData.interaction);
  });
}

function makeWorkstation(parent, x, z, title, color, builder, action) {
  const station = new THREE.Group();
  station.position.set(x, 0, z);
  parent.add(station);

  box(station, 2.5, 0.16, 1.4, 0, 0.9, 0, materials.white);
  box(station, 0.12, 0.9, 0.12, -1, 0.42, -0.45, materials.metal);
  box(station, 0.12, 0.9, 0.12, 1, 0.42, -0.45, materials.metal);
  box(station, 0.12, 0.9, 0.12, -1, 0.42, 0.45, materials.metal);
  box(station, 0.12, 0.9, 0.12, 1, 0.42, 0.45, materials.metal);

  builder(station);

  addLabel(station, title, 0, 2.5, 0);

  const hit = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 2.5, 1.6),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 })
  );
  hit.position.y = 1.4;
  addInteraction(hit, action, title);
  station.add(hit);

  return hit;
}

export function buildLaboratory(parent, subject, returnToAtrium) {
  makeFloor(parent, 24);
  makeWalls(parent, 24, 7);

  const ceilingLight = new THREE.PointLight(0xffffff, 90, 30);
  ceilingLight.position.set(0, 6, 0);
  parent.add(ceilingLight);

  const accentLight = new THREE.PointLight(0xb6d5ff, 35, 20);
  accentLight.position.set(-6, 3, -5);
  parent.add(accentLight);

  addLabel(parent, `${subject} Laboratory`, 0, 5, -7);

  const backButton = box(
    parent, 2, 0.4, 0.2, 0, 1.6, 9,
    materials.blue
  );
  addInteraction(backButton, returnToAtrium, 'Return to Atrium');

  const experiments = {
    Biology: [
      ['Anatomy Model', materials.peach, makeSkeleton],
      ['Cell Structure', materials.purple, p => {
        sphere(p, 0.65, 0, 1.5, 0, materials.peach);
        sphere(p, 0.25, 0, 1.5, 0, materials.purple);
        for (let i = 0; i < 8; i++) {
          sphere(p, 0.07,
            Math.sin(i) * 0.4,
            1.5 + Math.cos(i) * 0.4,
            Math.cos(i) * 0.3,
            materials.blue);
        }
      }]
    ],
    Chemistry: [
      ['Molecular Bonds', materials.purple, makeMolecule],
      ['Atomic Structure', materials.blue, p => {
        sphere(p, 0.2, 0, 1.5, 0, materials.peach);
        for (let i = 0; i < 3; i++) {
          const orbit = new THREE.Mesh(
            new THREE.TorusGeometry(0.65, 0.015, 8, 64),
            materials.blue
          );
          orbit.position.y = 1.5;
          orbit.rotation.set(i * 0.8, i * 0.7, 0);
          p.add(orbit);
          sphere(p, 0.08, Math.cos(i) * 0.65, 1.5, Math.sin(i) * 0.65, materials.purple);
        }
      }]
    ],
    Physics: [
      ['Electric Circuit', materials.blue, makeCircuit],
      ['Magnetic Field', materials.peach, p => {
        for (let i = 0; i < 5; i++) {
          const ring = new THREE.Mesh(
            new THREE.TorusGeometry(0.3 + i * 0.13, 0.015, 8, 48),
            materials.blue
          );
          ring.position.y = 1.5;
          ring.rotation.x = Math.PI / 2;
          p.add(ring);
        }
        cylinder(p, 0.12, 0.12, 0.8, 0, 1.5, 0, materials.metal);
      }]
    ],
    Astronomy: [
      ['Planetary Orbits', materials.peach, makeSolarSystem],
      ['Star System', materials.purple, p => {
        sphere(p, 0.32, 0, 1.5, 0, materials.peach);
        for (let i = 0; i < 12; i++) {
          sphere(p, 0.035,
            Math.sin(i * 2.1) * 1.3,
            1.5 + Math.cos(i * 1.7) * 0.8,
            Math.cos(i * 2.1) * 1.3,
            materials.blue);
        }
      }]
    ]
  };

  const list = experiments[subject] || experiments.Physics;

  return list.map((experiment, index) => {
    const x = index === 0 ? -4 : 4;
    return makeWorkstation(
      parent,
      x,
      -1,
      experiment[0],
      experiment[1],
      experiment[2],
      () => {
        const label = document.querySelector('#department-panel');
        if (label) {
          label.querySelector('h2').textContent = experiment[0];
          label.querySelector('p').textContent =
            'Experiment selected. Explore the physical model on this workstation.';
          label.classList.add('visible');
        }
      }
    );
  });
}
