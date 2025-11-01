

// Game state (scene objects and runtime variables)
let scene, camera, renderer, playerCar, road, leftGrass, rightGrass;
let enemyCars = [];
let trees = [];
let clouds = [];
let grassPatches = [];
let potholes = [];  // Array to store potholes
let gameRunning = false; // is the main loop active?
let score = 0;
let enemiesAvoided = 0; // count of enemy cars the player has successfully avoided
let collisionsEnabled = true; // toggle for collision detection
let speed = 0; // current forward speed (world units per second)
let gameTime = 0; // total elapsed game time in seconds
let lastTime = 0; // timestamp of previous frame
let difficulty = 1; // scaled over time to increase spawn rate/speed
let lastEnemySpawn = 0; // timestamp last enemy spawn
let dayNightCycle = 0; // tracks day/night animation progress

// Controls (tracks key pressed state)
const keys = {};

// Audio context for sound effects (may be unavailable in some browsers)
let audioContext;
let engineSound, crashSound;

// Game constants (tweak to adjust gameplay)
const NUMBER_OF_LANES = 3; // Change this single value to modify number of lanes
const LANE_WIDTH = 10; // Width of each lane
const ROAD_WIDTH = LANE_WIDTH * NUMBER_OF_LANES; // Road width adapts to number of lanes
const CAR_SPEED_MAX = 30; // max forward speed
const ENEMY_BASE_SPEED = 15; // base speed for enemies

// Initialize the game
function init() {
    // Create scene
    scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x87CEEB, 50, 200);

    // Create camera
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 8, 15);
    camera.lookAt(0, 0, 0);

    // Create renderer
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x87CEEB);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    document.getElementById('gameContainer').appendChild(renderer.domElement);

    // Create lighting
    setupLighting();

    // Create road
    createRoad();

    // Create player car
    createPlayerCar();

    // Create initial trees
    createTrees();

    // Initialize audio
    initAudio();

    // Setup event listeners
    setupEventListeners();

    // Start game
    startGame();
}

function setupLighting() {
    // Ambient light
    const ambientLight = new THREE.AmbientLight(0x404040, 0.3);
    scene.add(ambientLight);

    // Directional light (sun)
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(50, 50, 0);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    directionalLight.shadow.camera.near = 0.5;
    directionalLight.shadow.camera.far = 500;
    directionalLight.shadow.camera.left = -50;
    directionalLight.shadow.camera.right = 50;
    directionalLight.shadow.camera.top = 50;
    directionalLight.shadow.camera.bottom = -50;
    scene.add(directionalLight);
}

function createRoad() {
    // Road surface
    const roadGeometry = new THREE.PlaneGeometry(ROAD_WIDTH, 1000);
    const roadMaterial = new THREE.MeshLambertMaterial({ color: 0x333333 });
    road = new THREE.Mesh(roadGeometry, roadMaterial);
    road.rotation.x = -Math.PI / 2;
    road.receiveShadow = true;
    scene.add(road);

    // Create next road segment
    const nextRoad = road.clone();
    nextRoad.position.z = 1000; // Position it ahead
    scene.add(nextRoad);
    road.nextSegment = nextRoad;

    // Grass on sides
    const grassGeometry = new THREE.PlaneGeometry(100, 1000);
    const grassMaterial = new THREE.MeshLambertMaterial({ color: 0x228B22 });

    leftGrass = new THREE.Mesh(grassGeometry, grassMaterial);
    leftGrass.rotation.x = -Math.PI / 2;
    leftGrass.position.x = -ROAD_WIDTH / 2 - 50;
    leftGrass.receiveShadow = true;
    scene.add(leftGrass);

    // Create next left grass segment
    const nextLeftGrass = leftGrass.clone();
    nextLeftGrass.position.z = 1000; // Position it ahead
    scene.add(nextLeftGrass);
    leftGrass.nextSegment = nextLeftGrass;

    rightGrass = new THREE.Mesh(grassGeometry, grassMaterial);
    rightGrass.rotation.x = -Math.PI / 2;
    rightGrass.position.x = ROAD_WIDTH / 2 + 50;
    rightGrass.receiveShadow = true;
    scene.add(rightGrass);

    // Create next right grass segment
    const nextRightGrass = rightGrass.clone();
    nextRightGrass.position.z = 1000; // Position it ahead
    scene.add(nextRightGrass);
    rightGrass.nextSegment = nextRightGrass;

    // Road markings
    const lineGeometry = new THREE.PlaneGeometry(0.2, 1000);
    const lineMaterial = new THREE.MeshLambertMaterial({ color: 0xffffff });

    // Create lane dividers dynamically based on number of lanes
    const numDividers = NUMBER_OF_LANES - 1; // One less divider than lanes
    for (let i = 0; i < numDividers; i++) {
        const laneLine = new THREE.Mesh(lineGeometry, lineMaterial);
        laneLine.rotation.x = -Math.PI / 2;
        // Position lines evenly across road width, starting from leftmost division
        const xPos = -ROAD_WIDTH/2 + LANE_WIDTH * (i + 1);
        laneLine.position.x = xPos;
        laneLine.position.y = 0.01;
        scene.add(laneLine);
    }
}

