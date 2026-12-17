// src/atelier3d/AtelierEngine.js
// Core Three.js WebGL engine for Carats by Grace 3D Walkable Diamond Atelier

import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

import {
  BOUTIQUE_BOUNDS,
  BOUTIQUE_ZONES,
  WALL_COLLIDERS,
} from './sceneLayout';
import { createBoutiqueMaterials, createMoodSkyTexture } from './materials';
import { buildDiamondBoutique } from './buildBoutique';

const MOOD_PRESETS = {
  day: {
    label: 'Daylight',
    sunColor: 0xfff8ec,
    sunIntensity: 2.35,
    sunPos: [14, 22, 16],
    hemiSky: 0xdfeeff,
    hemiGround: 0x7d6b58,
    hemiIntensity: 1.05,
    interiorMult: 0.72,
    exposure: 1.08,
    fogColor: 0xdce6f0,
    fogDensity: 0.006,
    bloomStrength: 0.24,
  },
  sunset: {
    label: 'Golden Hour',
    sunColor: 0xffa65a,
    sunIntensity: 2.85,
    sunPos: [-16, 6.2, -24],
    hemiSky: 0xffba85,
    hemiGround: 0x45241c,
    hemiIntensity: 0.88,
    interiorMult: 1.15,
    exposure: 1.12,
    fogColor: 0x613933,
    fogDensity: 0.0085,
    bloomStrength: 0.36,
  },
  night: {
    label: 'Gala Night',
    sunColor: 0xaac4ff,
    sunIntensity: 0.95,
    sunPos: [10, 18, -22],
    hemiSky: 0x263259,
    hemiGround: 0x241612,
    hemiIntensity: 0.65,
    interiorMult: 1.65,
    exposure: 1.18,
    fogColor: 0x0b0c14,
    fogDensity: 0.011,
    bloomStrength: 0.44,
  },
};

export class AtelierEngine {
  constructor(container, showcases, callbacks = {}) {
    this.container = container;
    this.showcases = showcases;
    this.callbacks = callbacks;

    this.mood = 'sunset';
    this.floorPlanMode = false;
    this.hasEntered = false;
    this.selectedSlotId = null;
    this.hoveredSlotId = null;
    this.disposed = false;

    // Camera state (yaw & pitch)
    this.cameraPos = new THREE.Vector3(0, BOUTIQUE_BOUNDS.eyeHeight, 14.8);
    this.yaw = 0; // facing -Z (into entrance)
    this.pitch = -0.02;

    // Smooth transition targets
    this.glideActive = false;
    this.glideTargetPos = new THREE.Vector3();
    this.glideTargetYaw = 0;
    this.glideTargetPitch = 0;

    // Floor plan orbit
    this.planAngle = 0;
    this.planDistance = 24;

    // Input state
    this.keys = new Set();
    this.isDragging = false;
    this.dragMoved = false;
    this.lastPointer = { x: 0, y: 0 };
    this.pointerNDC = new THREE.Vector2(-99, -99);
    this.pointerClient = { x: 0, y: 0 };

    // Timing
    this.clock = new THREE.Clock();
    this.envTextures = {};
    this.envRenderTargets = {};

    this._init();
  }

  _init() {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;

    // Renderer
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true, // allows Snapshot button
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(width, height);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.container.appendChild(this.renderer.domElement);

    // Scene & Camera
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(58, width / height, 0.1, 140);
    this.camera.rotation.order = 'YXZ';
    this._applyCameraPose();

    // PMREM for crisp diamond & brass reflections
    this.pmrem = new THREE.PMREMGenerator(this.renderer);
    this.pmrem.compileEquirectangularShader();

    // Lighting
    this.hemiLight = new THREE.HemisphereLight(0xffba85, 0x45241c, 0.9);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xffa65a, 2.8);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 1;
    this.sunLight.shadow.camera.far = 65;
    const d = 22;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0006;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    // Materials & Boutique World
    this.mats = createBoutiqueMaterials();
    this.world = buildDiamondBoutique(this.scene, this.mats, this.showcases);

    // Floor walk target indicator ring
    this.walkRing = new THREE.Mesh(
      new THREE.RingGeometry(0.22, 0.3, 32),
      new THREE.MeshBasicMaterial({
        color: 0xe0c88f,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
      })
    );
    this.walkRing.rotation.x = -Math.PI / 2;
    this.walkRing.position.y = 0.015;
    this.scene.add(this.walkRing);
    this.walkRingFade = 0;

