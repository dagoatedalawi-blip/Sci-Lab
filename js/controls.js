
import * as THREE from 'three';

export function createControls(camera, canvas) {
  const keys = {};
  const euler = new THREE.Euler(0, 0, 0, 'YXZ');

  let moveX = 0;
  let moveY = 0;
  let handX = 0;
  let handY = 0;
  let grabbed = false;

  const movementSpeed = 4;
  const lookSpeed = 0.002;

  let rightDown = false;
  let lastX = 0;
  let lastY = 0;

  window.addEventListener('keydown', event => {
    keys[event.code] = true;

    if (event.code === 'KeyE' && !grabbed) {
      grabbed = true;
      window.__atlasGrab?.(window.__atlasHovered);
    }
  });

  window.addEventListener('keyup', event => {
    keys[event.code] = false;

    if (event.code === 'KeyE') {
      grabbed = false;
      window.__atlasRelease?.();
    }
  });

  canvas.addEventListener('pointerdown', event => {
    if (event.button === 2) {
      rightDown = true;
      lastX = event.clientX;
      lastY = event.clientY;
    }
  });

  window.addEventListener('pointerup', () => {
    rightDown = false;
  });

  window.addEventListener('pointermove', event => {
    if (!rightDown) return;

    const dx = event.clientX - lastX;
    const dy = event.clientY - lastY;

    handX += dx * 0.003;
    handY -= dy * 0.003;

    handX = THREE.MathUtils.clamp(handX, -0.7, 0.7);
    handY = THREE.MathUtils.clamp(handY, -0.5, 0.5);

    lastX = event.clientX;
    lastY = event.clientY;
  });

  function bindJoystick(id, callback) {
    const element = document.getElementById(id);
    if (!element) return;

    let active = false;
    let originX = 0;
    let originY = 0;

    element.addEventListener('pointerdown', event => {
      active = true;
      originX = event.clientX;
      originY = event.clientY;
      element.setPointerCapture(event.pointerId);
    });

    element.addEventListener('pointermove', event => {
      if (!active) return;

      const dx = THREE.MathUtils.clamp(
        (event.clientX - originX) / 45,
        -1,
        1
      );
      const dy = THREE.MathUtils.clamp(
        (event.clientY - originY) / 45,
        -1,
        1
      );

      callback(dx, dy);
    });

    function stop() {
      active = false;
      callback(0, 0);
    }

    element.addEventListener('pointerup', stop);
    element.addEventListener('pointercancel', stop);
  }

  bindJoystick('move-stick', (x, y) => {
    moveX = x;
    moveY = y;
  });

  bindJoystick('hand-stick', (x, y) => {
    handX = x * 0.7;
    handY = y * 0.5;
  });

  const grabButton = document.getElementById('grab-button');

  if (grabButton) {
    grabButton.addEventListener('pointerdown', event => {
      event.preventDefault();
      grabbed = true;
      window.__atlasGrab?.(window.__atlasHovered);
    });

    grabButton.addEventListener('pointerup', () => {
      grabbed = false;
      window.__atlasRelease?.();
    });

    grabButton.addEventListener('pointercancel', () => {
      grabbed = false;
      window.__atlasRelease?.();
    });
  }

  const useButton = document.getElementById('use-button');

  if (useButton) {
    useButton.addEventListener('click', () => {
      window.__atlasUse?.(window.__atlasHovered);
    });
  }

  return {
    update(delta) {
      const forward =
        (keys.KeyW || keys.ArrowUp ? 1 : 0) -
        (keys.KeyS || keys.ArrowDown ? 1 : 0) +
        -moveY;

      const sideways =
        (keys.KeyD || keys.ArrowRight ? 1 : 0) -
        (keys.KeyA || keys.ArrowLeft ? 1 : 0) +
        moveX;

      const direction = new THREE.Vector3();
      camera.getWorldDirection(direction);
      direction.y = 0;
      direction.normalize();

      const right = new THREE.Vector3()
        .crossVectors(direction, camera.up)
        .normalize();

      camera.position.addScaledVector(
        direction,
        forward * movementSpeed * delta
      );

      camera.position.addScaledVector(
        right,
        sideways * movementSpeed * delta
      );

      euler.setFromQuaternion(camera.quaternion);
      camera.rotation.order = 'YXZ';

      if (keys.ArrowLeft) euler.y += lookSpeed * 10;
      if (keys.ArrowRight) euler.y -= lookSpeed * 10;
      if (keys.ArrowUp) euler.x += lookSpeed * 10;
      if (keys.ArrowDown) euler.x -= lookSpeed * 10;

      camera.quaternion.setFromEuler(euler);
    },

    getGrabPosition() {
      const direction = new THREE.Vector3();
      camera.getWorldDirection(direction);

      const right = new THREE.Vector3()
        .crossVectors(direction, camera.up)
        .normalize();

      return camera.position
        .clone()
        .add(direction.multiplyScalar(1.5))
        .add(right.multiplyScalar(handX))
        .add(new THREE.Vector3(0, handY, 0));
    }
  };
}