function makePlayerCar() {
    const carGroup = new THREE.Group();

    // Car body
    const bodyGeometry = new THREE.BoxGeometry(3, 1.5, 6);
    const bodyMaterial = new THREE.MeshLambertMaterial({ color: 0x0066ff });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.position.y = 1;
    body.castShadow = true;
    carGroup.add(body);

    // Car roof
    const roofGeometry = new THREE.BoxGeometry(2.5, 1, 3);
    const roofMaterial = new THREE.MeshLambertMaterial({ color: 0x004499 });
    const roof = new THREE.Mesh(roofGeometry, roofMaterial);
    roof.position.y = 2;
    roof.castShadow = true;
    carGroup.add(roof);

    // Wheels
    const wheelGeometry = new THREE.CylinderGeometry(0.8, 0.8, 0.3);
    const wheelMaterial = new THREE.MeshLambertMaterial({ color: 0x222222 });

    const wheelPositions = [
        [-1.8, 0.5, 2.5],
        [1.8, 0.5, 2.5],
        [-1.8, 0.5, -2.5],
        [1.8, 0.5, -2.5]
    ];

    carGroup.wheels = [];
    wheelPositions.forEach(pos => {
        const wheel = new THREE.Mesh(wheelGeometry, wheelMaterial);
        wheel.position.set(pos[0], pos[1], pos[2]);
        wheel.rotation.z = Math.PI / 2;
        wheel.castShadow = true;
        carGroup.add(wheel);
        carGroup.wheels.push(wheel);
    });

    // Headlights (front)
    const headlightGeometry = new THREE.SphereGeometry(0.3);
    const headlightMaterial = new THREE.MeshLambertMaterial({
        color: 0xffffaa,
        emissive: 0x444422
    });

    const leftHeadlight = new THREE.Mesh(headlightGeometry, headlightMaterial);
    leftHeadlight.position.set(-1, 1.2, 3.2);
    carGroup.add(leftHeadlight);

    const rightHeadlight = new THREE.Mesh(headlightGeometry, headlightMaterial);
    rightHeadlight.position.set(1, 1.2, 3.2);
    carGroup.add(rightHeadlight);

    // Taillights (rear) - make them red and slightly emissive so they glow
    const taillightGeometry = new THREE.SphereGeometry(0.25);
    const taillightMaterial = new THREE.MeshLambertMaterial({
        color: 0xff0000,
        emissive: 0x440000
    });

    const leftTaillight = new THREE.Mesh(taillightGeometry, taillightMaterial);
    leftTaillight.position.set(-1, 1.0, 3.2);
    carGroup.add(leftTaillight);

    const rightTaillight = new THREE.Mesh(taillightGeometry, taillightMaterial);
    rightTaillight.position.set(1, 1.0, 3.2);
    carGroup.add(rightTaillight);

    return carGroup;
}

