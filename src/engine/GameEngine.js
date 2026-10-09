import * as THREE from 'three';
import { useGameStore } from '../state/useGameStore';
import { createPlayerCarModel, createEnemyCarModel } from './VehicleFactory';
import { TRACK_PROFILES, createSceneryObject, createCollectibleItem } from './EnvironmentFactory';
import { audioSynth } from './AudioSynthesizer';

export class GameEngine {
  constructor(canvasContainer) {
    this.container = canvasContainer;
    this.scene = null;
    this.camera = null;
    this.renderer = null;

    // World Entities
    this.playerCar = null;
    this.roadSegments = [];
    this.leftGrassSegments = [];
    this.rightGrassSegments = [];
    this.enemyCars = [];
    this.sceneryObjects = [];
    this.collectibles = [];
    this.activeParticles = [];

    // Runtime state
    this.lastTime = 0;
    this.lastEnemySpawn = 0;
    this.lastCollectibleSpawn = 0;
    this.keys = {};
    this.isNitroActive = false;
    this.nitroTimer = 0;
    this.isDrifting = false;
    this.driftAngle = 0;
    this.steeringAngle = 0;

    // Suspension animation state
    this.chassisPitch = 0;
    this.chassisRoll = 0;

    // Constants
    this.NUMBER_OF_LANES = 3;
    this.LANE_WIDTH = 10;
    this.ROAD_WIDTH = this.LANE_WIDTH * this.NUMBER_OF_LANES;

    this.initThree();
    this.setupEventListeners();
  }

  initThree() {
    const store = useGameStore.getState();

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    this.camera.position.set(0, 8, 16);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.container.appendChild(this.renderer.domElement);

    this.setupLighting();
    this.buildWorldEnvironment(store.trackTheme);
    this.createPlayerCar(store.selectedCar, store.paintColor);
  }

