// TURBO OVERDRIVE 3D - AAA ARCADE RACER
// Three.js r128 + Web Audio Engine

// -------------------------------------------------------------
// GAME STATE & SYSTEM VARIABLES
// -------------------------------------------------------------
let scene, camera, renderer, playerCar, road, leftGrass, rightGrass;
let enemyCars = [];
let sceneryObjects = [];
let potholes = [];
let collectibles = [];
let checkpoints = [];
let activeParticles = [];
let skidMarks = [];

// Game Flags & Modes
let gameRunning = false;
let isPaused = false;
let gameMode = 'endless'; // 'endless', 'timeattack'
let trackTheme = 'cyber'; // 'cyber', 'sunset', 'snow', 'volcano'
let selectedCarType = 'apex'; // 'apex', 'cyber', 'muscle', 'hover'
let playerPaintColor = 0x00eaff;

// Stats & Scoring
let score = 0;
let driftScore = 0;
let currentDriftCombo = 0;
let highScore = 0;
let coinCount = 0;
let enemiesAvoided = 0;
let maxDriftScore = 0;
let speed = 0; // World units/sec
let currentGear = 1;
let rpm = 1000;
let gameTime = 0;
let timeAttackRemaining = 30; // 30s initial time attack
let lastTime = 0;
let difficulty = 1;

// Spawning Timers
let lastEnemySpawn = 0;
let lastCollectibleSpawn = 0;
let lastCheckpointSpawn = 0;

// Powerup States
let shieldActive = false;
let shieldMesh = null;
let magnetTimer = 0;
let slowTimer = 0;
let nitroFuel = 100;
let isNitroActive = false;
let nitroTimer = 0;

// Drift Physics State
let isDrifting = false;
let driftAngle = 0;

// Audio Synthesizer State
let audioCtx = null;
let isMuted = false;
let engineOsc = null;
let engineGain = null;
let sirenOsc = null;
let bgMusicInterval = null;

// Controls
const keys = {};

// Camera Constants
const BASE_FOV = 75;
let targetFOV = BASE_FOV;

// Road Dimensions
const NUMBER_OF_LANES = 3;
const LANE_WIDTH = 10;
const ROAD_WIDTH = LANE_WIDTH * NUMBER_OF_LANES;

// Vehicle Performance Specs
const VEHICLE_SPECS = {
    apex: { maxSpeed: 55, acceleration: 48, handling: 24, driftFactor: 1.0, name: "Apex Hypercar" },
    cyber: { maxSpeed: 65, acceleration: 58, handling: 22, driftFactor: 1.2, name: "Cyber GT" },
    muscle: { maxSpeed: 50, acceleration: 44, handling: 20, driftFactor: 1.8, name: "Viper Muscle" },
    hover: { maxSpeed: 60, acceleration: 52, handling: 28, driftFactor: 0.6, hover: true, name: "Hover Ghost" }
};

// Track Theme Visual Profiles
const TRACK_PROFILES = {
    cyber: { clearColor: 0x070b19, fogColor: 0x070b19, roadColor: 0x1e293b, sideColor: 0x090d16, skyType: 'night' },
    sunset: { clearColor: 0x451a03, fogColor: 0x7c2d12, roadColor: 0x334155, sideColor: 0x14532d, skyType: 'sunset' },
    snow: { clearColor: 0x1e293b, fogColor: 0x38bdf8, roadColor: 0x475569, sideColor: 0xe2e8f0, skyType: 'snow' },
    volcano: { clearColor: 0x270707, fogColor: 0x7f1d1d, roadColor: 0x18181b, sideColor: 0x450a0a, skyType: 'volcano' }
};

// -------------------------------------------------------------
// INITIALIZATION
// -------------------------------------------------------------
function init() {
    highScore = parseInt(localStorage.getItem('turbo_overdrive_highscore') || '0', 10);
    coinCount = parseInt(localStorage.getItem('turbo_overdrive_coins') || '0', 10);

    updateMenuStats();

    // Scene & Camera
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(BASE_FOV, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 8, 16);

    // Renderer
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    document.getElementById('gameContainer').appendChild(renderer.domElement);

    // Lighting & Environment
    setupLighting();
    buildWorldEnvironment();

    // Player Car Setup
    createPlayerCar();

    // Audio Context Setup
    initAudio();

    // UI & Listeners
    setupEventListeners();

    // Start with Main Menu active
    showMainMenu();
}

function updateMenuStats() {
    document.getElementById('menuHighScore').textContent = highScore;
    document.getElementById('menuCoins').textContent = '💎 ' + coinCount;
}

// -------------------------------------------------------------
// LIGHTING & ENVIRONMENT
// -------------------------------------------------------------
function setupLighting() {
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xffffff, 0.9);
    sunLight.position.set(40, 60, -20);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 0.5;
    sunLight.shadow.camera.far = 300;
    sunLight.shadow.camera.left = -60;
    sunLight.shadow.camera.right = 60;
    sunLight.shadow.camera.top = 60;
    sunLight.shadow.camera.bottom = -60;
    scene.add(sunLight);
}