function makeEnemyCar() {
    const carGroup = new THREE.Group();

    // Random car color
    const colors = [0xff4444, 0x44ff44, 0xffff44, 0xff44ff, 0x44ffff];
    const color = colors[Math.floor(Math.random() * colors.length)];

    // Car body
    const bodyGeometry = new THREE.BoxGeometry(3, 1.5, 6);
    const bodyMaterial = new THREE.MeshLambertMaterial({ color: color });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.position.y = 1;
    body.castShadow = true;
    carGroup.add(body);

    // Car roof
    const roofGeometry = new THREE.BoxGeometry(2.5, 1, 3);
    const roofMaterial = new THREE.MeshLambertMaterial({
        color: new THREE.Color(color).multiplyScalar(0.7)
    });
    const roof = new THREE.Mesh(roofGeometry, roofMaterial);
    roof.position.y = 2;
    roof.castShadow = true;
    carGroup.add(roof);

   


    // Wheels
    const wheelGeometry = new THREE.CylinderGeometry(0.8, 0.8, 0.3);
    const wheelMaterial = new THREE.MeshLambertMaterial({ color: 0x222222 });

    const wheelPositions = [
        [-1.8, 0.5, 2.5],
        [1.8, 0.5, 2.5],
        [-1.8, 0.5, -2.5],
        [1.8, 0.5, -2.5]
    ];
    carGroup.wheels = [];
    wheelPositions.forEach(pos => {
        const wheel = new THREE.Mesh(wheelGeometry, wheelMaterial);
        wheel.position.set(pos[0], pos[1], pos[2]);
        wheel.rotation.z = Math.PI / 2;
        wheel.castShadow = true;
        carGroup.add(wheel);
        carGroup.wheels.push(wheel);
    });

            // Headlights (front)
        const headlightGeometry = new THREE.SphereGeometry(0.3);
        const headlightMaterial = new THREE.MeshLambertMaterial({
                color: 0xffffaa,
                emissive: 0x444422
        });
        const leftHeadlight = new THREE.Mesh(headlightGeometry, headlightMaterial);
        leftHeadlight.position.set(-1, 1.2, 3.2);
        carGroup.add(leftHeadlight);

        const rightHeadlight = new THREE.Mesh(headlightGeometry, headlightMaterial);
        rightHeadlight.position.set(1, 1.2, 3.2);
        carGroup.add(rightHeadlight);

        // Taillights (rear) - red and emissive so they show up at night
        const taillightGeometry = new THREE.SphereGeometry(0.25);
        const taillightMaterial = new THREE.MeshLambertMaterial({
                color: 0xff0000,
                emissive: 0x440000
        });

        const leftTaillight = new THREE.Mesh(taillightGeometry, taillightMaterial);
        leftTaillight.position.set(-1, 1.0, -3.2);
        carGroup.add(leftTaillight);

        const rightTaillight = new THREE.Mesh(taillightGeometry, taillightMaterial);
        rightTaillight.position.set(1, 1.0, -3.2);
        carGroup.add(rightTaillight);

    return carGroup;
}

function makeTree() {
    const treeGroup = new THREE.Group();

    // Tree trunk
    const trunkHeight = 3 + Math.random() * 2;
    const trunkGeometry = new THREE.CylinderGeometry(0.3, 0.4, trunkHeight);
    const trunkMaterial = new THREE.MeshLambertMaterial({ color: 0x8B4513 });
    const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
    trunk.position.y = trunkHeight / 2;
    trunk.castShadow = true;
    treeGroup.add(trunk);

    // Tree leaves
    const leavesGeometry = new THREE.SphereGeometry(2 + Math.random() * 1);
    const leafColors = [0x228B22, 0x32CD32, 0x006400];
    const leavesColor = leafColors[Math.floor(Math.random() * leafColors.length)];
    const leavesMaterial = new THREE.MeshLambertMaterial({ color: leavesColor });
    const leaves = new THREE.Mesh(leavesGeometry, leavesMaterial);
    leaves.position.y = trunkHeight + 1;
    leaves.castShadow = true;
    treeGroup.add(leaves);

    return treeGroup;
}