  setupLighting() {
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.45);
    this.scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xffffff, 0.95);
    sunLight.position.set(40, 60, -20);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    this.scene.add(sunLight);
  }

  buildWorldEnvironment(theme) {
    const profile = TRACK_PROFILES[theme] || TRACK_PROFILES.cyber;
    this.renderer.setClearColor(profile.clearColor);
    this.scene.fog = new THREE.FogExp2(profile.fogColor, 0.0065);

    this.roadSegments.forEach(r => this.scene.remove(r));
    this.leftGrassSegments.forEach(g => this.scene.remove(g));
    this.rightGrassSegments.forEach(g => this.scene.remove(g));
    this.roadSegments = [];
    this.leftGrassSegments = [];
    this.rightGrassSegments = [];

    const roadGeo = new THREE.PlaneGeometry(this.ROAD_WIDTH, 1000);
    const roadMat = new THREE.MeshStandardMaterial({ color: profile.roadColor, roughness: 0.8, metalness: 0.2 });

    const sideGeo = new THREE.PlaneGeometry(140, 1000);
    const sideMat = new THREE.MeshStandardMaterial({ color: profile.sideColor, roughness: 0.9 });

    // High-visibility Road Line Materials customized per track profile
    const lineColor = profile.lineColor || 0xffffff;
    const whiteLineMat = new THREE.MeshBasicMaterial({
      color: lineColor,
      polygonOffset: true,
      polygonOffsetFactor: -4,
      polygonOffsetUnits: -4,
    });

    const dashedLineGeo = new THREE.PlaneGeometry(0.4, 14);
    const solidEdgeLineGeo = new THREE.PlaneGeometry(0.45, 1000);

    for (let i = -1; i <= 1; i++) {
      const roadGroup = new THREE.Group();
      roadGroup.position.z = i * 1000;

      const roadMesh = new THREE.Mesh(roadGeo, roadMat);
      roadMesh.rotation.x = -Math.PI / 2;
      roadMesh.receiveShadow = true;
      roadGroup.add(roadMesh);

      // 1. Solid White Outer Road Edge Lines (Left & Right borders)
      const edgeL = new THREE.Mesh(solidEdgeLineGeo, whiteLineMat);
      edgeL.rotation.x = -Math.PI / 2;
      edgeL.position.set(-this.ROAD_WIDTH / 2 + 0.3, 0.08, 0);
      roadGroup.add(edgeL);

      const edgeR = new THREE.Mesh(solidEdgeLineGeo, whiteLineMat);
      edgeR.rotation.x = -Math.PI / 2;
      edgeR.position.set(this.ROAD_WIDTH / 2 - 0.3, 0.08, 0);
      roadGroup.add(edgeR);

      // 2. Dashed White Center Lane Lines across 1000m segment
      for (let lane = 1; lane < this.NUMBER_OF_LANES; lane++) {
        const xPos = -this.ROAD_WIDTH / 2 + this.LANE_WIDTH * lane;
        for (let dashZ = -500; dashZ < 500; dashZ += 28) {
          const dash = new THREE.Mesh(dashedLineGeo, whiteLineMat);
          dash.rotation.x = -Math.PI / 2;
          dash.position.set(xPos, 0.08, dashZ);
          roadGroup.add(dash);
        }
      }

      this.scene.add(roadGroup);
      this.roadSegments.push(roadGroup);

      const left = new THREE.Mesh(sideGeo, sideMat);
      left.rotation.x = -Math.PI / 2;
      left.position.set(-this.ROAD_WIDTH / 2 - 70, 0, i * 1000);
      left.receiveShadow = true;
      this.scene.add(left);
      this.leftGrassSegments.push(left);

      const right = new THREE.Mesh(sideGeo, sideMat);
      right.rotation.x = -Math.PI / 2;
      right.position.set(this.ROAD_WIDTH / 2 + 70, 0, i * 1000);
      right.receiveShadow = true;
      this.scene.add(right);
      this.rightGrassSegments.push(right);
    }

    this.createSceneryProps(theme);
  }

  createSceneryProps(theme) {
    this.sceneryObjects.forEach((obj) => this.scene.remove(obj));
    this.sceneryObjects = [];

    // Dense distribution covering full horizon depth (z = -800 to +200)
    for (let z = -800; z < 200; z += 14 + Math.random() * 10) {
      const leftProp = createSceneryObject(theme);
      leftProp.position.set(-this.ROAD_WIDTH / 2 - 12 - Math.random() * 20, 0, z);
      this.scene.add(leftProp);
      this.sceneryObjects.push(leftProp);

      const rightProp = createSceneryObject(theme);
      rightProp.position.set(this.ROAD_WIDTH / 2 + 12 + Math.random() * 20, 0, z);
      this.scene.add(rightProp);
      this.sceneryObjects.push(rightProp);
    }
  }

  createPlayerCar(type, colorHex) {
    if (this.playerCar) this.scene.remove(this.playerCar);
    this.playerCar = createPlayerCarModel(type, colorHex);
    this.playerCar.position.set(0, 0, 10);
    this.scene.add(this.playerCar);
  }

  resetEngine() {
    if (this.playerCar) {
      this.playerCar.position.set(0, 0, 10);
      this.playerCar.rotation.set(0, 0, 0);
      if (this.playerCar.chassis) {
        this.playerCar.chassis.rotation.set(0, 0, 0);
        this.playerCar.chassis.position.set(0, 0, 0);
      }
    }

    this.enemyCars.forEach((enemy) => this.scene.remove(enemy));
    this.enemyCars = [];

    this.collectibles.forEach((item) => this.scene.remove(item));
    this.collectibles = [];

    this.activeParticles.forEach((p) => this.scene.remove(p.group));
    this.activeParticles = [];

    this.isNitroActive = false;
    this.nitroTimer = 0;
    this.isDrifting = false;
    this.driftAngle = 0;
    this.steeringAngle = 0;
    this.chassisPitch = 0;
    this.chassisRoll = 0;

    const now = Date.now();
    this.lastTime = now;
    this.lastEnemySpawn = now;
    this.lastCollectibleSpawn = now;
  }

  setupEventListeners() {
    window.addEventListener('keydown', (e) => {
      this.keys[e.code] = true;
      if (e.code === 'KeyP' || e.code === 'Escape') {
        const status = useGameStore.getState().gameStatus;
        if (status === 'playing') useGameStore.getState().setGameStatus('paused');
        else if (status === 'paused') useGameStore.getState().setGameStatus('playing');
      }

      if ((e.code === 'ShiftLeft' || e.code === 'ShiftRight') && useGameStore.getState().gameStatus === 'playing') {
        this.triggerNitroBoost();
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
    });

    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });
  }

  triggerNitroBoost() {
    const store = useGameStore.getState();
    if (store.nitroFuel >= 30 && !this.isNitroActive) {
      this.isNitroActive = true;
      this.nitroTimer = 3.5;
      if (!store.isMuted) audioSynth.playNitro();
      this.createSparks(this.playerCar.position, 0xff3300, 25);
    }
  }

  startLoop() {
    this.lastTime = Date.now();
    const animate = () => {
      const store = useGameStore.getState();
      if (store.gameStatus === 'playing') {
        const currentTime = Date.now();
        const deltaTime = Math.min((currentTime - this.lastTime) / 1000, 0.1);
        this.lastTime = currentTime;

        this.updateGameLogic(deltaTime);
        this.renderer.render(this.scene, this.camera);
      }
      this.animationFrameId = requestAnimationFrame(animate);
    };
    animate();
  }

  updateGameLogic(deltaTime) {
    const store = useGameStore.getState();
    const isAccelerating = this.keys['KeyW'] || this.keys['ArrowUp'];
    const isBraking = this.keys['Space'] || this.keys['KeyS'] || this.keys['ArrowDown'];
    const isSteeringLeft = this.keys['KeyA'] || this.keys['ArrowLeft'];
    const isSteeringRight = this.keys['KeyD'] || this.keys['ArrowRight'];

    let speed = store.speed;
    const accelRate = 48;
    const maxSpeed = this.isNitroActive ? 85 : 58;

    if (isAccelerating) {
      speed = Math.min(speed + accelRate * deltaTime, maxSpeed);
    } else if (isBraking) {
      speed = Math.max(speed - accelRate * 1.6 * deltaTime, 0);
    } else {
      speed = Math.max(speed - accelRate * 0.4 * deltaTime, 0);
    }

    const CAR_MARGIN = 3.2;
    if (isSteeringLeft) {
      this.steeringAngle = Math.max(-0.45, this.steeringAngle - deltaTime * 3);
      this.playerCar.position.x = Math.max(this.playerCar.position.x - 24 * deltaTime, -this.ROAD_WIDTH / 2 + CAR_MARGIN);
    } else if (isSteeringRight) {
      this.steeringAngle = Math.min(0.45, this.steeringAngle + deltaTime * 3);
      this.playerCar.position.x = Math.min(this.playerCar.position.x + 24 * deltaTime, this.ROAD_WIDTH / 2 - CAR_MARGIN);
    } else {
      this.steeringAngle *= 0.8;
    }

    if (isBraking && (isSteeringLeft || isSteeringRight) && speed > 25) {
      this.isDrifting = true;
      this.driftAngle = isSteeringLeft ? 0.38 : -0.38;
      useGameStore.setState((s) => ({ driftScore: s.driftScore + Math.floor(speed * deltaTime * 25) }));
      if (!store.isMuted) audioSynth.playDrift();

      this.createSparks(
        new THREE.Vector3(this.playerCar.position.x, 0.2, this.playerCar.position.z + 2.5),
        0xe2e8f0,
        2
      );
    } else {
      this.isDrifting = false;
      this.driftAngle = 0;
    }

    const targetPitch = isAccelerating ? -0.06 : (isBraking ? 0.08 : 0);
    const targetRoll = this.isDrifting ? -this.driftAngle * 0.6 : -this.steeringAngle * 0.4;

    this.chassisPitch += (targetPitch - this.chassisPitch) * 0.1;
    this.chassisRoll += (targetRoll - this.chassisRoll) * 0.1;

    if (this.playerCar.chassis) {
      this.playerCar.chassis.rotation.x = this.chassisPitch;
      this.playerCar.chassis.rotation.z = this.chassisRoll;
      this.playerCar.chassis.rotation.y = this.driftAngle !== 0 ? this.driftAngle : this.steeringAngle * 0.3;

      if (speed > 10) {
        this.playerCar.chassis.position.y = Math.sin(Date.now() * 0.02) * 0.03;
      }
    }

    if (this.playerCar.frontWheels) {
      this.playerCar.frontWheels.forEach(w => {
        w.rotation.y = this.steeringAngle;
      });
    }

    if (this.playerCar.wheels) {
      const spinDelta = speed * deltaTime * 0.6;
      this.playerCar.wheels.forEach(w => {
        if (w.tireMesh) w.tireMesh.rotation.x -= spinDelta;
      });
    }

    this.playerCar.position.z -= speed * deltaTime;

    if (this.isNitroActive) {
      this.createSparks(
        new THREE.Vector3(this.playerCar.position.x, 0.6, this.playerCar.position.z + 3.2),
        0xff3300,
        3
      );
    }

    const gear = Math.min(6, Math.max(1, Math.floor((speed / 60) * 6) + 1));
    const rpm = Math.floor(1000 + ((speed % 10) / 10) * 6000);

    useGameStore.setState({
      speed,
      gear,
      rpm,
      isDrifting: this.isDrifting,
      score: store.score + speed * deltaTime * 0.5,
    });

    this.updateEnemyCars(deltaTime, speed);

    const currentTime = Date.now();
    if (currentTime - this.lastEnemySpawn > 1700) {
      const enemy = createEnemyCarModel(Math.random() > 0.8 ? 'police' : 'standard');
      const laneIdx = Math.floor(Math.random() * this.NUMBER_OF_LANES);
      const laneX = -this.ROAD_WIDTH / 2 + this.LANE_WIDTH / 2 + (laneIdx * this.LANE_WIDTH);

      enemy.position.set(laneX, 0, this.playerCar.position.z - 130);
      enemy.speed = 14 + Math.random() * 10;
      this.scene.add(enemy);
      this.enemyCars.push(enemy);
      this.lastEnemySpawn = currentTime;
    }

    if (currentTime - this.lastCollectibleSpawn > 2400) {
      const types = ['coin', 'coin', 'shield', 'magnet', 'nitro'];
      const chosen = types[Math.floor(Math.random() * types.length)];
      const item = createCollectibleItem(chosen);
      const laneIdx = Math.floor(Math.random() * this.NUMBER_OF_LANES);
      const laneX = -this.ROAD_WIDTH / 2 + this.LANE_WIDTH / 2 + (laneIdx * this.LANE_WIDTH);
      item.position.set(laneX, 0, this.playerCar.position.z - 110);
      this.scene.add(item);
      this.collectibles.push(item);
      this.lastCollectibleSpawn = currentTime;
    }

    this.updateRoadAndSceneryLooping();
    this.checkCollisions();

    this.camera.position.x += (this.playerCar.position.x * 0.4 - this.camera.position.x) * 0.1;
    this.camera.position.z += (this.playerCar.position.z + 16 - this.camera.position.z) * 0.1;

    const targetFOV = this.isNitroActive ? 90 : 75;
    this.camera.fov += (targetFOV - this.camera.fov) * 0.1;
    this.camera.updateProjectionMatrix();
  }

  updateEnemyCars(deltaTime, playerSpeed) {
    for (let i = this.enemyCars.length - 1; i >= 0; i--) {
      const enemy = this.enemyCars[i];

      enemy.position.z += (enemy.speed + playerSpeed) * deltaTime;

      if (enemy.chassis) {
        enemy.chassis.position.y = Math.sin(Date.now() * 0.015 + (enemy.seed || 0)) * 0.03;
      }

      if (enemy.wheels) {
        const spinDelta = enemy.speed * deltaTime * 0.5;
        enemy.wheels.forEach(w => {
          if (w.tireMesh) w.tireMesh.rotation.x += spinDelta;
        });
      }

      if (enemy.enemyType === 'police') {
        const flash = Math.sin(Date.now() * 0.02) > 0;
        if (enemy.sirenRed) enemy.sirenRed.intensity = flash ? 4.5 : 0;
        if (enemy.sirenBlue) enemy.sirenBlue.intensity = flash ? 0 : 4.5;
      }

      if (enemy.position.z > this.playerCar.position.z + 25) {
        this.scene.remove(enemy);
        this.enemyCars.splice(i, 1);
      }
    }
  }

  // INFINITE ROAD & DEEP HORIZON SCENERY LOOPING
  updateRoadAndSceneryLooping() {
    const playerZ = this.playerCar.position.z;
    const segmentLength = 1000;
    const currentSegmentIndex = Math.floor(playerZ / segmentLength);

    // 1. Triple Road Segment Seamless Repositioning
    this.roadSegments.forEach((segment, idx) => {
      segment.position.z = (currentSegmentIndex + (idx - 1)) * segmentLength;
    });

    this.leftGrassSegments.forEach((segment, idx) => {
      segment.position.z = (currentSegmentIndex + (idx - 1)) * segmentLength;
    });

    this.rightGrassSegments.forEach((segment, idx) => {
      segment.position.z = (currentSegmentIndex + (idx - 1)) * segmentLength;
    });

    // 2. INFINITE DENSE SCENERY RECYCLING AHEAD TO FAR HORIZON
    this.sceneryObjects.forEach(obj => {
      if (obj.position.z > playerZ + 40) {
        // Recycle 750 meters ahead of player into the horizon
        obj.position.z = playerZ - 750 - Math.random() * 60;
      }
    });

    for (let i = this.collectibles.length - 1; i >= 0; i--) {
      const item = this.collectibles[i];
      item.rotation.y += 0.03;
      if (item.position.z > playerZ + 25) {
        this.scene.remove(item);
        this.collectibles.splice(i, 1);
      }
    }
  }

  checkCollisions() {
    const store = useGameStore.getState();
    const playerBox = new THREE.Box3().setFromObject(this.playerCar);

    for (let i = this.enemyCars.length - 1; i >= 0; i--) {
      const enemy = this.enemyCars[i];
      const enemyBox = new THREE.Box3().setFromObject(enemy);

      if (playerBox.intersectsBox(enemyBox)) {
        if (this.isNitroActive) {
          this.createSparks(enemy.position, 0xff0055, 30);
          this.scene.remove(enemy);
          this.enemyCars.splice(i, 1);
          store.addFloatingText('RAMPAGE! +500 PTS', '#ff0055');
          store.addScore(500);
          if (!store.isMuted) audioSynth.playCrash();
        } else {
          if (!store.isMuted) audioSynth.playCrash();
          this.createSparks(this.playerCar.position, 0xff0055, 35);
          store.saveHighScore(Math.floor(store.score + store.driftScore));
          store.setGameStatus('gameover');
          return;
        }
      }
    }

    for (let i = this.collectibles.length - 1; i >= 0; i--) {
      const item = this.collectibles[i];
      if (playerBox.intersectsBox(new THREE.Box3().setFromObject(item))) {
        if (item.collectibleType === 'coin') {
          store.addCoin();
          store.addFloatingText('+500 💎', '#ffea00');
          if (!store.isMuted) audioSynth.playCoin();
        } else if (item.collectibleType === 'nitro') {
          useGameStore.setState({ nitroFuel: 100 });
          store.addFloatingText('NITRO REFILLED!', '#ff3300');
          if (!store.isMuted) audioSynth.playPowerup();
        }
        this.scene.remove(item);
        this.collectibles.splice(i, 1);
      }
    }
  }

  createSparks(position, colorHex, count = 20) {
    const group = new THREE.Group();
    const geo = new THREE.SphereGeometry(0.15, 6, 6);
    const mat = new THREE.MeshBasicMaterial({ color: colorHex });

    for (let i = 0; i < count; i++) {
      const p = new THREE.Mesh(geo, mat);
      p.position.copy(position);
      p.velocity = new THREE.Vector3(
        (Math.random() - 0.5) * 12,
        Math.random() * 8 + 2,
        (Math.random() - 0.5) * 12
      );
      group.add(p);
    }
    this.scene.add(group);
    this.activeParticles.push({ group, life: 1.0 });
  }

  destroy() {
    if (this.animationFrameId) cancelAnimationFrame(this.animationFrameId);
    if (this.renderer && this.renderer.domElement) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