function buildWorldEnvironment() {
    const profile = TRACK_PROFILES[trackTheme];
    renderer.setClearColor(profile.clearColor);
    scene.fog = new THREE.FogExp2(profile.fogColor, 0.007);

    // Main Road
    const roadGeo = new THREE.PlaneGeometry(ROAD_WIDTH, 1000);
    const roadMat = new THREE.MeshStandardMaterial({ color: profile.roadColor, roughness: 0.8, metalness: 0.2 });
    road = new THREE.Mesh(roadGeo, roadMat);
    road.rotation.x = -Math.PI / 2;
    road.receiveShadow = true;
    scene.add(road);

    const nextRoad = road.clone();
    nextRoad.position.z = 1000;
    scene.add(nextRoad);
    road.nextSegment = nextRoad;

    // Sides Terrain
    const sideGeo = new THREE.PlaneGeometry(140, 1000);
    const sideMat = new THREE.MeshStandardMaterial({ color: profile.sideColor, roughness: 0.9 });

    leftGrass = new THREE.Mesh(sideGeo, sideMat);
    leftGrass.rotation.x = -Math.PI / 2;
    leftGrass.position.x = -ROAD_WIDTH / 2 - 70;
    leftGrass.receiveShadow = true;
    scene.add(leftGrass);

    const nextLeftGrass = leftGrass.clone();
    nextLeftGrass.position.z = 1000;
    scene.add(nextLeftGrass);
    leftGrass.nextSegment = nextLeftGrass;

    rightGrass = new THREE.Mesh(sideGeo, sideMat);
    rightGrass.rotation.x = -Math.PI / 2;
    rightGrass.position.x = ROAD_WIDTH / 2 + 70;
    rightGrass.receiveShadow = true;
    scene.add(rightGrass);

    const nextRightGrass = rightGrass.clone();
    nextRightGrass.position.z = 1000;
    scene.add(nextRightGrass);
    rightGrass.nextSegment = nextRightGrass;

    // Lane Dividers
    for (let i = 0; i < NUMBER_OF_LANES - 1; i++) {
        const lineGeo = new THREE.PlaneGeometry(0.3, 1000);
        const lineMat = new THREE.MeshBasicMaterial({ color: 0x00eaff });
        const line = new THREE.Mesh(lineGeo, lineMat);
        line.rotation.x = -Math.PI / 2;
        line.position.set(-ROAD_WIDTH / 2 + LANE_WIDTH * (i + 1), 0.02, 0);
        scene.add(line);
    }

    // Scenery Props
    createSceneryProps();
}

function createSceneryProps() {
    sceneryObjects.forEach(obj => scene.remove(obj));
    sceneryObjects = [];

    for (let z = -200; z < 200; z += 15 + Math.random() * 10) {
        const leftProp = makeSceneryObject(trackTheme);
        leftProp.position.set(-ROAD_WIDTH / 2 - 10 - Math.random() * 20, 0, z);
        scene.add(leftProp);
        sceneryObjects.push(leftProp);

        const rightProp = makeSceneryObject(trackTheme);
        rightProp.position.set(ROAD_WIDTH / 2 + 10 + Math.random() * 20, 0, z);
        scene.add(rightProp);
        sceneryObjects.push(rightProp);
    }
}

function makeSceneryObject(theme) {
    const group = new THREE.Group();

    if (theme === 'cyber') {
        // Futuristic Cyber Skyscraper
        const height = 20 + Math.random() * 30;
        const bldgGeo = new THREE.BoxGeometry(8, height, 8);
        const bldgMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2, metalness: 0.8 });
        const bldg = new THREE.Mesh(bldgGeo, bldgMat);
        bldg.position.y = height / 2;
        bldg.castShadow = true;
        group.add(bldg);

        // Glowing Neon Sign
        const neonGeo = new THREE.BoxGeometry(8.2, 2, 8.2);
        const neonMat = new THREE.MeshBasicMaterial({ color: Math.random() > 0.5 ? 0x00eaff : 0xff0055 });
        const neon = new THREE.Mesh(neonGeo, neonMat);
        neon.position.y = height * (0.6 + Math.random() * 0.3);
        group.add(neon);
    } else if (theme === 'sunset') {
        // Palm Tree
        const trunkGeo = new THREE.CylinderGeometry(0.3, 0.5, 6, 8);
        const trunkMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 });
        const trunk = new THREE.Mesh(trunkGeo, trunkMat);
        trunk.position.y = 3;
        group.add(trunk);

        const frondGeo = new THREE.ConeGeometry(3, 1, 5);
        const frondMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.8 });
        const fronds = new THREE.Mesh(frondGeo, frondMat);
        fronds.position.y = 6;
        group.add(fronds);
    } else if (theme === 'snow') {
        // Snow Covered Pine
        const trunkGeo = new THREE.CylinderGeometry(0.4, 0.6, 4, 8);
        const trunkMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.9 });
        const trunk = new THREE.Mesh(trunkGeo, trunkMat);
        trunk.position.y = 2;
        group.add(trunk);

        const pineGeo = new THREE.ConeGeometry(3, 6, 8);
        const pineMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.9 });
        const pine = new THREE.Mesh(pineGeo, pineMat);
        pine.position.y = 5;
        group.add(pine);
    } else {
        // Volcanic Lava Rock Structure
        const rockGeo = new THREE.DodecahedronGeometry(3 + Math.random() * 2);
        const rockMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.9 });
        const rock = new THREE.Mesh(rockGeo, rockMat);
        rock.position.y = 2;
        group.add(rock);
    }

    return group;
}

// -------------------------------------------------------------
// PLAYER CAR GENERATOR
// -------------------------------------------------------------
function createPlayerCar() {
    if (playerCar) scene.remove(playerCar);
    playerCar = makePlayerCarModel(selectedCarType, playerPaintColor);
    playerCar.position.set(0, 0, 10);
    scene.add(playerCar);

    const specs = VEHICLE_SPECS[selectedCarType];
    shieldActive = !!specs.freeShield;
    updateShieldMesh();
}