function makeCloud() {
    const cloudGroup = new THREE.Group();

    // Create multiple spheres for fluffy cloud effect
    const cloudParts = 3 + Math.floor(Math.random() * 4);

    for (let i = 0; i < cloudParts; i++) {
        const cloudGeometry = new THREE.SphereGeometry(
            2 + Math.random() * 3,
            8,
            6
        );
        const cloudMaterial = new THREE.MeshLambertMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.8
        });

        const cloudPart = new THREE.Mesh(cloudGeometry, cloudMaterial);
        cloudPart.position.x = (Math.random() - 0.5) * 8;
        cloudPart.position.y = (Math.random() - 0.5) * 2;
        cloudPart.position.z = (Math.random() - 0.5) * 6;

        cloudGroup.add(cloudPart);
    }

    return cloudGroup;
}

function makePothole() {
    const potholeGroup = new THREE.Group();

    // Create the main pothole crater
    const potholeGeometry = new THREE.CircleGeometry(1 + Math.random() * 0.5, 32);
    const potholeMaterial = new THREE.MeshLambertMaterial({ 
        color: 0x1a1a1a,
        side: THREE.DoubleSide
    });
    const pothole = new THREE.Mesh(potholeGeometry, potholeMaterial);
    pothole.rotation.x = -Math.PI / 2;
    pothole.position.y = 0.01; // Slightly above road to prevent z-fighting

    potholeGroup.add(pothole);

    // Add a darker ring around the pothole for depth effect
    const rimGeometry = new THREE.RingGeometry(0.8, 1.2, 32);
    const rimMaterial = new THREE.MeshLambertMaterial({ 
        color: 0x0a0a0a,
        side: THREE.DoubleSide
    });
    const rim = new THREE.Mesh(rimGeometry, rimMaterial);
    rim.rotation.x = -Math.PI / 2;
    rim.position.y = 0.02;
    potholeGroup.add(rim);

    return potholeGroup;
}

function makeGrassPatch() {
    const grassGroup = new THREE.Group();

    // Create multiple grass blades
    const grassCount = 5 + Math.floor(Math.random() * 10);

    for (let i = 0; i < grassCount; i++) {
        const grassGeometry = new THREE.ConeGeometry(0.1, 0.5 + Math.random() * 0.5);
        const grassColors = [0x228B22, 0x32CD32, 0x006400, 0x90EE90];
        const grassColor = grassColors[Math.floor(Math.random() * grassColors.length)];
        const grassMaterial = new THREE.MeshLambertMaterial({ color: grassColor });

        const grassBlade = new THREE.Mesh(grassGeometry, grassMaterial);
        grassBlade.position.x = (Math.random() - 0.5) * 2;
        grassBlade.position.z = (Math.random() - 0.5) * 2;
        grassBlade.position.y = grassBlade.geometry.parameters.height / 2;

        // Slight random rotation for natural look
        grassBlade.rotation.z = (Math.random() - 0.5) * 0.3;

        grassGroup.add(grassBlade);
    }

    return grassGroup;
}

function createPlayerCar() {
    playerCar = makePlayerCar();
    playerCar.position.set(0, 0, 10);
    scene.add(playerCar);
}

function createTrees() {
    // Create trees on both sides of the road
    for (let z = -100; z < 100; z += 5 + Math.random() * 10) {
        // Left side trees
        const leftTree = makeTree();
        leftTree.position.set(
            -ROAD_WIDTH / 2 - 5 - Math.random() * 10,
            0,
            z
        );
        scene.add(leftTree);
        trees.push(leftTree);

        // Right side trees
        const rightTree = makeTree();
        rightTree.position.set(
            ROAD_WIDTH / 2 + 5 + Math.random() * 10,
            0,
            z
        );
        scene.add(rightTree);
        trees.push(rightTree);
    }
}