    // Post-processing Composer
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloomPass = new UnrealBloomPass(new THREE.Vector2(width, height), 0.34, 0.55, 1.08);
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(new OutputPass());

    // Raycaster
    this.raycaster = new THREE.Raycaster();

    // Initial Mood
    this.setMood(this.mood);

    // Compile shaders before first interactive reveal
    this.renderer.compile(this.scene, this.camera);

    this._bindEvents();
    this._exposeTestHooks();
    this._animate();

    // Notify React that the 3D scene is ready
    if (this.callbacks.onReady) {
      requestAnimationFrame(() => this.callbacks.onReady());
    }
  }

  _getEnvForMood(mood) {
    if (!this.envTextures[mood]) {
      const equirect = createMoodSkyTexture(mood);
      const rt = this.pmrem.fromEquirectangular(equirect);
      this.envTextures[mood] = equirect;
      this.envRenderTargets[mood] = rt;
    }
    return {
      sky: this.envTextures[mood],
      envMap: this.envRenderTargets[mood].texture,
    };
  }

  setMood(mood) {
    const preset = MOOD_PRESETS[mood] || MOOD_PRESETS.sunset;
    this.mood = mood;

    const { sky, envMap } = this._getEnvForMood(mood);
    this.scene.background = sky;
    this.scene.environment = envMap;
    this.scene.fog = new THREE.FogExp2(preset.fogColor, preset.fogDensity);

    this.sunLight.color.setHex(preset.sunColor);
    this.sunLight.intensity = preset.sunIntensity;
    this.sunLight.position.set(...preset.sunPos);

    this.hemiLight.color.setHex(preset.hemiSky);
    this.hemiLight.groundColor.setHex(preset.hemiGround);
    this.hemiLight.intensity = preset.hemiIntensity;

    for (const item of this.world.moodLights) {
      item.light.intensity = item.base * preset.interiorMult;
    }

    this.renderer.toneMappingExposure = preset.exposure;
    this.bloomPass.strength = preset.bloomStrength;

    // Preload other moods lazily after first frame
    setTimeout(() => {
      if (this.disposed) return;
      ['day', 'sunset', 'night'].forEach((m) => {
        if (!this.envTextures[m]) this._getEnvForMood(m);
      });
    }, 600);
  }

  enterAtelier() {
    if (this.hasEntered) return;
    this.hasEntered = true;
    this.glideTo([0, BOUTIQUE_BOUNDS.eyeHeight, 6.4], [0, 1.35, 0.2]);
    if (this.callbacks.onEnterAtelier) {
      this.callbacks.onEnterAtelier();
    }
  }

  glideTo(positionArr, lookTargetArr) {
    if (this.floorPlanMode) {
      this.setFloorPlanMode(false);
    }
    this.glideTargetPos.set(positionArr[0], positionArr[1], positionArr[2]);
    const dir = new THREE.Vector3(
      lookTargetArr[0] - positionArr[0],
      lookTargetArr[1] - positionArr[1],
      lookTargetArr[2] - positionArr[2]
    ).normalize();
    this.glideTargetYaw = Math.atan2(-dir.x, -dir.z);
    this.glideTargetPitch = Math.asin(THREE.MathUtils.clamp(dir.y, -0.95, 0.95));
    this.glideActive = true;
  }

  focusShowcase(showcase) {
    if (!showcase) return;
    this.selectedSlotId = showcase.slotId;
    this.hasEntered = true;
    if (this.floorPlanMode) {
      this.setFloorPlanMode(false);
    }

    // Position camera 1.85m in front of the vitrine facing it
    const [vx, , vz] = showcase.position;
    const angle = showcase.facingAngle || 0;
    const camDist = 1.95;
    const targetPos = [
      vx + Math.sin(angle) * camDist,
      BOUTIQUE_BOUNDS.eyeHeight,
      vz + Math.cos(angle) * camDist,
    ];
    this.glideTo(targetPos, [vx, 1.24, vz]);
    this._refreshVitrineHalos();
  }

  clearSelection() {
    this.selectedSlotId = null;
    this._refreshVitrineHalos();
  }

  goToZone(zone) {
    if (!zone) return;
    this.hasEntered = true;
    this.glideTo(zone.viewPos, zone.viewTarget);
  }

  goToCameraView(view) {
    if (!view) return;
    this.hasEntered = view.id !== 'entrance';
    this.glideTo(view.position, view.target);
  }

  setFloorPlanMode(enabled) {
    this.floorPlanMode = enabled;
    this.world.ceilingGroup.visible = !enabled;
    this.glideActive = false;

    if (enabled) {
      this.planAngle = 0;
      this.planDistance = 24;
    } else {
      // Restore eye height inside boutique
      this.cameraPos.y = BOUTIQUE_BOUNDS.eyeHeight;
      if (this.cameraPos.z > 10 && this.hasEntered) {
        this.cameraPos.z = 6.2;
      }
      this.pitch = -0.04;
      this._applyCameraPose();
    }
  }

  captureSnapshot() {
    this.composer.render();
    return this.renderer.domElement.toDataURL('image/png');
  }

  _refreshVitrineHalos() {
    this.world.vitrineRecords.forEach((rec, slotId) => {
      if (slotId === this.selectedSlotId) {
        rec.haloMat.opacity = 0.88;
      } else if (slotId === this.hoveredSlotId) {
        rec.haloMat.opacity = 0.58;
      } else {
        rec.haloMat.opacity = 0.2;
      }
    });
  }

  _applyCameraPose() {
    this.camera.position.copy(this.cameraPos);
    this.camera.rotation.y = this.yaw;
    this.camera.rotation.x = this.pitch;
  }

  _clampPosition(pos) {
    pos.x = THREE.MathUtils.clamp(pos.x, BOUTIQUE_BOUNDS.minX, BOUTIQUE_BOUNDS.maxX);
    pos.z = THREE.MathUtils.clamp(pos.z, BOUTIQUE_BOUNDS.minZ, BOUTIQUE_BOUNDS.maxZ);

    // Wall colliders push out
    for (const box of WALL_COLLIDERS) {
      const pad = 0.48;
      if (
        pos.x > box.minX - pad &&
        pos.x < box.maxX + pad &&
        pos.z > box.minZ - pad &&
        pos.z < box.maxZ + pad
      ) {
        const dLeft = Math.abs(pos.x - (box.minX - pad));
        const dRight = Math.abs(box.maxX + pad - pos.x);
        const dTop = Math.abs(pos.z - (box.minZ - pad));
        const dBottom = Math.abs(box.maxZ + pad - pos.z);
        const minD = Math.min(dLeft, dRight, dTop, dBottom);
        if (minD === dLeft) pos.x = box.minX - pad;
        else if (minD === dRight) pos.x = box.maxX + pad;
        else if (minD === dTop) pos.z = box.minZ - pad;
        else pos.z = box.maxZ + pad;
      }
    }

    // Vitrine radial colliders
    for (const sc of this.showcases) {
      const dx = pos.x - sc.position[0];
      const dz = pos.z - sc.position[2];
      const dist = Math.hypot(dx, dz);
      const minR = 0.78;
      if (dist < minR && dist > 0.001) {
        pos.x = sc.position[0] + (dx / dist) * minR;
        pos.z = sc.position[2] + (dz / dist) * minR;
      }
    }
  }

  _shortestAngleDiff(from, to) {
    let diff = ((to - from + Math.PI) % (Math.PI * 2)) - Math.PI;
    if (diff < -Math.PI) diff += Math.PI * 2;
    return diff;
  }

  _bindEvents() {
    const dom = this.renderer.domElement;

    this._onResize = () => {
      if (this.disposed) return;
      const w = this.container.clientWidth || window.innerWidth;
      const h = this.container.clientHeight || window.innerHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
      this.composer.setSize(w, h);
    };

    this._onKeyDown = (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      this.keys.add(e.code);
      if (
        ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(
          e.code
        )
      ) {
        this.glideActive = false;
        if (!this.hasEntered) this.hasEntered = true;
      }
    };

    this._onKeyUp = (e) => {
      this.keys.delete(e.code);
    };

    this._onPointerDown = (e) => {
      this.isDragging = true;
      this.dragMoved = false;
      this.lastPointer = { x: e.clientX, y: e.clientY };
    };

    this._onPointerMove = (e) => {
      const rect = dom.getBoundingClientRect();
      this.pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.pointerClient = { x: e.clientX, y: e.clientY };

      if (this.isDragging) {
        const dx = e.clientX - this.lastPointer.x;
        const dy = e.clientY - this.lastPointer.y;
        if (Math.hypot(dx, dy) > 4) {
          this.dragMoved = true;
        }
        this.lastPointer = { x: e.clientX, y: e.clientY };
        this.glideActive = false;

        if (this.floorPlanMode) {
          this.planAngle -= dx * 0.0045;
        } else {
          this.yaw += dx * 0.0032;
          this.pitch = THREE.MathUtils.clamp(this.pitch + dy * 0.0026, -0.65, 0.65);
          this._applyCameraPose();
        }
      } else {
        this._updateHover();
      }
    };

    this._onPointerUp = (e) => {
      const wasClick = !this.dragMoved;
      this.isDragging = false;
      if (!wasClick) return;

      const rect = dom.getBoundingClientRect();
      this.pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.pointerNDC, this.camera);

      // 1. Check vitrine hit first
      const hits = this.raycaster.intersectObjects(this.world.interactiveObjects, false);
      if (hits.length > 0) {
        const showcase = hits[0].object.userData.showcase;
        if (showcase) {
          this.focusShowcase(showcase);
          if (this.callbacks.onSelectShowcase) {
            this.callbacks.onSelectShowcase(showcase);
          }
          return;
        }
      }

      // 2. Otherwise check walkable floor click
      if (!this.floorPlanMode) {
        const floorMeshes = [];
        this.world.root.traverse((obj) => {
          if (obj.name === 'walkable-floor') floorMeshes.push(obj);
        });
        const floorHits = this.raycaster.intersectObjects(floorMeshes, false);
        if (floorHits.length > 0) {
          const pt = floorHits[0].point;
          const dest = new THREE.Vector3(pt.x, BOUTIQUE_BOUNDS.eyeHeight, pt.z);
          this._clampPosition(dest);

          this.walkRing.position.set(dest.x, 0.015, dest.z);
          this.walkRingFade = 1.0;

          this.glideTargetPos.copy(dest);
          this.glideTargetYaw = this.yaw;
          this.glideTargetPitch = this.pitch;
          this.glideActive = true;
          if (!this.hasEntered) {
            this.hasEntered = true;
            if (this.callbacks.onEnterAtelier) this.callbacks.onEnterAtelier();
          }
        }
      }
    };

    this._onWheel = (e) => {
      if (!this.hasEntered && e.deltaY > 0 && !this.floorPlanMode) {
        this.enterAtelier();
      } else if (this.floorPlanMode) {
        this.planDistance = THREE.MathUtils.clamp(this.planDistance + e.deltaY * 0.015, 14, 34);
      }
    };

    window.addEventListener('resize', this._onResize);
    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    dom.addEventListener('pointerdown', this._onPointerDown);
    window.addEventListener('pointermove', this._onPointerMove);
    window.addEventListener('pointerup', this._onPointerUp);
    dom.addEventListener('wheel', this._onWheel, { passive: true });
  }

  _updateHover() {
    this.raycaster.setFromCamera(this.pointerNDC, this.camera);
    const hits = this.raycaster.intersectObjects(this.world.interactiveObjects, false);
    const nextHover = hits.length > 0 ? hits[0].object.userData.showcase : null;
    const nextId = nextHover ? nextHover.slotId : null;

    if (nextId !== this.hoveredSlotId) {
      this.hoveredSlotId = nextId;
      this._refreshVitrineHalos();
      this.renderer.domElement.style.cursor = nextHover ? 'pointer' : 'grab';
    }

    if (this.callbacks.onHoverShowcase) {
      this.callbacks.onHoverShowcase(nextHover, this.pointerClient.x, this.pointerClient.y);
    }
  }

  _updateZoneLabels() {
    if (!this.floorPlanMode || !this.callbacks.onZoneScreenPositions) return;
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    const projected = BOUTIQUE_ZONES.map((zone) => {
      const vec = new THREE.Vector3(...zone.labelPos);
      vec.project(this.camera);
      return {
        id: zone.id,
        name: zone.name,
        accentColor: zone.accentColor,
        x: (vec.x * 0.5 + 0.5) * w,
        y: (-vec.y * 0.5 + 0.5) * h,
        visible: vec.z < 1,
      };
    });
    this.callbacks.onZoneScreenPositions(projected);
  }

  _animate() {
    if (this.disposed) return;
    requestAnimationFrame(() => this._animate());

    const dt = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.elapsedTime;

    // 1. Animate 3D Diamonds & Reflecting Pool
    for (const item of this.world.animatedJewellery) {
      item.mesh.rotation.y += dt * item.speed;
      item.mesh.position.y = item.baseY + Math.sin(elapsed * 1.6 + item.speed * 10) * 0.012;
      for (const sp of item.sparkles) {
        const pulse = 0.65 + 0.45 * Math.sin(elapsed * 3.8 + item.speed * 20);
        sp.material.opacity = pulse;
      }
    }

    // Subtle water shimmer
    this.world.poolWater.position.y = 0.052 + Math.sin(elapsed * 1.4) * 0.006;

    // Walk floor target ring fade
    if (this.walkRingFade > 0) {
      this.walkRingFade = Math.max(0, this.walkRingFade - dt * 1.3);
      this.walkRing.material.opacity = this.walkRingFade * 0.75;
      const s = 1 + (1 - this.walkRingFade) * 0.45;
      this.walkRing.scale.set(s, s, 1);
    }

    // 2. Camera movement
    if (this.floorPlanMode) {
      const camX = Math.sin(this.planAngle) * this.planDistance * 0.65;
      const camZ = Math.cos(this.planAngle) * this.planDistance * 0.72 + 2.0;
      const camY = this.planDistance * 0.86;
      this.camera.position.lerp(new THREE.Vector3(camX, camY, camZ), 1 - Math.exp(-dt * 5.5));
      this.camera.lookAt(0, 0.2, -0.5);
      this._updateZoneLabels();
    } else {
      // Smooth glide
      if (this.glideActive) {
        const t = 1 - Math.exp(-dt * 4.5);
        this.cameraPos.lerp(this.glideTargetPos, t);
        this.yaw += this._shortestAngleDiff(this.yaw, this.glideTargetYaw) * t;
        this.pitch += (this.glideTargetPitch - this.pitch) * t;

        if (
          this.cameraPos.distanceTo(this.glideTargetPos) < 0.04 &&
          Math.abs(this._shortestAngleDiff(this.yaw, this.glideTargetYaw)) < 0.015
        ) {
          this.glideActive = false;
        }
      }

      // WASD / Arrows walking
      const moveSpeed = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') ? 6.2 : 3.4;
      const forward = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
      const right = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
      const move = new THREE.Vector3();

      if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) move.add(forward);
      if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) move.sub(forward);
      if (this.keys.has('KeyD')) move.add(right);
      if (this.keys.has('KeyA')) move.sub(right);
      if (this.keys.has('ArrowLeft')) this.yaw += dt * 1.45;
      if (this.keys.has('ArrowRight')) this.yaw -= dt * 1.45;

      if (move.lengthSq() > 0) {
        move.normalize().multiplyScalar(moveSpeed * dt);
        this.cameraPos.add(move);
        this._clampPosition(this.cameraPos);
      }

      this._applyCameraPose();
    }

    // Shadow frustum snaps near camera target
    const snapX = Math.round(this.camera.position.x * 2) / 2;
    const snapZ = Math.round(this.camera.position.z * 2) / 2;
    this.sunLight.target.position.set(snapX, 0, snapZ);

    this.composer.render();
  }

  _exposeTestHooks() {
    window.__ATELIER_APP__ = {
      setPreset: (mood) => this.setMood(mood),
      skip: () => this.enterAtelier(),
      view: (pos, target) => this.glideTo(pos, target),
      seat: (n) => {
        const sc = this.showcases[n] || this.showcases[0];
        this.focusShowcase(sc);
        if (this.callbacks.onSelectShowcase) this.callbacks.onSelectShowcase(sc);
      },
      plan: (on = true) => {
        this.setFloorPlanMode(on);
        if (this.callbacks.onToggleFloorPlan) this.callbacks.onToggleFloorPlan(on);
      },
    };
  }

  dispose() {
    this.disposed = true;
    window.removeEventListener('resize', this._onResize);
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    this.renderer.domElement.removeEventListener('pointerdown', this._onPointerDown);
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('pointerup', this._onPointerUp);
    this.renderer.domElement.removeEventListener('wheel', this._onWheel);
    Object.values(this.envRenderTargets).forEach((rt) => rt.dispose());
    Object.values(this.envTextures).forEach((tx) => tx.dispose());
    this.pmrem.dispose();
    this.composer.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode) {
      this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
    }
    delete window.__ATELIER_APP__;
  }
}
