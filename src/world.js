import * as THREE from 'three';

/**
 * Lightweight transparent WebGL depth layer overlaying the Hybrid Diorama Scroll World.
 * Renders subtle orbiting geometric wireframes, studio dust motes, and an architectural
 * framing ring driven by scroll progress and gentle pointer parallax.
 */
export function initWorldDepthLayer(canvas) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!canvas || reducedMotion) {
    return { setScroll() {}, destroy() {} };
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
  } catch {
    return { setScroll() {}, destroy() {} };
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0, 14);

  const rig = new THREE.Group();
  scene.add(rig);

  // Subtle architectural orbital rings matching the Swiss brand-guide geometry
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x0b0b0b,
    transparent: true,
    opacity: 0.08,
    wireframe: false,
  });

  const ringOuter = new THREE.Mesh(new THREE.TorusGeometry(6.8, 0.015, 6, 128), ringMat);
  ringOuter.rotation.set(Math.PI * 0.42, 0.18, 0);
  ringOuter.position.set(2.4, -0.3, -4);
  rig.add(ringOuter);

  const ringInner = new THREE.Mesh(
    new THREE.TorusGeometry(4.6, 0.012, 6, 96),
    ringMat.clone()
  );
  ringInner.material.opacity = 0.06;
  ringInner.rotation.set(-Math.PI * 0.36, -0.25, 0.2);
  ringInner.position.set(2.2, 0.1, -2.5);
  rig.add(ringInner);

  // Floating translucent polyhedral lens nodes (prism references)
  const prismGeo = new THREE.OctahedronGeometry(0.28, 0);
  const prismWireMat = new THREE.MeshBasicMaterial({
    color: 0x0b0b0b,
    wireframe: true,
    transparent: true,
    opacity: 0.12,
  });

  const prisms = [];
  const prismCoords = [
    [-5.8, 3.0, -3.5],
    [6.4, 2.8, -2.0],
    [5.2, -2.9, -1.6],
    [-4.2, -2.6, -4.5],
    [0.8, 3.6, -5.0],
  ];
  prismCoords.forEach(([x, y, z], i) => {
    const m = new THREE.Mesh(prismGeo, prismWireMat);
    m.position.set(x, y, z);
    const s = 0.65 + (i % 3) * 0.35;
    m.scale.setScalar(s);
    m.userData = { baseY: y, phase: i * 1.4 };
    rig.add(m);
    prisms.push(m);
  });

  // Minimal floating studio dust motes
  const count = 90;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 24;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 14;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 12 - 2;
  }
  const dotsGeo = new THREE.BufferGeometry();
  dotsGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const dotsMat = new THREE.PointsMaterial({
    color: 0x0b0b0b,
    size: 0.055,
    transparent: true,
    opacity: 0.18,
    sizeAttenuation: true,
  });
  const dots = new THREE.Points(dotsGeo, dotsMat);
  scene.add(dots);

  let targetScroll = 0;
  let currentScroll = 0;
  let pointerX = 0;
  let pointerY = 0;
  let smoothX = 0;
  let smoothY = 0;
  let rafId = 0;
  let active = true;

  const onPointerMove = (e) => {
    pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
    pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
  };
  const onResize = () => {
    if (!renderer) return;
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight, false);
  };

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('resize', onResize, { passive: true });

  const clock = new THREE.Clock();

  function tick() {
    if (!active) return;
    const t = clock.getElapsedTime();

    currentScroll += (targetScroll - currentScroll) * 0.08;
    smoothX += (pointerX - smoothX) * 0.05;
    smoothY += (pointerY - smoothY) * 0.05;

    // Gentle orbital camera travel synchronized with scroll progress
    rig.rotation.y = currentScroll * Math.PI * 0.9 + smoothX * 0.12;
    rig.rotation.x = smoothY * 0.08 + Math.sin(currentScroll * Math.PI * 2) * 0.08;
    ringOuter.rotation.z = t * 0.06 + currentScroll * 1.6;
    ringInner.rotation.z = -t * 0.08 - currentScroll * 1.2;

    prisms.forEach((p) => {
      p.rotation.x = t * 0.25 + p.userData.phase;
      p.rotation.y = t * 0.32 + p.userData.phase;
      p.position.y = p.userData.baseY + Math.sin(t * 0.8 + p.userData.phase) * 0.22;
    });

    dots.rotation.y = currentScroll * 0.5 + t * 0.015;
    dots.position.y = (currentScroll - 0.5) * -2.2;

    renderer.render(scene, camera);
    rafId = requestAnimationFrame(tick);
  }

  tick();

  return {
    setScroll(p) {
      targetScroll = Math.max(0, Math.min(1, p));
    },
    destroy() {
      active = false;
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
    },
  };
}
