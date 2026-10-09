import * as THREE from 'three';

export function createPlayerCarModel(type, colorHex) {
  const carGroup = new THREE.Group();
  carGroup.wheels = [];
  carGroup.frontWheels = [];

  const mainMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    metalness: 0.85,
    roughness: 0.18,
  });

  const carbonMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    metalness: 0.9,
    roughness: 0.3,
  });

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x00eaff,
    transparent: true,
    opacity: 0.65,
    roughness: 0.1,
    reflectivity: 0.95,
  });

  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.95,
    roughness: 0.05,
  });

  const neonMat = new THREE.MeshBasicMaterial({ color: colorHex });

  // Chassis container for suspension physics (pitch & roll)
  const chassis = new THREE.Group();
  carGroup.chassis = chassis;
  carGroup.add(chassis);

  if (type === 'apex') {
    // --- APEX HYPERCAR (Sleek, aerodynamic, curved supercar) ---
    // 1. Sloped Main Underbody
    const bodyCenter = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.8, 6.2), mainMat);
    bodyCenter.position.y = 0.7;
    bodyCenter.castShadow = true;
    chassis.add(bodyCenter);

    // 2. Curved Aerodynamic Hood (Sloped front nose cone)
    const hoodGeo = new THREE.CylinderGeometry(1.2, 1.6, 2.2, 16);
    const hood = new THREE.Mesh(hoodGeo, mainMat);
    hood.rotation.x = Math.PI / 2;
    hood.rotation.z = Math.PI / 2;
    hood.scale.set(1.0, 0.5, 1.4);
    hood.position.set(0, 0.65, 2.0);
    chassis.add(hood);

    // 3. Curved Glass Cockpit Canopy
    const canopyGeo = new THREE.SphereGeometry(1.35, 16, 16);
    const canopy = new THREE.Mesh(canopyGeo, glassMat);
    canopy.scale.set(0.9, 0.65, 1.5);
    canopy.position.set(0, 1.35, -0.2);
    chassis.add(canopy);

    // 4. Flared Curved Wheel Arches (Fenders) over 4 wheels
    addFenderFlares(chassis, mainMat, [-1.7, 0.75, 2.1], [1.7, 0.75, 2.1], [-1.7, 0.75, -2.1], [1.7, 0.75, -2.1]);

    // 5. Front Splitter & Carbon Diffuser
    const splitter = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.1, 1.0), carbonMat);
    splitter.position.set(0, 0.3, 3.2);
    chassis.add(splitter);

    // 6. Active Rear GT Wing
    const wing = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.12, 0.9), mainMat);
    wing.position.set(0, 1.85, -2.9);
    chassis.add(wing);

    const pillarL = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.5, 0.4), carbonMat);
    pillarL.position.set(-1.2, 1.45, -2.9);
    chassis.add(pillarL);
    const pillarR = pillarL.clone();
    pillarR.position.x = 1.2;
    chassis.add(pillarR);

    // 7. Dual Chrome Exhaust Pipes
    addExhaustPipes(chassis, chromeMat, [-0.6, 0.6, -3.15], [0.6, 0.6, -3.15]);

    addCarWheels(carGroup, [-1.8, 0.5, 2.1], [1.8, 0.5, 2.1], [-1.8, 0.5, -2.1], [1.8, 0.5, -2.1]);

  } else if (type === 'cyber') {
    // --- CYBER GT (Low-slung futuristic fastback with neon curves) ---
    const bodyCenter = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.75, 6.4), mainMat);
    bodyCenter.position.y = 0.65;
    bodyCenter.castShadow = true;
    chassis.add(bodyCenter);

    // Sloped Front Nose
    const noseGeo = new THREE.ConeGeometry(1.6, 2.0, 16);
    const nose = new THREE.Mesh(noseGeo, mainMat);
    nose.rotation.x = -Math.PI / 2;
    nose.scale.set(1.0, 0.4, 1.0);
    nose.position.set(0, 0.6, 2.8);
    chassis.add(nose);

    // Teardrop Glass Roof
    const roofGeo = new THREE.SphereGeometry(1.3, 16, 16);
    const roof = new THREE.Mesh(roofGeo, glassMat);
    roof.scale.set(0.95, 0.6, 1.6);
    roof.position.set(0, 1.3, -0.3);
    chassis.add(roof);

    // Neon Side Underglow Strips
    const sideStripL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.15, 6.0), neonMat);
    sideStripL.position.set(-1.68, 0.55, 0);
    chassis.add(sideStripL);
    const sideStripR = sideStripL.clone();
    sideStripR.position.x = 1.68;
    chassis.add(sideStripR);

    addFenderFlares(chassis, mainMat, [-1.8, 0.7, 2.2], [1.8, 0.7, 2.2], [-1.8, 0.7, -2.2], [1.8, 0.7, -2.2]);
    addExhaustPipes(chassis, chromeMat, [-0.5, 0.55, -3.25], [0.5, 0.55, -3.25]);

    addCarWheels(carGroup, [-1.9, 0.5, 2.2], [1.9, 0.5, 2.2], [-1.9, 0.5, -2.2], [1.9, 0.5, -2.2]);

  } else if (type === 'muscle') {
    // --- VIPER MUSCLE (Wide-body muscle car with hood scoop) ---
    const bodyCenter = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.1, 6.2), mainMat);
    bodyCenter.position.y = 0.9;
    bodyCenter.castShadow = true;
    chassis.add(bodyCenter);

    // Prominent Hood Blower Scoop
    const scoop = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.4, 1.6), carbonMat);
    scoop.position.set(0, 1.6, 1.8);
    chassis.add(scoop);

    // Fastback Roofline
    const roof = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.8, 3.2), glassMat);
    roof.position.set(0, 1.7, -0.4);
    chassis.add(roof);

    addFenderFlares(chassis, mainMat, [-1.85, 0.85, 2.0], [1.85, 0.85, 2.0], [-1.85, 0.85, -2.0], [1.85, 0.85, -2.0]);
    addExhaustPipes(chassis, chromeMat, [-0.8, 0.5, -3.15], [0.8, 0.5, -3.15]);

    addCarWheels(carGroup, [-1.9, 0.6, 2.0], [1.9, 0.6, 2.0], [-1.9, 0.6, -2.0], [1.9, 0.6, -2.0], 0.9);

  } else {
    // --- HOVER GHOST (Aerodynamic anti-grav racer) ---
    const podGeo = new THREE.SphereGeometry(1.6, 16, 16);
    const pod = new THREE.Mesh(podGeo, mainMat);
    pod.scale.set(1.0, 0.45, 1.9);
    pod.position.y = 1.2;
    pod.castShadow = true;
    chassis.add(pod);

    const glassDome = new THREE.Mesh(new THREE.SphereGeometry(1.2, 16, 16), glassMat);
    glassDome.scale.set(0.85, 0.6, 1.4);
    glassDome.position.set(0, 1.65, -0.2);
    chassis.add(glassDome);

    const pads = [[-1.5, 0.4, 2.0], [1.5, 0.4, 2.0], [-1.5, 0.4, -2.0], [1.5, 0.4, -2.0]];
    pads.forEach(pos => {
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.3, 16), neonMat);
      pad.position.set(pos[0], pos[1], pos[2]);
      chassis.add(pad);
    });
  }

  addCarLighting(chassis, colorHex);
  return carGroup;
}

