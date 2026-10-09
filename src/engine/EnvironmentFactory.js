import * as THREE from 'three';

export const TRACK_PROFILES = {
  cyber: { clearColor: 0x070b19, fogColor: 0x070b19, roadColor: 0x0f172a, sideColor: 0x020617, lineColor: 0x00eaff },
  sunset: { clearColor: 0x451a03, fogColor: 0x7c2d12, roadColor: 0x262626, sideColor: 0x15803d, lineColor: 0xffea00 },
  snow: { clearColor: 0x0f172a, fogColor: 0x38bdf8, roadColor: 0x334155, sideColor: 0xe2e8f0, lineColor: 0xffffff },
  volcano: { clearColor: 0x270707, fogColor: 0x7f1d1d, roadColor: 0x18181b, sideColor: 0x450a0a, lineColor: 0xff3300 }
};

export function createSceneryObject(theme) {
  const group = new THREE.Group();

  if (theme === 'cyber') {
    const height = 20 + Math.random() * 30;
    const bldgGeo = new THREE.BoxGeometry(8, height, 8);
    const bldgMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2, metalness: 0.8 });
    const bldg = new THREE.Mesh(bldgGeo, bldgMat);
    bldg.position.y = height / 2;
    bldg.castShadow = true;
    group.add(bldg);

    const neonGeo = new THREE.BoxGeometry(8.2, 2, 8.2);
    const neonMat = new THREE.MeshBasicMaterial({ color: Math.random() > 0.5 ? 0x00eaff : 0xff0055 });
    const neon = new THREE.Mesh(neonGeo, neonMat);
    neon.position.y = height * (0.6 + Math.random() * 0.3);
    group.add(neon);
  } else if (theme === 'sunset') {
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
    const rockGeo = new THREE.DodecahedronGeometry(3 + Math.random() * 2);
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.9 });
    const rock = new THREE.Mesh(rockGeo, rockMat);
    rock.position.y = 2;
    group.add(rock);
  }

  return group;
}

export function createCollectibleItem(type) {
  const itemGroup = new THREE.Group();
  itemGroup.collectibleType = type;

  if (type === 'coin') {
    const coin = new THREE.Mesh(
      new THREE.OctahedronGeometry(1.0, 0),
      new THREE.MeshStandardMaterial({ color: 0xffea00, emissive: 0xffaa00, metalness: 0.9 })
    );
    coin.position.y = 1.2;
    itemGroup.add(coin);
  } else if (type === 'shield') {
    const sphere = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.2, 1),
      new THREE.MeshBasicMaterial({ color: 0x00eaff, wireframe: true })
    );
    sphere.position.y = 1.5;
    itemGroup.add(sphere);
  } else if (type === 'magnet') {
    const magnet = new THREE.Mesh(
      new THREE.TorusGeometry(1.0, 0.3, 8, 16),
      new THREE.MeshStandardMaterial({ color: 0xff00ff, emissive: 0x880088 })
    );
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
    const bottle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.6, 0.6, 2.0, 12),
      new THREE.MeshStandardMaterial({ color: 0xff3300, emissive: 0x881100 })
    );
    bottle.position.y = 1.5;
    itemGroup.add(bottle);
  }

  const halo = new THREE.PointLight(
    type === 'shield' ? 0x00eaff : (type === 'magnet' ? 0xff00ff : 0xffea00),
    1.5,
    8
  );
  halo.position.y = 1.5;
  itemGroup.add(halo);

  return itemGroup;
}
