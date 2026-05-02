import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

let scene, camera, renderer, composer, particles, connections;
let mouse = { x: 0, y: 0 };
let animId = null;
let brainGroup;
const PARTICLE_COUNT = 4000;
const CONNECTION_COUNT = 600;

function createBrainShape(count) {
  const positions = [];
  for (let i = 0; i < count; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    // Brain-like parametric shape: two hemispheres with a gap
    let r = 2.2 + Math.random() * 0.3;
    let x = r * Math.sin(phi) * Math.cos(theta);
    let y = r * Math.sin(phi) * Math.sin(theta) * 0.85;
    let z = r * Math.cos(phi) * 0.75;
    // Create central fissure
    const fissure = Math.exp(-Math.pow(x, 2) * 3) * 0.3;
    z += (z > 0 ? fissure : -fissure);
    // Add gyri-like bumps
    const bump = Math.sin(theta * 8) * Math.sin(phi * 6) * 0.12;
    x += bump * Math.cos(theta);
    y += bump * Math.sin(theta);
    // Slight brain stem at bottom
    if (phi > 2.5) {
      x *= 0.4; y *= 0.4;
      z -= 0.5;
    }
    // Surface noise
    x += (Math.random() - 0.5) * 0.15;
    y += (Math.random() - 0.5) * 0.15;
    z += (Math.random() - 0.5) * 0.15;
    positions.push(x, y, z);
  }
  return new Float32Array(positions);
}

export function initBrainScene(container) {
  if (animId) return;
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0, 6);

  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  container.appendChild(renderer.domElement);

  // Post-processing
  composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight), 0.8, 0.4, 0.85
  );
  composer.addPass(bloom);

  brainGroup = new THREE.Group();
  scene.add(brainGroup);

  // Particles
  const positions = createBrainShape(PARTICLE_COUNT);
  const colors = new Float32Array(PARTICLE_COUNT * 3);
  const sizes = new Float32Array(PARTICLE_COUNT);
  const phases = new Float32Array(PARTICLE_COUNT);

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const t = i / PARTICLE_COUNT;
    // Cyan to purple gradient
    colors[i * 3] = 0.02 + t * 0.45;
    colors[i * 3 + 1] = 0.7 - t * 0.3;
    colors[i * 3 + 2] = 0.6 + t * 0.4;
    sizes[i] = 0.015 + Math.random() * 0.025;
    phases[i] = Math.random() * Math.PI * 2;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

  const material = new THREE.PointsMaterial({
    size: 0.04,
    vertexColors: true,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });

  particles = new THREE.Points(geometry, material);
  brainGroup.add(particles);

  // Neural connections
  const connGeom = new THREE.BufferGeometry();
  const connPositions = new Float32Array(CONNECTION_COUNT * 6);
  const connColors = new Float32Array(CONNECTION_COUNT * 6);

  for (let i = 0; i < CONNECTION_COUNT; i++) {
    const a = Math.floor(Math.random() * PARTICLE_COUNT) * 3;
    let b = Math.floor(Math.random() * PARTICLE_COUNT) * 3;
    const dx = positions[a] - positions[b];
    const dy = positions[a+1] - positions[b+1];
    const dz = positions[a+2] - positions[b+2];
    const dist = Math.sqrt(dx*dx + dy*dy + dz*dz);
    if (dist > 1.2) { b = a; }
    connPositions[i*6] = positions[a]; connPositions[i*6+1] = positions[a+1]; connPositions[i*6+2] = positions[a+2];
    connPositions[i*6+3] = positions[b]; connPositions[i*6+4] = positions[b+1]; connPositions[i*6+5] = positions[b+2];
    connColors[i*6] = 0.1; connColors[i*6+1] = 0.7; connColors[i*6+2] = 0.65;
    connColors[i*6+3] = 0.3; connColors[i*6+4] = 0.4; connColors[i*6+5] = 1.0;
  }

  connGeom.setAttribute('position', new THREE.BufferAttribute(connPositions, 3));
  connGeom.setAttribute('color', new THREE.BufferAttribute(connColors, 3));
  const connMat = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.15, blending: THREE.AdditiveBlending });
  connections = new THREE.LineSegments(connGeom, connMat);
  brainGroup.add(connections);

  // Ambient particles (background)
  const bgCount = 500;
  const bgGeo = new THREE.BufferGeometry();
  const bgPos = new Float32Array(bgCount * 3);
  for (let i = 0; i < bgCount * 3; i++) bgPos[i] = (Math.random() - 0.5) * 20;
  bgGeo.setAttribute('position', new THREE.BufferAttribute(bgPos, 3));
  const bgMat = new THREE.PointsMaterial({ size: 0.02, color: 0x4cc9f0, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending });
  scene.add(new THREE.Points(bgGeo, bgMat));

  // Events
  window.addEventListener('mousemove', onMouseMove);
  window.addEventListener('resize', onResize);

  animate();
}

function onMouseMove(e) {
  mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
}

function onResize() {
  if (!camera || !renderer) return;
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  composer.setSize(window.innerWidth, window.innerHeight);
}

function animate() {
  animId = requestAnimationFrame(animate);
  const time = Date.now() * 0.001;

  // Gentle rotation + mouse influence
  brainGroup.rotation.y = time * 0.08 + mouse.x * 0.3;
  brainGroup.rotation.x = Math.sin(time * 0.15) * 0.1 + mouse.y * 0.2;

  // Breathing effect
  const breathe = 1 + Math.sin(time * 0.5) * 0.02;
  brainGroup.scale.set(breathe, breathe, breathe);

  // Particle shimmer
  const posArr = particles.geometry.attributes.position.array;
  const sizeArr = particles.geometry.attributes.size;
  if (sizeArr) {
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      sizeArr.array[i] = 0.015 + Math.sin(time * 2 + i * 0.1) * 0.008;
    }
    sizeArr.needsUpdate = true;
  }

  // Connection pulse
  if (connections) {
    connections.material.opacity = 0.1 + Math.sin(time * 1.5) * 0.05;
  }

  composer.render();
}

export function disposeBrainScene() {
  if (animId) { cancelAnimationFrame(animId); animId = null; }
  window.removeEventListener('mousemove', onMouseMove);
  window.removeEventListener('resize', onResize);
  if (renderer) {
    renderer.domElement.remove();
    renderer.dispose();
  }
  scene = camera = renderer = composer = particles = connections = brainGroup = null;
}

export function setSceneOpacity(opacity) {
  if (renderer) renderer.domElement.style.opacity = opacity;
}
