
import * as THREE from 'three';

export function createHands(scene) {
  const hands = new THREE.Group();
  scene.add(hands);

  function makeHand(side) {
    const hand = new THREE.Group();

    const glove = new THREE.MeshStandardMaterial({
      color: 0xe8edf5,
      roughness: 0.48,
      metalness: 0.08
    });

    const dark = new THREE.MeshStandardMaterial({
      color: 0x71859d,
      roughness: 0.65
    });

    const accent = new THREE.MeshStandardMaterial({
      color: 0x9bc8e9,
      roughness: 0.35,
      metalness: 0.2
    });

    function capsule(radius, length, material, position, rotation) {
      const mesh = new THREE.Mesh(
        new THREE.CapsuleGeometry(radius, length, 5, 10),
        material
      );
      mesh.position.set(...position);
      if (rotation) mesh.rotation.set(...rotation);
      mesh.castShadow = true;
      hand.add(mesh);
      return mesh;
    }

    // Palm
    const palm = new THREE.Mesh(
      new THREE.BoxGeometry(0.19, 0.25, 0.075),
      glove
    );
    palm.position.set(0, 0, 0);
    palm.castShadow = true;
    hand.add(palm);

    // Fingers
    const fingerOffsets = [-0.075, -0.025, 0.025, 0.075];
    const fingerLengths = [0.13, 0.16, 0.17, 0.14];

    fingerOffsets.forEach((x, i) => {
      capsule(
        0.022,
        fingerLengths[i],
        glove,
        [x, -0.17, 0],
        [0, 0, 0]
      );

      const joint = new THREE.Mesh(
        new THREE.SphereGeometry(0.024, 10, 8),
        dark
      );
      joint.position.set(x, -0.13, 0);
      hand.add(joint);
    });

    // Thumb
    capsule(0.025, 0.09, glove, [side * 0.13, -0.035, 0], [0, 0, side * -0.7]);

    // Protective wrist cuff
    const cuff = new THREE.Mesh(
      new THREE.CylinderGeometry(0.075, 0.08, 0.12, 16),
      dark
    );
    cuff.position.set(0, 0.19, 0);
    hand.add(cuff);

    // Blue technical markings
    const marking = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.025, 0.009),
      accent
    );
    marking.position.set(0, 0.04, 0.043);
    hand.add(marking);

    return hand;
  }

  const left = makeHand(-1);
  const right = makeHand(1);

  left.position.set(-0.55, -0.65, -1.1);
  right.position.set(0.55, -0.65, -1.1);

  hands.add(left, right);

  return {
    group: hands,
    left,
    right,
    update(delta, hovered, grabbed) {
      const t = performance.now() * 0.001;

      left.position.y = -0.65 + Math.sin(t * 1.5) * 0.008;
      right.position.y = -0.65 + Math.sin(t * 1.5 + 1) * 0.008;

      if (grabbed) {
        right.rotation.x = -0.25;
      } else {
        right.rotation.x = 0;
      }
    }
  };
}