function makePlayerCarModel(type, colorHex) {
    const carGroup = new THREE.Group();
    carGroup.wheels = [];

    const mainMat = new THREE.MeshStandardMaterial({ color: colorHex, metalness: 0.8, roughness: 0.2 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x090d16, metalness: 0.9, roughness: 0.1 });
    const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x00eaff, transparent: true, opacity: 0.6, roughness: 0.1 });
    const glowNeonMat = new THREE.MeshBasicMaterial({ color: colorHex });

    if (type === 'apex') {
        // Hypercar Body
        const body = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.1, 6.4), mainMat);
        body.position.y = 0.8;
        body.castShadow = true;
        carGroup.add(body);

        const roof = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.9, 3.2), glassMat);
        roof.position.set(0, 1.6, -0.3);
        carGroup.add(roof);

        // Spoiler
        const wing = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.15, 0.8), mainMat);
        wing.position.set(0, 1.9, -2.8);
        carGroup.add(wing);

        addCarWheels(carGroup, [-1.8, 0.5, 2.1], [1.8, 0.5, 2.1], [-1.8, 0.5, -2.1], [1.8, 0.5, -2.1]);
    } else if (type === 'cyber') {
        const body = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.0, 6.6), mainMat);
        body.position.y = 0.7;
        body.castShadow = true;
        carGroup.add(body);

        const sideStripL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.2, 6.0), glowNeonMat);
        sideStripL.position.set(-1.72, 0.7, 0);
        carGroup.add(sideStripL);
        const sideStripR = sideStripL.clone();
        sideStripR.position.x = 1.72;
        carGroup.add(sideStripR);

        const roof = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.9, 3.4), glassMat);
        roof.position.set(0, 1.5, -0.4);
        carGroup.add(roof);

        addCarWheels(carGroup, [-1.9, 0.5, 2.2], [1.9, 0.5, 2.2], [-1.9, 0.5, -2.2], [1.9, 0.5, -2.2]);
    } else if (type === 'muscle') {
        // Muscle Car (Convertible / Aggressive torque build)
        const body = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.3, 6.4), mainMat);
        body.position.y = 1.0;
        body.castShadow = true;
        carGroup.add(body);

        const hoodScoop = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.3, 1.6), darkMat);
        hoodScoop.position.set(0, 1.7, 1.8);
        carGroup.add(hoodScoop);

        addCarWheels(carGroup, [-1.9, 0.6, 2.0], [1.9, 0.6, 2.0], [-1.9, 0.6, -2.0], [1.9, 0.6, -2.0], 0.9);
    } else {
        // Anti-Grav Hovercraft
        const body = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.0, 6.2), mainMat);
        body.position.y = 1.2;
        body.castShadow = true;
        carGroup.add(body);

        const pads = [[-1.5, 0.4, 2.0], [1.5, 0.4, 2.0], [-1.5, 0.4, -2.0], [1.5, 0.4, -2.0]];
        pads.forEach(pos => {
            const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.3, 16), glowNeonMat);
            pad.position.set(pos[0], pos[1], pos[2]);
            carGroup.add(pad);
        });
    }

    addCarLighting(carGroup, colorHex);
    return carGroup;
}

function addCarWheels(carGroup, fl, fr, rl, rr, radius = 0.8) {
    const wheelGeo = new THREE.CylinderGeometry(radius, radius, 0.4, 16);
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x090d16, roughness: 0.6 });
    const rimMat = new THREE.MeshBasicMaterial({ color: 0x00eaff });

    [fl, fr, rl, rr].forEach(pos => {
        const wheelObj = new THREE.Group();
        const tire = new THREE.Mesh(wheelGeo, wheelMat);
        tire.rotation.z = Math.PI / 2;
        tire.castShadow = true;
        wheelObj.add(tire);

        const rim = new THREE.Mesh(new THREE.BoxGeometry(radius * 1.4, 0.42, 0.1), rimMat);
        rim.rotation.z = Math.PI / 2;
        wheelObj.add(rim);

        wheelObj.position.set(pos[0], pos[1], pos[2]);
        carGroup.add(wheelObj);
        carGroup.wheels.push(wheelObj);
    });
}

function addCarLighting(carGroup, colorHex) {
    const headlightGeo = new THREE.SphereGeometry(0.25, 8, 8);
    const headlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

    const headL = new THREE.Mesh(headlightGeo, headlightMat);
    headL.position.set(-1.1, 0.9, 3.1);
    carGroup.add(headL);

    const headR = new THREE.Mesh(headlightGeo, headlightMat);
    headR.position.set(1.1, 0.9, 3.1);
    carGroup.add(headR);

    const spotLight = new THREE.SpotLight(0xffffff, 1.5, 60, Math.PI / 6, 0.5);
    spotLight.position.set(0, 1.1, 3.0);
    spotLight.target.position.set(0, 0, 50);
    carGroup.add(spotLight);
    carGroup.add(spotLight.target);

    const taillightMat = new THREE.MeshBasicMaterial({ color: 0xff0044 });
    const tailL = new THREE.Mesh(headlightGeo, taillightMat);
    tailL.position.set(-1.1, 0.9, -3.1);
    carGroup.add(tailL);

    const tailR = new THREE.Mesh(headlightGeo, taillightMat);
    tailR.position.set(1.1, 0.9, -3.1);
    carGroup.add(tailR);

    const underglow = new THREE.PointLight(colorHex, 2.0, 10);
    underglow.position.set(0, 0.2, 0);
    carGroup.add(underglow);
}

// -------------------------------------------------------------
// TRAFFIC & POWERUPS GENERATOR
// -------------------------------------------------------------
function makeEnemyCar(enemyType = "standard") {
    const carGroup = new THREE.Group();
    carGroup.enemyType = enemyType;

    if (enemyType === "police") {
        const bodyMat = new THREE.MeshStandardMaterial({ color: 0x090d16, roughness: 0.3 });
        const body = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.4, 6.2), bodyMat);
        body.position.y = 1.0;
        body.castShadow = true;
        carGroup.add(body);

        const sirenBar = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.3, 0.5), new THREE.MeshBasicMaterial({ color: 0xffffff }));
        sirenBar.position.set(0, 2.0, 0);
        carGroup.add(sirenBar);

        const redLight = new THREE.PointLight(0xff0000, 3.0, 15);
        redLight.position.set(-0.8, 2.1, 0);
        carGroup.add(redLight);
        carGroup.sirenRed = redLight;

        const blueLight = new THREE.PointLight(0x0044ff, 3.0, 15);
        blueLight.position.set(0.8, 2.1, 0);
        carGroup.add(blueLight);
        carGroup.sirenBlue = blueLight;

        addCarWheels(carGroup, [-1.8, 0.5, 2.0], [1.8, 0.5, 2.0], [-1.8, 0.5, -2.0], [1.8, 0.5, -2.0]);
    } else {
        const colors = [0xef4444, 0x10b981, 0xf59e0b, 0x8b5cf6, 0xec4899];
        const color = colors[Math.floor(Math.random() * colors.length)];
        const body = new THREE.Mesh(new THREE.BoxGeometry(3.0, 1.3, 6.0), new THREE.MeshStandardMaterial({ color: color, roughness: 0.3 }));
        body.position.y = 0.9;
        body.castShadow = true;
        carGroup.add(body);

        addCarWheels(carGroup, [-1.7, 0.5, 2.0], [1.7, 0.5, 2.0], [-1.7, 0.5, -2.0], [1.7, 0.5, -2.0]);
    }

    return carGroup;
}

