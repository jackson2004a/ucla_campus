import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

/**
 * Interactive Explorer combining smooth OrbitControls + WASD/Arrow ground-aware walking
 * with automatic stair-climbing onto the Powell Library landing and collision boundaries.
 */
export class CampusExplorer {
  constructor(camera, domElement) {
    this.camera = camera;
    this.controls = new OrbitControls(camera, domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.07;
    this.controls.maxPolarAngle = Math.PI * 0.495;
    this.controls.minDistance = 0.8;
    this.controls.maxDistance = 80;

    this.keys = new Set();
    this.walkMode = false;
    this.eyeHeight = 1.68;
    this.moveSpeed = 5.2; // m/s
    this._fwd = new THREE.Vector3();
    this._right = new THREE.Vector3();
    this._delta = new THREE.Vector3();
    this._transition = null;

    window.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT') return;
      this.keys.add(e.code);
    });
    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });
  }

  /**
   * Computes ground elevation (meters) at (x, z) including the 8 brick entry steps & landing.
   */
  getGroundHeight(x, z) {
    if (Math.abs(x) <= 8.4 && z <= 4.35 && z >= -2.4) {
      if (z <= 1.65) return 0.96; // Top landing & inside portal vestibule
      const t = 1.0 - (z - 1.65) / (4.35 - 1.65);
      return Math.max(0, Math.min(0.96, t * 0.96));
    }
    return 0.0;
  }

  /**
   * Clamps walkable coordinates so the user stays in the courtyard, steps, or open portal vestibule.
   */
  clampPosition(pos) {
    pos.x = Math.max(-24, Math.min(24, pos.x));
    pos.z = Math.max(-2.15, Math.min(34, pos.z));
    // Prevent clipping through lower walls outside the central portal opening
    if (pos.z < 1.75 && Math.abs(pos.x) > 1.75) {
      if (pos.z < 0.35 && Math.abs(pos.x) <= 9.3) {
        pos.z = 0.35;
      }
    }
    if (pos.z < 0.35 && Math.abs(pos.x) > 1.65) {
      pos.x = Math.sign(pos.x) * 1.65;
    }
    return pos;
  }

  setWalkMode(enabled) {
    this.walkMode = enabled;
    if (enabled) {
      const gY = this.getGroundHeight(this.camera.position.x, this.camera.position.z);
      const targetY = gY + this.eyeHeight;
      const forward = new THREE.Vector3();
      this.camera.getWorldDirection(forward);
      forward.y = 0;
      if (forward.lengthSq() < 0.001) forward.set(0, 0, -1);
      forward.normalize();
      this.camera.position.y = targetY;
      this.controls.target.copy(this.camera.position).addScaledVector(forward, 3.0);
    }
  }

  jumpTo(preset, instant = false) {
    if (instant) {
      this._transition = null;
      this.camera.fov = preset.fov ?? 45;
      this.camera.updateProjectionMatrix();
      this.camera.position.set(...preset.pos);
      this.controls.target.set(...preset.target);
      this.controls.update();
      return;
    }
    this._transition = {
      t: 0,
      dur: 0.75,
      fromPos: this.camera.position.clone(),
      toPos: new THREE.Vector3(...preset.pos),
      fromTgt: this.controls.target.clone(),
      toTgt: new THREE.Vector3(...preset.target),
      fromFov: this.camera.fov,
      toFov: preset.fov ?? 45,
    };
  }

  update(dt) {
    if (this._transition) {
      const tr = this._transition;
      tr.t = Math.min(1, tr.t + dt / tr.dur);
      const e = tr.t < 0.5 ? 2 * tr.t * tr.t : 1 - Math.pow(-2 * tr.t + 2, 2) / 2;
      this.camera.position.lerpVectors(tr.fromPos, tr.toPos, e);
      this.controls.target.lerpVectors(tr.fromTgt, tr.toTgt, e);
      this.camera.fov = tr.fromFov + (tr.toFov - tr.fromFov) * e;
      this.camera.updateProjectionMatrix();
      if (tr.t >= 1) this._transition = null;
    }

    // WASD / Arrow movement (works in both Orbit and Walk modes!)
    let moveZ = 0;
    let moveX = 0;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) moveZ += 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) moveZ -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) moveX += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) moveX -= 1;

    if (moveX !== 0 || moveZ !== 0) {
      this._transition = null;
      this.camera.getWorldDirection(this._fwd);
      this._fwd.y = 0;
      this._fwd.normalize();
      this._right.crossVectors(this._fwd, THREE.Object3D.DEFAULT_UP).normalize();

      const sprint = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') ? 1.85 : 1.0;
      this._delta
        .set(0, 0, 0)
        .addScaledVector(this._fwd, moveZ)
        .addScaledVector(this._right, moveX)
        .normalize()
        .multiplyScalar(this.moveSpeed * sprint * dt);

      this.camera.position.add(this._delta);
      this.controls.target.add(this._delta);
      this.clampPosition(this.camera.position);

      if (this.walkMode) {
        const desiredY = this.getGroundHeight(this.camera.position.x, this.camera.position.z) + this.eyeHeight;
        const dy = (desiredY - this.camera.position.y) * Math.min(1, dt * 10);
        this.camera.position.y += dy;
        this.controls.target.y += dy;
      } else {
        const minY = this.getGroundHeight(this.camera.position.x, this.camera.position.z) + 0.65;
        if (this.camera.position.y < minY) this.camera.position.y = minY;
      }
    }

    this.controls.update();
  }
}