// Sculpted Fender Flares (Wheel Arches)
function addFenderFlares(container, material, fl, fr, rl, rr) {
  const flareGeo = new THREE.CylinderGeometry(0.95, 0.95, 0.5, 12, 1, false, 0, Math.PI);

  [fl, fr, rl, rr].forEach(pos => {
    const flare = new THREE.Mesh(flareGeo, material);
    flare.rotation.z = pos[0] > 0 ? -Math.PI / 2 : Math.PI / 2;
    flare.position.set(pos[0], pos[1], pos[2]);
    container.add(flare);
  });
}

// Dual Exhaust Pipes
function addExhaustPipes(container, material, pL, pR) {
  const pipeGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.5, 12);
  pipeGeo.rotateX(Math.PI / 2);

  [pL, pR].forEach(pos => {
    const pipe = new THREE.Mesh(pipeGeo, material);
    pipe.position.set(pos[0], pos[1], pos[2]);
    container.add(pipe);
  });
}

function addCarWheels(carGroup, fl, fr, rl, rr, radius = 0.8) {
  const wheelGeo = new THREE.CylinderGeometry(radius, radius, 0.42, 16);
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x090d16, roughness: 0.6 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.95, roughness: 0.1 });

  [fl, fr, rl, rr].forEach((pos, index) => {
    const wheelPivot = new THREE.Group();
    wheelPivot.position.set(pos[0], pos[1], pos[2]);

    const tire = new THREE.Mesh(wheelGeo, wheelMat);
    tire.rotation.z = Math.PI / 2;
    tire.castShadow = true;
    wheelPivot.add(tire);

    // Metallic Rim Spokes
    const rim = new THREE.Mesh(new THREE.BoxGeometry(radius * 1.5, 0.44, 0.12), rimMat);
    rim.rotation.z = Math.PI / 2;
    wheelPivot.add(rim);

    const rimCross = rim.clone();
    rimCross.rotation.y = Math.PI / 2;
    wheelPivot.add(rimCross);

    wheelPivot.tireMesh = tire;

    carGroup.add(wheelPivot);
    carGroup.wheels.push(wheelPivot);

    if (index < 2) {
      carGroup.frontWheels.push(wheelPivot);
    }
  });
}