function makeCollectible(type) {
    const itemGroup = new THREE.Group();
    itemGroup.collectibleType = type;

    if (type === 'coin') {
        const coin = new THREE.Mesh(new THREE.OctahedronGeometry(1.0, 0), new THREE.MeshStandardMaterial({ color: 0xffea00, emissive: 0xffaa00, metalness: 0.9 }));
        coin.position.y = 1.2;
        itemGroup.add(coin);
    } else if (type === 'shield') {
        const sphere = new THREE.Mesh(new THREE.IcosahedronGeometry(1.2, 1), new THREE.MeshBasicMaterial({ color: 0x00eaff, wireframe: true }));
        sphere.position.y = 1.5;
        itemGroup.add(sphere);
    } else if (type === 'magnet') {
        const magnet = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.3, 8, 16), new THREE.MeshStandardMaterial({ color: 0xff00ff, emissive: 0x880088 }));
        magnet.position.y = 1.5;
        itemGroup.add(magnet);
    } else if (type === 'slow') {
        const geo = new THREE.ConeGeometry(1.0, 1.6, 6);
        const mat = new THREE.MeshStandardMaterial({ color: 0xffea00, emissive: 0xaa8800 });
        const topCone = new THREE.Mesh(geo, mat);
        topCone.rotation.x = Math.PI;
        topCone.position.y = 2.0;
        const botCone = new THREE.Mesh(geo, mat);
        botCone.position.y = 0.8;
        itemGroup.add(topCone);
        itemGroup.add(botCone);
    } else if (type === 'nitro') {
        const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 2.0, 12), new THREE.MeshStandardMaterial({ color: 0xff3300, emissive: 0x881100 }));
        bottle.position.y = 1.5;
        itemGroup.add(bottle);
    }

    const halo = new THREE.PointLight(type === 'shield' ? 0x00eaff : (type === 'magnet' ? 0xff00ff : 0xffea00), 1.5, 8);
    halo.position.y = 1.5;
    itemGroup.add(halo);

    return itemGroup;
}

function makeCheckpointGate() {
    const gateGroup = new THREE.Group();
    const pillarGeo = new THREE.CylinderGeometry(0.4, 0.4, 8, 8);
    const pillarMat = new THREE.MeshBasicMaterial({ color: 0x00ff66 });

    const leftPillar = new THREE.Mesh(pillarGeo, pillarMat);
    leftPillar.position.set(-ROAD_WIDTH / 2, 4, 0);
    gateGroup.add(leftPillar);

    const rightPillar = new THREE.Mesh(pillarGeo, pillarMat);
    rightPillar.position.set(ROAD_WIDTH / 2, 4, 0);
    gateGroup.add(rightPillar);

    const archGeo = new THREE.BoxGeometry(ROAD_WIDTH + 1, 1.0, 0.8);
    const archMat = new THREE.MeshBasicMaterial({ color: 0x00ff66 });
    const arch = new THREE.Mesh(archGeo, archMat);
    arch.position.set(0, 8, 0);
    gateGroup.add(arch);

    return gateGroup;
}

function updateShieldMesh() {
    if (shieldActive) {
        if (!shieldMesh && playerCar) {
            const geo = new THREE.SphereGeometry(3.6, 16, 16);
            const mat = new THREE.MeshBasicMaterial({ color: 0x00eaff, transparent: true, opacity: 0.35, wireframe: true });
            shieldMesh = new THREE.Mesh(geo, mat);
            shieldMesh.position.y = 1.2;
            playerCar.add(shieldMesh);
        }
        document.getElementById('shieldBadge').classList.remove('hidden');
    } else {
        if (shieldMesh && playerCar) {
            playerCar.remove(shieldMesh);
            shieldMesh = null;
        }
        document.getElementById('shieldBadge').classList.add('hidden');
    }
}

// -------------------------------------------------------------
// WEB AUDIO SYNTHESIZER
// -------------------------------------------------------------
function initAudio() {
    try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) audioCtx = new AudioCtx();
    } catch (e) {
        console.log("Audio not supported");
    }
}

function playSound(type) {
    if (isMuted || !audioCtx) return;
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const now = audioCtx.currentTime;

    if (type === 'coin') {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(987.77, now);
        osc.frequency.exponentialRampToValueAtTime(1318.51, now + 0.15);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.25);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.25);
    } else if (type === 'drift') {
        const bufferSize = audioCtx.sampleRate * 0.1;
        const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * 0.1;

        const source = audioCtx.createBufferSource();
        const gain = audioCtx.createGain();
        source.buffer = buffer;
        gain.gain.setValueAtTime(0.1, now);
        source.connect(gain);
        gain.connect(audioCtx.destination);
        source.start(now);
    } else if (type === 'nitro') {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(150, now);
        osc.frequency.exponentialRampToValueAtTime(600, now + 0.4);
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.5);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.5);
    } else if (type === 'crash') {
        const bufferSize = audioCtx.sampleRate * 0.4;
        const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.3));

        const source = audioCtx.createBufferSource();
        const gain = audioCtx.createGain();
        source.buffer = buffer;
        gain.gain.setValueAtTime(0.4, now);
        source.connect(gain);
        gain.connect(audioCtx.destination);
        source.start(now);
    }
}