function initAudio() {
    try {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();

        // Create engine sound (simple oscillator)
        const createEngineSound = () => {
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);

            oscillator.frequency.setValueAtTime(100 + speed * 2, audioContext.currentTime);
            gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);

            oscillator.start();
            oscillator.stop(audioContext.currentTime + 0.1);
        };

        // Create crash sound
        const createCrashSound = () => {
            const buffer = audioContext.createBuffer(1, audioContext.sampleRate * 0.5, audioContext.sampleRate);
            const data = buffer.getChannelData(0);

            for (let i = 0; i < data.length; i++) {
                data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (audioContext.sampleRate * 0.1));
            }

            const source = audioContext.createBufferSource();
            const gainNode = audioContext.createGain();

            source.buffer = buffer;
            source.connect(gainNode);
            gainNode.connect(audioContext.destination);

            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
            source.start();
        };

        engineSound = createEngineSound;
        crashSound = createCrashSound;
    } catch (e) {
        console.log('Audio not supported');
        engineSound = () => { };
        crashSound = () => { };
    }
}

function setupEventListeners() {
    // Keyboard events
    document.addEventListener('keydown', (e) => {
        keys[e.code] = true;
    });

    document.addEventListener('keyup', (e) => {
        keys[e.code] = false;
    });

    // Restart button
    document.getElementById('restartBtn').addEventListener('click', restartGame);

    // Window resize
    window.addEventListener('resize', onWindowResize);
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

function spawnPotholes() {
    // Create potholes every 100 units of road
    const spawnInterval = 100;
    const playerZ = Math.floor(playerCar.position.z);
    const spawnZ = playerZ - spawnInterval;

    // Check if we need to spawn new potholes
    if (potholes.length === 0 || potholes[potholes.length - 1].position.z > spawnZ + 50) {
        // Create 2-4 potholes per section
        const numPotholes = 2 + Math.floor(Math.random() * 3);
        
        for (let i = 0; i < numPotholes; i++) {
            const pothole = makePothole();
            
            // Random position within the road width
            const x = (Math.random() - 0.5) * (ROAD_WIDTH - 4); // Keep away from edges
            const z = spawnZ - Math.random() * spawnInterval;
            
            pothole.position.set(x, 0, z);
            scene.add(pothole);
            potholes.push(pothole);
        }
    }

    // Remove potholes that are too far behind
    for (let i = potholes.length - 1; i >= 0; i--) {
        if (potholes[i].position.z > playerCar.position.z + 50) {
            scene.remove(potholes[i]);
            potholes.splice(i, 1);
        }
    }
}

function startGame() {
    gameRunning = true;
    score = 0;
    enemiesAvoided = 0;
    speed = 0;
    gameTime = 0;
    difficulty = 1;
    lastEnemySpawn = 0;
    dayNightCycle = 0;
    collisionsEnabled = true; // Enable collisions when game starts

    // Reset player position
    playerCar.position.set(0, 0, 10);

    // Clear enemies
    enemyCars.forEach(car => scene.remove(car));
    enemyCars = [];
    
    // Clear potholes
    potholes.forEach(pothole => scene.remove(pothole));
    potholes = [];

    // Hide game over screen
    document.getElementById('gameOver').style.display = 'none';

    // Start game loop
    lastTime = Date.now();
    gameLoop();
}

function restartGame() {
    startGame();
}

function gameLoop() {
    if (!gameRunning) return;

    const currentTime = Date.now();
    const deltaTime = (currentTime - lastTime) / 1000;
    lastTime = currentTime;

    gameTime += deltaTime;

    // Update difficulty
    difficulty = 1 + gameTime / 30;

    // Update day-night cycle
    dayNightCycle += deltaTime * 0.1;
    updateDayNightCycle();

    // Spawn and update potholes
    spawnPotholes();

    // Handle input
    handleInput(deltaTime);

    // Update player car
    updatePlayerCar(deltaTime);

    // Spawn enemies
    spawnEnemies(currentTime);

    // Update enemies
    updateEnemies(deltaTime);

    // Check collisions
    checkCollisions();

    // Update camera
    updateCamera();

    // Update road and grass
    updateRoadAndGrass(deltaTime);

    // Update HUD
    updateHUD();

    // Update score
    score += speed * deltaTime * 0.1;

    // Render
    renderer.render(scene, camera);

    requestAnimationFrame(gameLoop);
}

function handleInput(deltaTime) {
    const acceleration = 50;
    const steering = 20;

    // Acceleration/Braking
    if (keys['KeyW'] || keys['ArrowUp']) {
        speed = Math.min(speed + acceleration * deltaTime, CAR_SPEED_MAX);
    } else if (keys['KeyS'] || keys['ArrowDown']) {
        speed = Math.max(speed - acceleration * deltaTime, -10);
    } else {
        // Natural deceleration
        speed = Math.max(speed - acceleration * 0.5 * deltaTime, 0);
    }

    // Steering
    const CAR_MARGIN = 3; // Space to keep from edge of road
    if (keys['KeyA'] || keys['ArrowLeft']) {
        playerCar.position.x = Math.max(
            playerCar.position.x - steering * deltaTime,
            -ROAD_WIDTH / 2 + CAR_MARGIN
        );
    }
    if (keys['KeyD'] || keys['ArrowRight']) {
        playerCar.position.x = Math.min(
            playerCar.position.x + steering * deltaTime,
            ROAD_WIDTH / 2 - CAR_MARGIN
        );
    }
}

function updatePlayerCar(deltaTime) {
    // Move forward
    playerCar.position.z -= speed * deltaTime;

    // Rotate wheels
    if (playerCar.wheels) {
        const wheelRotation = speed * deltaTime * 0.5;
        playerCar.wheels.forEach(wheel => {
            wheel.rotation.x -= wheelRotation;
        });
    }

    // Play engine sound
    if (speed > 1 && Math.random() < 0.1) {
        engineSound();
    }
}

function spawnEnemies(currentTime) {
    const spawnRate = 2000 / difficulty; // Spawn every 2 seconds, faster with difficulty

    if (currentTime - lastEnemySpawn > spawnRate) {
        const enemyCar = makeEnemyCar();

        // Calculate lane positions dynamically based on NUMBER_OF_LANES
        const laneIndex = Math.floor(Math.random() * NUMBER_OF_LANES);
        // Convert lane index to x-position (-ROAD_WIDTH/2 to +ROAD_WIDTH/2)
        const lane = -ROAD_WIDTH/2 + LANE_WIDTH/2 + (laneIndex * LANE_WIDTH);

        enemyCar.position.set(lane, 0, playerCar.position.z - 50);
        enemyCar.speed = ENEMY_BASE_SPEED * difficulty;

        scene.add(enemyCar);
        enemyCars.push(enemyCar);

        lastEnemySpawn = currentTime;
    }
}

function updateEnemies(deltaTime) {
    for (let i = enemyCars.length - 1; i >= 0; i--) {
        const enemy = enemyCars[i];

        // Move enemy forward (relative to world)
        enemy.position.z += (enemy.speed + speed) * deltaTime;

        // Rotate wheels
        if (enemy.wheels) {
            const wheelRotation = enemy.speed * deltaTime * 0.5;
            enemy.wheels.forEach(wheel => {
                wheel.rotation.x += wheelRotation;
            });
        }

        // Remove if too far behind (enemy passed the player)
        if (enemy.position.z > playerCar.position.z + 30) {
            // Player successfully avoided this enemy — award points and count it
            enemiesAvoided += 1;
            // Points scale with difficulty; adjust basePoints as desired
            const basePoints = 10;
            const awarded = Math.floor(basePoints * difficulty);
            score += awarded;

            // Update HUD immediately (game loop will also update it each frame)
            const avoidedEl = document.getElementById('enemiesAvoided');
            if (avoidedEl) avoidedEl.textContent = enemiesAvoided;

            // Remove enemy from scene and array
            scene.remove(enemy);
            enemyCars.splice(i, 1);
        }
    }
}

function checkCollisions() {
    // Skip collision detection if disabled
    if (!collisionsEnabled) return;

    const playerBox = new THREE.Box3().setFromObject(playerCar);

    // Check collisions with enemy cars
    for (const enemy of enemyCars) {
        const enemyBox = new THREE.Box3().setFromObject(enemy);

        if (playerBox.intersectsBox(enemyBox)) {
            // Collision detected!
            gameOver();
            createCollisionEffect(playerCar.position);
            break;
        }
    }

    // Check collisions with potholes
    for (const pothole of potholes) {
        const potholeBox = new THREE.Box3().setFromObject(pothole);

        if (playerBox.intersectsBox(potholeBox)) {
            // Slow down the car when hitting a pothole
            speed = Math.max(0, speed - 10);
            // Create a small bounce effect
            playerCar.position.y = 1;
            setTimeout(() => {
                playerCar.position.y = 0;
            }, 200);
            // Play collision sound at lower volume
            if (crashSound) {
                const origCrashSound = crashSound;
                crashSound = () => {
                    const context = audioContext;
                    if (context) {
                        const gainNode = context.createGain();
                        gainNode.gain.setValueAtTime(0.1, context.currentTime); // Reduced volume
                        origCrashSound();
                    }
                };
                crashSound();
                crashSound = origCrashSound;
            }
        }
    }
}

function createCollisionEffect(position) {
    // Create spark particles
    const particleCount = 20;
    const particles = new THREE.Group();

    for (let i = 0; i < particleCount; i++) {
        const particleGeometry = new THREE.SphereGeometry(0.1);
        const particleMaterial = new THREE.MeshBasicMaterial({
            color: 0xffaa00,
            emissive: 0xff4400
        });
        const particle = new THREE.Mesh(particleGeometry, particleMaterial);

        particle.position.copy(position);
        particle.velocity = new THREE.Vector3(
            (Math.random() - 0.5) * 10,
            Math.random() * 5,
            (Math.random() - 0.5) * 10
        );

        particles.add(particle);
    }

    scene.add(particles);

    // Animate particles
    let particleTime = 0;
    const animateParticles = () => {
        particleTime += 0.016;

        particles.children.forEach(particle => {
            particle.position.add(particle.velocity.clone().multiplyScalar(0.016));
            particle.velocity.y -= 9.8 * 0.016; // Gravity
            particle.material.opacity = Math.max(0, 1 - particleTime * 2);
        });

        if (particleTime < 1) {
            requestAnimationFrame(animateParticles);
        } else {
            scene.remove(particles);
        }
    };

    animateParticles();
}

function updateCamera() {
    // Follow player car with smooth movement
    const targetX = playerCar.position.x;
    const targetZ = playerCar.position.z + 15;

    camera.position.x += (targetX - camera.position.x) * 0.1;
    camera.position.z += (targetZ - camera.position.z) * 0.1;
}

function updateDayNightCycle() {
    const cyclePosition = (Math.sin(dayNightCycle) + 1) / 2; // 0 to 1

    // Sky color transition
    const dayColor = new THREE.Color(0x87CEEB);
    const nightColor = new THREE.Color(0x191970);
    const currentSkyColor = dayColor.clone().lerp(nightColor, 1 - cyclePosition);

    renderer.setClearColor(currentSkyColor);
    scene.fog.color = currentSkyColor;

    // Light intensity
    const sunLight = scene.children.find(child => child instanceof THREE.DirectionalLight);
    if (sunLight) {
        sunLight.intensity = 0.3 + cyclePosition * 0.5;
    }
}

// --- UI UPDATE SECTION ---
function updateHUD() {
    document.getElementById('score').textContent = Math.floor(score);
    document.getElementById('speedValue').textContent = Math.floor(speed * 3.6); // Convert to km/h
    document.getElementById('time').textContent = Math.floor(gameTime);
    const avoidedEl = document.getElementById('enemiesAvoided');
    if (avoidedEl) avoidedEl.textContent = enemiesAvoided;
}

// --- DAY/NIGHT BUTTON LOGIC ---
let isNight = false;
document.getElementById('dayNightBtn').addEventListener('click', function () {
    isNight = !isNight;
    if (isNight) {
        // Night mode
        renderer.setClearColor(0x191970);
        scene.fog.color.set(0x191970);
        const sunLight = scene.children.find(child => child instanceof THREE.DirectionalLight);
        if (sunLight) sunLight.intensity = 0.3;
        this.textContent = "☀️";
    } else {
        // Day mode
        renderer.setClearColor(0x87CEEB);
        scene.fog.color.set(0x87CEEB);
        const sunLight = scene.children.find(child => child instanceof THREE.DirectionalLight);
        if (sunLight) sunLight.intensity = 0.8;
        this.textContent = "🌙";
    }
});

// --- SEASON BUTTON LOGIC ---
let season = "sunny"; // sunny, rainy
let rainDrops = [];

document.getElementById('seasonBtn').addEventListener('click', function () {
    if (season === "sunny") {
        season = "rainy";
        this.textContent = "☀️";
        setRain(true);
        // Change background for rainy
        renderer.setClearColor(0x4a6073); // bluish-grey
        scene.fog.color.set(0x4a6073);
    } else {
        season = "sunny";
        this.textContent = "🌦️";
        setRain(false);
        // Change background for sunny
        renderer.setClearColor(isNight ? 0x191970 : 0x87CEEB);
        scene.fog.color.set(isNight ? 0x191970 : 0x87CEEB);
    }
});

// --- RAIN EFFECT ---
function setRain(enable) {
    // Remove old drops
    rainDrops.forEach(drop => drop.remove());
    rainDrops = [];
    if (enable) {
        for (let i = 0; i < 60; i++) {
            const drop = document.createElement('div');
            drop.className = 'rain-drop';
            drop.style.left = Math.random() * 100 + 'vw';
            drop.style.animationDelay = (Math.random() * 0.7) + 's';
            document.body.appendChild(drop);
            rainDrops.push({
                el: drop,
                remove: () => drop.parentNode && drop.parentNode.removeChild(drop)
            });
        }
    }
}

// Optional: Remove rain on page unload
window.addEventListener('beforeunload', () => setRain(false));

function updateRoadAndGrass(deltaTime) {
    // Keep track of player's absolute position
    const playerAbsZ = playerCar.position.z;
    const resetDistance = 1000; // Length of road/grass

    // Calculate the position where road and grass should be
    const roadZ = Math.round(playerAbsZ / resetDistance) * resetDistance;
    
    // Position road and grass segments relative to player
    road.position.z = roadZ;
    leftGrass.position.z = roadZ;
    rightGrass.position.z = roadZ;

    // Create additional segments for seamless transition
    if (!road.nextSegment) {
        // Create next road segment
        const nextRoad = road.clone();
        nextRoad.position.z = roadZ + resetDistance;
        scene.add(nextRoad);
        road.nextSegment = nextRoad;

        // Create next grass segments
        const nextLeftGrass = leftGrass.clone();
        nextLeftGrass.position.z = roadZ + resetDistance;
        scene.add(nextLeftGrass);
        leftGrass.nextSegment = nextLeftGrass;

        const nextRightGrass = rightGrass.clone();
        nextRightGrass.position.z = roadZ + resetDistance;
        scene.add(nextRightGrass);
        rightGrass.nextSegment = nextRightGrass;
    }

    // Update next segment positions
    road.nextSegment.position.z = roadZ + resetDistance;
    leftGrass.nextSegment.position.z = roadZ + resetDistance;
    rightGrass.nextSegment.position.z = roadZ + resetDistance;
}

function gameOver() {
    gameRunning = false;

    // Play crash sound
    crashSound();

    // Show game over screen
    document.getElementById('finalScore').textContent = Math.floor(score);
    document.getElementById('finalTime').textContent = Math.floor(gameTime);
    document.getElementById('gameOver').style.display = 'block';
}

// Initialize game when page loads
window.addEventListener('load', init);
