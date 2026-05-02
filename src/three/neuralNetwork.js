import * as THREE from 'three';

let scene, camera, renderer, nodes, edges, animId;
const NODE_COUNT = 60;
const EDGE_COUNT = 80;

export function initNeuralNetwork(container, riskLevel = 'low') {
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(50, container.clientWidth / container.clientHeight, 0.1, 50);
  camera.position.set(0, 0, 8);

  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  container.appendChild(renderer.domElement);

  const colorMap = { low: 0x06d6a0, moderate: 0xfbbf24, high: 0xef4444 };
  const mainColor = colorMap[riskLevel] || colorMap.low;

  // Create nodes
  const nodeGroup = new THREE.Group();
  const nodePositions = [];
  const nodeGeo = new THREE.SphereGeometry(0.08, 12, 12);
  const nodeMat = new THREE.MeshBasicMaterial({ color: mainColor, transparent: true, opacity: 0.9 });

  for (let i = 0; i < NODE_COUNT; i++) {
    const mesh = new THREE.Mesh(nodeGeo, nodeMat.clone());
    mesh.position.set((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 4, (Math.random() - 0.5) * 3);
    mesh.userData.phase = Math.random() * Math.PI * 2;
    mesh.userData.baseY = mesh.position.y;
    nodeGroup.add(mesh);
    nodePositions.push(mesh.position);
  }
  scene.add(nodeGroup);
  nodes = nodeGroup;

  // Create edges
  const edgeGeo = new THREE.BufferGeometry();
  const edgeVerts = new Float32Array(EDGE_COUNT * 6);
  for (let i = 0; i < EDGE_COUNT; i++) {
    const a = nodePositions[Math.floor(Math.random() * NODE_COUNT)];
    const b = nodePositions[Math.floor(Math.random() * NODE_COUNT)];
    edgeVerts[i * 6] = a.x; edgeVerts[i * 6 + 1] = a.y; edgeVerts[i * 6 + 2] = a.z;
    edgeVerts[i * 6 + 3] = b.x; edgeVerts[i * 6 + 4] = b.y; edgeVerts[i * 6 + 5] = b.z;
  }
  edgeGeo.setAttribute('position', new THREE.BufferAttribute(edgeVerts, 3));
  const edgeMat = new THREE.LineBasicMaterial({ color: mainColor, transparent: true, opacity: 0.2 });
  edges = new THREE.LineSegments(edgeGeo, edgeMat);
  scene.add(edges);

  animate();
}

function animate() {
  animId = requestAnimationFrame(animate);
  const time = Date.now() * 0.001;

  if (nodes) {
    nodes.children.forEach((n, i) => {
      n.position.y = n.userData.baseY + Math.sin(time + n.userData.phase) * 0.1;
      const s = 0.8 + Math.sin(time * 2 + n.userData.phase) * 0.3;
      n.scale.setScalar(s);
      n.material.opacity = 0.5 + Math.sin(time * 1.5 + i) * 0.4;
    });
    nodes.rotation.y = time * 0.05;
  }
  if (edges) edges.material.opacity = 0.1 + Math.sin(time) * 0.08;

  renderer.render(scene, camera);
}

export function disposeNeuralNetwork() {
  if (animId) cancelAnimationFrame(animId);
  if (renderer) { renderer.domElement.remove(); renderer.dispose(); }
  scene = camera = renderer = nodes = edges = null;
}