// -------------------------------------------------------------
// EVENT LISTENERS & UI SETUP
// -------------------------------------------------------------
function setupEventListeners() {
    document.addEventListener('keydown', e => {
        keys[e.code] = true;

        if (e.code === 'KeyP' || e.code === 'Escape') {
            if (gameRunning) togglePause();
        }

        if ((e.code === 'ShiftLeft' || e.code === 'ShiftRight') && gameRunning && !isPaused) {
            triggerNitroBoost();
        }
    });

    document.addEventListener('keyup', e => { keys[e.code] = false; });

    // Menu Buttons
    document.getElementById('mainStartBtn').addEventListener('click', () => {
        hideAllOverlays();
        startGame();
    });

    document.getElementById('mainModeBtn').addEventListener('click', () => {
        gameMode = gameMode === 'endless' ? 'timeattack' : 'endless';
        document.getElementById('currentModeLabel').textContent = gameMode === 'endless' ? 'ENDLESS HIGHWAY' : 'TIME ATTACK (CHECKPOINTS)';
        document.getElementById('timeBox').style.display = 'flex';
    });

    document.getElementById('mainTrackBtn').addEventListener('click', showTrackModal);
    document.getElementById('mainGarageBtn').addEventListener('click', showGarageModal);
    document.getElementById('mainAudioBtn').addEventListener('click', function () {
        isMuted = !isMuted;
        this.textContent = isMuted ? "🔇 SOUND: OFF" : "🔊 SOUND: ON";
    });

    document.getElementById('pauseBtn').addEventListener('click', togglePause);
    document.getElementById('resumeBtn').addEventListener('click', togglePause);
    document.getElementById('restartPauseBtn').addEventListener('click', () => {
        hideAllOverlays();
        startGame();
    });
    document.getElementById('exitMenuBtn').addEventListener('click', showMainMenu);

    document.getElementById('closeTrackBtn').addEventListener('click', () => {
        hideAllOverlays();
        showMainMenu();
    });
    document.getElementById('closeGarageBtn').addEventListener('click', () => {
        hideAllOverlays();
        showMainMenu();
    });

    document.getElementById('restartGameBtn').addEventListener('click', () => {
        hideAllOverlays();
        startGame();
    });
    document.getElementById('returnMenuBtn').addEventListener('click', showMainMenu);

    setupGarageUI();
    setupTrackUI();
    window.addEventListener('resize', onWindowResize);
}

function setupGarageUI() {
    const carCards = document.querySelectorAll('.car-card');
    carCards.forEach(card => {
        card.addEventListener('click', () => {
            carCards.forEach(c => c.classList.remove('selected'));
            card.classList.add('selected');
            selectedCarType = card.dataset.car;
            createPlayerCar();
        });
    });

    const colorBtns = document.querySelectorAll('.color-btn');
    colorBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            colorBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            playerPaintColor = parseInt(btn.dataset.color, 16);
            createPlayerCar();
        });
    });
}

function setupTrackUI() {
    const trackCards = document.querySelectorAll('.track-card');
    trackCards.forEach(card => {
        card.addEventListener('click', () => {
            trackCards.forEach(c => c.classList.remove('selected'));
            card.classList.add('selected');
            trackTheme = card.dataset.track;
            document.getElementById('currentTrackLabel').textContent = TRACK_PROFILES[trackTheme] ? card.querySelector('h3').textContent.toUpperCase() : 'NEON CYBER CITY';
            buildWorldEnvironment();
        });
    });
}

function showMainMenu() {
    gameRunning = false;
    isPaused = false;
    hideAllOverlays();
    updateMenuStats();
    document.getElementById('mainMenu').classList.add('active');
}

function showTrackModal() {
    hideAllOverlays();
    document.getElementById('trackModal').classList.add('active');
}

function showGarageModal() {
    hideAllOverlays();
    document.getElementById('garageModal').classList.add('active');
}

function hideAllOverlays() {
    document.querySelectorAll('.overlay-screen, .modal').forEach(m => m.classList.remove('active'));
    document.getElementById('gameOver').style.display = 'none';
}

