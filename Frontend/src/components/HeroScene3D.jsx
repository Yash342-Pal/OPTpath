import { useEffect, useRef } from "react";
import * as THREE from "three";

export default function HeroScene3D() {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let renderer;
    let frameId;
    let scene;
    let camera;
    const disposables = [];

    try {
      const width = container.clientWidth || 520;
      const height = container.clientHeight || 440;

      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 100);
      camera.position.set(0, 0.3, 6.4);

      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height);
      container.innerHTML = "";
      container.appendChild(renderer.domElement);

      const group = new THREE.Group();
      scene.add(group);

      // Core wireframe polyhedron representing multi-path intelligence
      const coreGeo = new THREE.IcosahedronGeometry(1.45, 1);
      const coreMat = new THREE.MeshBasicMaterial({
        color: 0x2563eb,
        wireframe: true,
        transparent: true,
        opacity: 0.45,
      });
      const coreMesh = new THREE.Mesh(coreGeo, coreMat);
      group.add(coreMesh);
      disposables.push(coreGeo, coreMat);

      // Inner electric core
      const innerGeo = new THREE.OctahedronGeometry(0.75, 0);
      const innerMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x1d4ed8,
        emissiveIntensity: 0.8,
        roughness: 0.25,
        metalness: 0.7,
        wireframe: false,
      });
      const innerMesh = new THREE.Mesh(innerGeo, innerMat);
      group.add(innerMesh);
      disposables.push(innerGeo, innerMat);

      // Orbital pathway rings
      const ringSpecs = [
        { radius: 2.05, tube: 0.014, rx: 1.05, ry: 0.35, color: 0x38bdf8, opacity: 0.55 },
        { radius: 2.45, tube: 0.011, rx: -0.75, ry: 0.8, color: 0x60a5fa, opacity: 0.36 },
        { radius: 2.8, tube: 0.009, rx: 0.4, ry: -0.9, color: 0x2563eb, opacity: 0.28 },
      ];

      const rings = ringSpecs.map((spec) => {
        const geo = new THREE.TorusGeometry(spec.radius, spec.tube, 12, 96);
        const mat = new THREE.MeshBasicMaterial({
          color: spec.color,
          transparent: true,
          opacity: spec.opacity,
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.rotation.x = spec.rx;
        mesh.rotation.y = spec.ry;
        group.add(mesh);
        disposables.push(geo, mat);
        return mesh;
      });

      // Orbiting career milestone nodes
      const nodeGeo = new THREE.SphereGeometry(0.085, 16, 16);
      const nodeMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
      disposables.push(nodeGeo, nodeMat);

      const nodePositions = [
        [2.05, 0, 0],
        [-1.8, 0.9, 0.5],
        [0.4, -2.0, 0.6],
        [1.1, 1.5, -1.2],
        [-1.1, -1.3, -1.1],
      ];
      nodePositions.forEach(([x, y, z]) => {
        const node = new THREE.Mesh(nodeGeo, nodeMat);
        node.position.set(x, y, z);
        group.add(node);
      });

      // Subtle star / particle field
      const particleCount = 130;
      const positions = new Float32Array(particleCount * 3);
      for (let i = 0; i < particleCount; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 9.5;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 7.5;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 5.5;
      }
      const particleGeo = new THREE.BufferGeometry();
      particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      const particleMat = new THREE.PointsMaterial({
        color: 0x60a5fa,
        size: 0.045,
        transparent: true,
        opacity: 0.65,
      });
      const particles = new THREE.Points(particleGeo, particleMat);
      scene.add(particles);
      disposables.push(particleGeo, particleMat);

      // Lighting
      const ambient = new THREE.AmbientLight(0x93c5fd, 0.9);
      const point = new THREE.PointLight(0x38bdf8, 2.2, 20);
      point.position.set(3, 3, 4);
      scene.add(ambient, point);

      let targetX = 0;
      let targetY = 0;

      const onPointerMove = (e) => {
        const rect = container.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        targetX = ny * 0.25;
        targetY = nx * 0.35;
      };

      const onResize = () => {
        if (!container || !renderer || !camera) return;
        const w = container.clientWidth || 520;
        const h = container.clientHeight || 440;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };

      container.addEventListener("pointermove", onPointerMove);
      window.addEventListener("resize", onResize);

      if (prefersReducedMotion) {
        group.rotation.set(0.25, 0.45, 0);
        renderer.render(scene, camera);
      } else {
        const clock = new THREE.Clock();
        const animate = () => {
          const t = clock.getElapsedTime();
          group.rotation.y += (targetY + t * 0.22 - group.rotation.y) * 0.04;
          group.rotation.x += (targetX + Math.sin(t * 0.5) * 0.12 - group.rotation.x) * 0.04;
          innerMesh.rotation.y = -t * 0.45;
          innerMesh.rotation.x = t * 0.25;
          rings[0].rotation.z = t * 0.18;
          rings[1].rotation.z = -t * 0.14;
          particles.rotation.y = t * 0.03;
          renderer.render(scene, camera);
          frameId = window.requestAnimationFrame(animate);
        };
        animate();
      }

      return () => {
        if (frameId) window.cancelAnimationFrame(frameId);
        container.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("resize", onResize);
        disposables.forEach((d) => d.dispose && d.dispose());
        if (renderer) {
          renderer.dispose();
          if (renderer.domElement && renderer.domElement.parentNode === container) {
            container.removeChild(renderer.domElement);
          }
        }
      };
    } catch {
      container.innerHTML =
        '<div class="hero-3d-fallback" aria-hidden="true"><div class="orbital-ring ring-a"></div><div class="orbital-ring ring-b"></div><div class="orbital-core"></div></div>';
      return undefined;
    }
  }, []);

  return (
    <div
      ref={mountRef}
      className="hero-3d-canvas"
      aria-label="Interactive 3D career pathway visualization"
    />
  );
}
