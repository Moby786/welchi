"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";

export function ThreeChiHeroCanvas({ className = "" }: { className?: string }) {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
    } catch {
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, host.clientWidth / Math.max(1, host.clientHeight), 0.1, 100);
    camera.position.z = 7.2;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(host.clientWidth, host.clientHeight);
    renderer.setClearColor(0x000000, 0);
    host.appendChild(renderer.domElement);

    // Warm rose-gold studio lighting
    const ambient = new THREE.AmbientLight(0xfff1ea, 0.7);
    scene.add(ambient);

    const keyLight = new THREE.PointLight(0xe7b6b3, 3.8, 25);
    keyLight.position.set(4, 3, 5);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0xdbc4bb, 2.4, 25);
    rimLight.position.set(-5, -2, 3);
    scene.add(rimLight);

    // Sculptural Chi Ribbon (TorusKnot)
    const group = new THREE.Group();
    group.position.set(1.3, 0.1, 0);
    scene.add(group);

    const knotGeo = new THREE.TorusKnotGeometry(1.55, 0.28, 128, 20, 2, 3);
    const knotMat = new THREE.MeshStandardMaterial({
      color: 0xd8a8a3,
      metalness: 0.72,
      roughness: 0.26,
      transparent: true,
      opacity: 0.26,
    });
    const knot = new THREE.Mesh(knotGeo, knotMat);
    group.add(knot);

    const wireGeo = new THREE.TorusKnotGeometry(1.68, 0.3, 96, 12, 2, 3);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0xe7b6b3,
      wireframe: true,
      transparent: true,
      opacity: 0.12,
    });
    const wire = new THREE.Mesh(wireGeo, wireMat);
    group.add(wire);

    // Floating warm Chi dust particles
    const count = 160;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 14;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 8;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 6;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0xf2cdc9,
      size: 0.045,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    let pointerX = 0;
    let pointerY = 0;
    const onPointerMove = (e: PointerEvent) => {
      pointerX = (e.clientX / window.innerWidth - 0.5) * 0.7;
      pointerY = (e.clientY / window.innerHeight - 0.5) * 0.5;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const onResize = () => {
      if (!host || !renderer) return;
      const w = host.clientWidth;
      const h = Math.max(1, host.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    let frameId = 0;
    const startedAt = performance.now();

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const t = (performance.now() - startedAt) * 0.001;

      group.rotation.y += 0.0028;
      group.rotation.x = Math.sin(t * 0.35) * 0.22 + pointerY * 0.45;
      group.rotation.z = Math.cos(t * 0.25) * 0.14 - pointerX * 0.35;
      group.position.y = Math.sin(t * 0.6) * 0.18;

      particles.rotation.y = t * 0.035;
      particles.rotation.x = pointerY * 0.12;

      renderer?.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      knotGeo.dispose();
      knotMat.dispose();
      wireGeo.dispose();
      wireMat.dispose();
      pGeo.dispose();
      pMat.dispose();
      renderer?.dispose();
      if (renderer?.domElement && host.contains(renderer.domElement)) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={hostRef} aria-hidden="true" className={`pointer-events-none ${className}`} />;
}