function togglePause() {
    if (!gameRunning) return;
    isPaused = !isPaused;
    if (isPaused) {
        document.getElementById('pauseModal').classList.add('active');
    } else {
        document.getElementById('pauseModal').classList.remove('active');
        lastTime = Date.now();
        requestAnimationFrame(gameLoop);
    }
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

// -------------------------------------------------------------
// GAME LOOP & GAMEPLAY LOGIC
// -------------------------------------------------------------
function startGame() {
    score = 0;
    driftScore = 0;
    maxDriftScore = 0;
    currentDriftCombo = 0;
    enemiesAvoided = 0;
    speed = 0;
    gameTime = 0;
    difficulty = 1;
    timeAttackRemaining = 35;
    nitroFuel = 100;
    isNitroActive = false;
    magnetTimer = 0;
    slowTimer = 0;
    isPaused = false;

    // Reset Entities
    enemyCars.forEach(e => scene.remove(e));
    enemyCars = [];
    collectibles.forEach(c => scene.remove(c));
    collectibles = [];
    checkpoints.forEach(chk => scene.remove(chk));
    checkpoints = [];

    createPlayerCar();

    gameRunning = true;
    lastTime = Date.now();
    requestAnimationFrame(gameLoop);
}

function gameLoop() {
    if (!gameRunning || isPaused) return;

    const currentTime = Date.now();
    const deltaTime = Math.min((currentTime - lastTime) / 1000, 0.1);
    lastTime = currentTime;

    gameTime += deltaTime;
    difficulty = 1 + gameTime / 20;

    if (gameMode === 'timeattack') {
        timeAttackRemaining -= deltaTime;
        if (timeAttackRemaining <= 0) {
            gameOver();
            return;
        }
    }

    // Timers & Powerups
    updateTimers(deltaTime);

    // Spawning logic
    spawnEnemies(currentTime);
    spawnCollectibles(currentTime);
    if (gameMode === 'timeattack') spawnCheckpoints(currentTime);

    // Controls & Motion Physics
    handleInput(deltaTime);
    updatePlayerCar(deltaTime);

    // Dynamic Traffic & Objects
    updateEnemies(deltaTime);
    updateCollectibles(deltaTime);
    updateCheckpoints(deltaTime);

    // Collisions
    checkCollisions();

    // Visual FX & Cameras
    updateCamera(deltaTime);
    updateRoadAndGrass();
    updateParticles(deltaTime);
    renderMinimap();

    // Score & Speedometer Updates
    score += (speed * deltaTime * 0.6) + (isDrifting ? 15 : 0);
    updateHUD();

    renderer.render(scene, camera);
    requestAnimationFrame(gameLoop);
}

function updateTimers(deltaTime) {
    if (magnetTimer > 0) {
        magnetTimer -= deltaTime;
        document.getElementById('magnetBadge').classList.remove('hidden');
        document.getElementById('magnetTimer').textContent = Math.ceil(magnetTimer);
        if (magnetTimer <= 0) document.getElementById('magnetBadge').classList.add('hidden');
    }

    if (slowTimer > 0) {
        slowTimer -= deltaTime;
        document.getElementById('slowBadge').classList.remove('hidden');
        document.getElementById('slowTimer').textContent = Math.ceil(slowTimer);
        if (slowTimer <= 0) document.getElementById('slowBadge').classList.add('hidden');
    }

    if (isNitroActive) {
        nitroTimer -= deltaTime;
        nitroFuel = Math.max(0, nitroFuel - deltaTime * 35);
        if (nitroTimer <= 0 || nitroFuel <= 0) {
            isNitroActive = false;
        }
    } else {
        nitroFuel = Math.min(100, nitroFuel + deltaTime * 8);
    }
    document.getElementById('nitroFill').style.width = nitroFuel + '%';
}

function triggerNitroBoost() {
    if (nitroFuel >= 30 && !isNitroActive) {
        isNitroActive = true;
        nitroTimer = 3.5;
        playSound('nitro');
        createSparks(playerCar.position, 0xff3300, 25);
    }
}

function handleInput(deltaTime) {
    const specs = VEHICLE_SPECS[selectedCarType];
    const maxSpeed = isNitroActive ? specs.maxSpeed * 1.4 : specs.maxSpeed;
    const accelRate = specs.acceleration;
    const isBraking = keys['Space'] || keys['KeyS'] || keys['ArrowDown'];

    // Acceleration / Braking
    if (keys['KeyW'] || keys['ArrowUp']) {
        speed = Math.min(speed + accelRate * deltaTime, maxSpeed);
    } else if (isBraking) {
        speed = Math.max(speed - accelRate * 1.6 * deltaTime, 0);
    } else if (!isNitroActive) {
        speed = Math.max(speed - accelRate * 0.4 * deltaTime, 0);
    } else {
        speed = maxSpeed;
    }

    // Steering & DRIFT PHYSICS
    const CAR_MARGIN = 3.2;
    const handling = specs.handling;
    const isSteering = (keys['KeyA'] || keys['ArrowLeft']) || (keys['KeyD'] || keys['ArrowRight']);

    // Initiate DRIFT MODE if braking while turning at speed!
    if (isBraking && isSteering && speed > 25 && selectedCarType !== 'hover') {
        isDrifting = true;
        driftAngle = (keys['KeyA'] || keys['ArrowLeft']) ? 0.35 : -0.35;
        driftScore += Math.floor(speed * deltaTime * 20 * specs.driftFactor);
        currentDriftCombo += deltaTime;
        if (driftScore > maxDriftScore) maxDriftScore = driftScore;

        document.getElementById('driftBadge').classList.remove('hidden');
        document.getElementById('driftMult').textContent = (1.0 + currentDriftCombo * 0.5).toFixed(1);

        playSound('drift');
        createSparks(new THREE.Vector3(playerCar.position.x, 0.2, playerCar.position.z + 2.5), 0xffffff, 3);
    } else {
        isDrifting = false;
        driftAngle = 0;
        document.getElementById('driftBadge').classList.add('hidden');
    }

    if (keys['KeyA'] || keys['ArrowLeft']) {
        playerCar.position.x = Math.max(playerCar.position.x - handling * deltaTime, -ROAD_WIDTH / 2 + CAR_MARGIN);
        playerCar.rotation.y = driftAngle !== 0 ? driftAngle : 0.08;
    } else if (keys['KeyD'] || keys['ArrowRight']) {
        playerCar.position.x = Math.min(playerCar.position.x + handling * deltaTime, ROAD_WIDTH / 2 - CAR_MARGIN);
        playerCar.rotation.y = driftAngle !== 0 ? driftAngle : -0.08;
    } else {
        playerCar.rotation.y = 0;
    }
}

function updatePlayerCar(deltaTime) {
    playerCar.position.z -= speed * deltaTime;

    if (selectedCarType === 'hover') {
        playerCar.position.y = 1.2 + Math.sin(gameTime * 4) * 0.2;
    }

    if (playerCar.wheels) {
        const rotRate = speed * deltaTime * 0.5;
        playerCar.wheels.forEach(w => w.rotation.x -= rotRate);
    }

    // RPM & Transmission Gear Simulation
    currentGear = Math.min(6, Math.max(1, Math.floor((speed / 60) * 6) + 1));
    rpm = Math.floor(1000 + ((speed % 10) / 10) * 6000);
    document.getElementById('gearValue').textContent = currentGear;
    document.getElementById('rpmBarFill').style.width = (rpm / 7000 * 100) + '%';
}

function spawnEnemies(currentTime) {
    const baseSpawnRate = 1700 / difficulty;
    if (currentTime - lastEnemySpawn > baseSpawnRate) {
        let type = "standard";
        if (Math.random() > 0.82) type = "police";

        const enemy = makeEnemyCar(type);
        const laneIdx = Math.floor(Math.random() * NUMBER_OF_LANES);
        const laneX = -ROAD_WIDTH / 2 + LANE_WIDTH / 2 + (laneIdx * LANE_WIDTH);

        enemy.position.set(laneX, 0, playerCar.position.z - 120);
        enemy.speed = (14 + Math.random() * 8) * (slowTimer > 0 ? 0.5 : 1.0);

        scene.add(enemy);
        enemyCars.push(enemy);
        lastEnemySpawn = currentTime;
    }
}

function spawnCollectibles(currentTime) {
    if (currentTime - lastCollectibleSpawn > 2400) {
        const types = ['coin', 'coin', 'coin', 'shield', 'magnet', 'slow', 'nitro'];
        const chosenType = types[Math.floor(Math.random() * types.length)];

        const item = makeCollectible(chosenType);
        const laneIdx = Math.floor(Math.random() * NUMBER_OF_LANES);
        const laneX = -ROAD_WIDTH / 2 + LANE_WIDTH / 2 + (laneIdx * LANE_WIDTH);

        item.position.set(laneX, 0, playerCar.position.z - 100);
        scene.add(item);
        collectibles.push(item);
        lastCollectibleSpawn = currentTime;
    }
}

function spawnCheckpoints(currentTime) {
    if (currentTime - lastCheckpointSpawn > 8000) {
        const chk = makeCheckpointGate();
        chk.position.set(0, 0, playerCar.position.z - 160);
        scene.add(chk);
        checkpoints.push(chk);
        lastCheckpointSpawn = currentTime;
    }
}

function updateEnemies(deltaTime) {
    for (let i = enemyCars.length - 1; i >= 0; i--) {
        const enemy = enemyCars[i];
        const actualSpeed = slowTimer > 0 ? enemy.speed * 0.5 : enemy.speed;
        enemy.position.z += (actualSpeed + speed) * deltaTime;

        if (enemy.enemyType === "police") {
            const flash = Math.sin(gameTime * 16) > 0;
            if (enemy.sirenRed) enemy.sirenRed.intensity = flash ? 4 : 0;
            if (enemy.sirenBlue) enemy.sirenBlue.intensity = flash ? 0 : 4;
        }

        if (enemy.position.z > playerCar.position.z + 20) {
            enemiesAvoided++;

            const dist = Math.abs(enemy.position.x - playerCar.position.x);
            if (dist < 4.0) {
                showFloatingText("NEAR MISS! +400 PTS", "#ffea00");
                score += 400;
                playSound('coin');
            }

            scene.remove(enemy);
            enemyCars.splice(i, 1);
        }
    }
}

function updateCollectibles(deltaTime) {
    for (let i = collectibles.length - 1; i >= 0; i--) {
        const item = collectibles[i];
        item.rotation.y += deltaTime * 2;

        if (magnetTimer > 0 && item.collectibleType === 'coin') {
            if (playerCar.position.distanceTo(item.position) < 35) {
                item.position.lerp(playerCar.position, deltaTime * 6);
            }
        }

        if (item.position.z > playerCar.position.z + 20) {
            scene.remove(item);
            collectibles.splice(i, 1);
        }
    }
}

function updateCheckpoints(deltaTime) {
    for (let i = checkpoints.length - 1; i >= 0; i--) {
        const chk = checkpoints[i];
        if (chk.position.z > playerCar.position.z + 20) {
            scene.remove(chk);
            checkpoints.splice(i, 1);
        }
    }
}

function checkCollisions() {
    const playerBox = new THREE.Box3().setFromObject(playerCar);

    // Enemy Collisions
    for (let i = enemyCars.length - 1; i >= 0; i--) {
        const enemy = enemyCars[i];
        const enemyBox = new THREE.Box3().setFromObject(enemy);

        if (playerBox.intersectsBox(enemyBox)) {
            if (isNitroActive) {
                createSparks(enemy.position, 0xff0055, 30);
                scene.remove(enemy);
                enemyCars.splice(i, 1);
                showFloatingText("RAMPAGE! +500 PTS", "#ff0055");
                score += 500;
                playSound('crash');
            } else if (shieldActive) {
                shieldActive = false;
                updateShieldMesh();
                createSparks(playerCar.position, 0x00eaff, 30);
                scene.remove(enemy);
                enemyCars.splice(i, 1);
                showFloatingText("SHIELD BROKEN!", "#00eaff");
                playSound('crash');
            } else {
                createSparks(playerCar.position, 0xffaa00, 40);
                gameOver();
                return;
            }
        }
    }

    // Collectibles
    for (let i = collectibles.length - 1; i >= 0; i--) {
        const item = collectibles[i];
        if (playerBox.intersectsBox(new THREE.Box3().setFromObject(item))) {
            const type = item.collectibleType;
            if (type === 'coin') {
                coinCount++;
                score += 500;
                showFloatingText("+500 💎", "#ffea00");
                playSound('coin');
            } else if (type === 'shield') {
                shieldActive = true;
                updateShieldMesh();
                showFloatingText("SHIELD ACQUIRED!", "#00eaff");
            } else if (type === 'magnet') {
                magnetTimer = 10;
                showFloatingText("MAGNET ACTIVE!", "#ff00ff");
            } else if (type === 'slow') {
                slowTimer = 8;
                showFloatingText("TIME WARP!", "#ffea00");
            } else if (type === 'nitro') {
                nitroFuel = 100;
                showFloatingText("NITRO REFILLED!", "#ff3300");
            }
            scene.remove(item);
            collectibles.splice(i, 1);
        }
    }

    // Time Attack Checkpoints
    for (let i = checkpoints.length - 1; i >= 0; i--) {
        const chk = checkpoints[i];
        if (playerBox.intersectsBox(new THREE.Box3().setFromObject(chk))) {
            timeAttackRemaining += 10;
            score += 1000;
            showFloatingText("CHECKPOINT! +10s", "#00ff66");
            playSound('coin');
            scene.remove(chk);
            checkpoints.splice(i, 1);
        }
    }
}

// Particle System
function createSparks(position, colorHex, count = 20) {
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
    scene.add(group);
    activeParticles.push({ group, life: 1.0 });
}

function updateParticles(deltaTime) {
    for (let i = activeParticles.length - 1; i >= 0; i--) {
        const pObj = activeParticles[i];
        pObj.life -= deltaTime * 2;
        pObj.group.children.forEach(p => {
            p.position.addScaledVector(p.velocity, deltaTime);
            p.velocity.y -= 9.8 * deltaTime;
        });

        if (pObj.life <= 0) {
            scene.remove(pObj.group);
            activeParticles.splice(i, 1);
        }
    }
}

// Interactive 2D Minimap Radar
function renderMinimap() {
    const canvas = document.getElementById('minimapCanvas');
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;

    ctx.clearRect(0, 0, w, h);

    // Draw Radar Background & Grid Lines
    ctx.strokeStyle = "rgba(0, 234, 255, 0.2)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, w / 2 - 2, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(w / 2, 0); ctx.lineTo(w / 2, h);
    ctx.moveTo(0, h / 2); ctx.lineTo(w, h / 2);
    ctx.stroke();

    // Player Pin (Green triangle at center)
    ctx.fillStyle = "#00ff66";
    ctx.beginPath();
    ctx.arc(w / 2, h * 0.7, 4, 0, Math.PI * 2);
    ctx.fill();

    // Draw Traffic Cars (Red dots relative to player)
    const scale = 0.8;
    enemyCars.forEach(enemy => {
        const relX = (enemy.position.x - playerCar.position.x) * scale;
        const relZ = (enemy.position.z - playerCar.position.z) * scale;

        const mapX = w / 2 + relX;
        const mapY = h * 0.7 + relZ;

        if (mapX >= 0 && mapX <= w && mapY >= 0 && mapY <= h) {
            ctx.fillStyle = enemy.enemyType === "police" ? "#ff0055" : "#ff3300";
            ctx.beginPath();
            ctx.arc(mapX, mapY, 3, 0, Math.PI * 2);
            ctx.fill();
        }
    });

    // Draw Collectibles (Yellow dots)
    collectibles.forEach(item => {
        const relX = (item.position.x - playerCar.position.x) * scale;
        const relZ = (item.position.z - playerCar.position.z) * scale;

        const mapX = w / 2 + relX;
        const mapY = h * 0.7 + relZ;

        if (mapX >= 0 && mapX <= w && mapY >= 0 && mapY <= h) {
            ctx.fillStyle = "#ffea00";
            ctx.beginPath();
            ctx.arc(mapX, mapY, 2.5, 0, Math.PI * 2);
            ctx.fill();
        }
    });
}

function updateCamera(deltaTime) {
    const targetX = playerCar.position.x * 0.4;
    const targetZ = playerCar.position.z + 16;

    camera.position.x += (targetX - camera.position.x) * 0.1;
    camera.position.z += (targetZ - camera.position.z) * 0.1;

    targetFOV = isNitroActive ? BASE_FOV + 18 : BASE_FOV;
    camera.fov += (targetFOV - camera.fov) * 0.1;
    camera.updateProjectionMatrix();
}

function updateRoadAndGrass() {
    const playerAbsZ = playerCar.position.z;
    const resetDistance = 1000;
    const roadZ = Math.round(playerAbsZ / resetDistance) * resetDistance;

    road.position.z = roadZ;
    leftGrass.position.z = roadZ;
    rightGrass.position.z = roadZ;

    if (road.nextSegment) road.nextSegment.position.z = roadZ + resetDistance;
    if (leftGrass.nextSegment) leftGrass.nextSegment.position.z = roadZ + resetDistance;
    if (rightGrass.nextSegment) rightGrass.nextSegment.position.z = roadZ + resetDistance;
}

function showFloatingText(text, color = "#ffea00") {
    const container = document.getElementById('floatingTextContainer');
    const el = document.createElement('div');
    el.className = 'floating-text';
    el.textContent = text;
    el.style.color = color;
    container.appendChild(el);

    setTimeout(() => el.remove(), 1300);
}

function updateHUD() {
    document.getElementById('score').textContent = Math.floor(score);
    document.getElementById('driftScore').textContent = Math.floor(driftScore);
    document.getElementById('speedValue').textContent = Math.floor(speed * 4);
    document.getElementById('time').textContent = gameMode === 'timeattack' ? Math.max(0, Math.floor(timeAttackRemaining)) : Math.floor(gameTime);
    document.getElementById('coinCount').textContent = '💎 ' + coinCount;
}

function gameOver() {
    gameRunning = false;
    playSound('crash');

    const totalScore = Math.floor(score + driftScore);
    if (totalScore > highScore) {
        highScore = totalScore;
        localStorage.setItem('turbo_overdrive_highscore', highScore);
    }
    localStorage.setItem('turbo_overdrive_coins', coinCount);

    // Calculate Grade Rank
    let rank = 'RANK B';
    if (totalScore > 15000) rank = 'RANK S+';
    else if (totalScore > 8000) rank = 'RANK S';
    else if (totalScore > 4000) rank = 'RANK A';

    document.getElementById('gradeBadge').textContent = rank;
    document.getElementById('finalScore').textContent = totalScore;
    document.getElementById('finalHighScore').textContent = highScore;
    document.getElementById('finalTime').textContent = Math.floor(gameTime);
    document.getElementById('finalDrift').textContent = Math.floor(maxDriftScore);
    document.getElementById('finalCoins').textContent = coinCount;
    document.getElementById('finalAvoided').textContent = enemiesAvoided;

    document.getElementById('gameOver').style.display = 'flex';
}

window.addEventListener('load', init);
