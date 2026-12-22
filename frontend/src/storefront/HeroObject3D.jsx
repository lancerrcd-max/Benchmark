import { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * Real 3D rotating icosahedron (wireframe + faint solid core), rendered with
 * Three.js/WebGL. Sits behind/beside the hero copy on the right side.
 */
export default function HeroObject3D({ accent = "#f0812f", reduceMotion = false, className = "" }) {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const accentColor = new THREE.Color(accent);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.set(0, 0, 6);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mount.appendChild(renderer.domElement);

    // Group so we can rotate everything together
    const group = new THREE.Group();
    scene.add(group);

    // Solid faint core (gives the shape real depth/shading via lighting)
    const coreGeo = new THREE.IcosahedronGeometry(1.6, 1);
    const coreMat = new THREE.MeshStandardMaterial({
      color: accentColor,
      transparent: true,
      opacity: 0.12,
      roughness: 0.4,
      metalness: 0.3,
      flatShading: true,
    });
    const core = new THREE.Mesh(coreGeo, coreMat);
    group.add(core);

    // Wireframe overlay (the crisp edges you actually "read" as the shape)
    const wireGeo = new THREE.IcosahedronGeometry(1.6, 1);
    const edges = new THREE.EdgesGeometry(wireGeo);
    const wireMat = new THREE.LineBasicMaterial({ color: accentColor, transparent: true, opacity: 0.85 });
    const wireframe = new THREE.LineSegments(edges, wireMat);
    group.add(wireframe);

    // A second, smaller inner icosahedron rotating opposite direction for parallax depth
    const innerGeo = new THREE.IcosahedronGeometry(0.9, 0);
    const innerEdges = new THREE.EdgesGeometry(innerGeo);
    const innerMat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.25 });
    const inner = new THREE.LineSegments(innerEdges, innerMat);
    group.add(inner);

    // Lighting
    const ambient = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambient);
    const point = new THREE.PointLight(accentColor, 1.4, 20);
    point.position.set(3, 2, 4);
    scene.add(point);
    const point2 = new THREE.PointLight(0xffffff, 0.5, 20);
    point2.position.set(-3, -2, 3);
    scene.add(point2);

    function resize() {
      const rect = mount.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height, 1);
      renderer.setSize(rect.width || size, rect.height || size);
      camera.aspect = (rect.width || size) / (rect.height || size);
      camera.updateProjectionMatrix();
    }
    resize();
    window.addEventListener("resize", resize);

    let raf = null;
    function animate() {
      group.rotation.y += 0.0035;
      group.rotation.x += 0.0015;
      inner.rotation.y -= 0.006;
      inner.rotation.x -= 0.003;
      renderer.render(scene, camera);
      if (!reduceMotion) raf = requestAnimationFrame(animate);
    }
    animate();

    return () => {
      window.removeEventListener("resize", resize);
      if (raf) cancelAnimationFrame(raf);
      coreGeo.dispose();
      wireGeo.dispose();
      edges.dispose();
      innerGeo.dispose();
      innerEdges.dispose();
      coreMat.dispose();
      wireMat.dispose();
      innerMat.dispose();
      renderer.dispose();
      if (mount.contains(renderer.domElement)) mount.removeChild(renderer.domElement);
    };
  }, [accent, reduceMotion]);

  return <div ref={mountRef} aria-hidden="true" className={`pointer-events-none ${className}`} />;
}