function addCarLighting(container, colorHex) {
  const headlightGeo = new THREE.SphereGeometry(0.24, 12, 12);
  const headlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

  const headL = new THREE.Mesh(headlightGeo, headlightMat);
  headL.position.set(-1.1, 0.85, 3.1);
  container.add(headL);

  const headR = new THREE.Mesh(headlightGeo, headlightMat);
  headR.position.set(1.1, 0.85, 3.1);
  container.add(headR);

  const spotLight = new THREE.SpotLight(0xffffff, 1.8, 65, Math.PI / 6, 0.5);
  spotLight.position.set(0, 1.0, 3.0);
  spotLight.target.position.set(0, 0, 50);
  container.add(spotLight);
  container.add(spotLight.target);

  // Red Taillight Bar
  const tailGeo = new THREE.BoxGeometry(2.6, 0.15, 0.15);
  const taillightMat = new THREE.MeshBasicMaterial({ color: 0xff0044 });
  const tailBar = new THREE.Mesh(tailGeo, taillightMat);
  tailBar.position.set(0, 0.9, -3.1);
  container.add(tailBar);

  const underglow = new THREE.PointLight(colorHex, 2.0, 10);
  underglow.position.set(0, 0.2, 0);
  container.add(underglow);
}

export function createEnemyCarModel(enemyType = 'standard') {
  const carGroup = new THREE.Group();
  carGroup.enemyType = enemyType;
  carGroup.wheels = [];
  carGroup.frontWheels = [];
  carGroup.targetLaneX = null;
  carGroup.isChangingLanes = false;

  const chassis = new THREE.Group();
  carGroup.chassis = chassis;
  carGroup.add(chassis);

  const mainMat = new THREE.MeshStandardMaterial({
    color: enemyType === 'police' ? 0x090d16 : [0xef4444, 0x10b981, 0xf59e0b, 0x8b5cf6, 0xec4899][Math.floor(Math.random() * 5)],
    roughness: 0.3,
    metalness: 0.6,
  });

  // Curved Body Base
  const bodyCenter = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.9, 6.0), mainMat);
  bodyCenter.position.y = 0.8;
  bodyCenter.castShadow = true;
  chassis.add(bodyCenter);

  // Curved Glass Roof
  const roof = new THREE.Mesh(new THREE.SphereGeometry(1.25, 16, 16), new THREE.MeshPhysicalMaterial({ color: 0x0f172a, transparent: true, opacity: 0.7 }));
  roof.scale.set(0.9, 0.65, 1.4);
  roof.position.set(0, 1.45, -0.3);
  chassis.add(roof);

  if (enemyType === 'police') {
    const sirenBar = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.3, 0.5), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    sirenBar.position.set(0, 2.0, 0);
    chassis.add(sirenBar);

    const redLight = new THREE.PointLight(0xff0000, 3.5, 15);
    redLight.position.set(-0.8, 2.1, 0);
    chassis.add(redLight);
    carGroup.sirenRed = redLight;

    const blueLight = new THREE.PointLight(0x0044ff, 3.5, 15);
    blueLight.position.set(0.8, 2.1, 0);
    chassis.add(blueLight);
    carGroup.sirenBlue = blueLight;
  }

  addCarWheels(carGroup, [-1.7, 0.5, 2.0], [1.7, 0.5, 2.0], [-1.7, 0.5, -2.0], [1.7, 0.5, -2.0]);

  // Turn signal lights
  const turnGeo = new THREE.SphereGeometry(0.18, 8, 8);
  const turnMat = new THREE.MeshBasicMaterial({ color: 0xffaa00 });

  const indicatorL = new THREE.Mesh(turnGeo, turnMat);
  indicatorL.position.set(-1.5, 0.9, 3.0);
  indicatorL.visible = false;
  chassis.add(indicatorL);
  carGroup.indicatorL = indicatorL;

  const indicatorR = new THREE.Mesh(turnGeo, turnMat);
  indicatorR.position.set(1.5, 0.9, 3.0);
  indicatorR.visible = false;
  chassis.add(indicatorR);
  carGroup.indicatorR = indicatorR;

  return carGroup;
}
