"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";

export function ThreePostureAura({
  scanning = false,
  className = "",
}: {
  scanning?: boolean;
  className?: string;
}) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const scanningRef = useRef(scanning);

  useEffect(() => {
    scanningRef.current = scanning;
  }, [scanning]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, host.clientWidth / Math.max(1, host.clientHeight), 0.1, 50);
    camera.position.set(0, 0.3, 5.2);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(host.clientWidth, host.clientHeight);
    renderer.setClearColor(0x000000, 0);
    host.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 0.9));
    const light = new THREE.PointLight(0xe7b6b3, 3.5, 16);
    light.position.set(2, 3, 4);
    scene.add(light);

    const rig = new THREE.Group();
    scene.add(rig);

    // 3D glowing anatomical posture keypoints (head, neck, shoulders, spine, hips, knees)
    const joints: [number, number, number][] = [
      [0, 1.55, 0], // Crown
      [0, 1.15, 0], // Cervical
      [-0.68, 0.95, 0], // Left shoulder
      [0.68, 0.95, 0], // Right shoulder
      [0, 0.55, 0], // Thoracic
      [0, 0.05, 0], // Lumbar
      [-0.42, -0.35, 0], // Left hip
      [0.42, -0.35, 0], // Right hip
      [-0.38, -1.15, 0], // Left knee
      [0.38, -1.15, 0], // Right knee
    ];

    const nodeGeo = new THREE.SphereGeometry(0.085, 16, 16);
    const nodeMat = new THREE.MeshStandardMaterial({
      color: 0xe7b6b3,
      emissive: 0xe7b6b3,
      emissiveIntensity: 0.6,
      roughness: 0.25,
    });

    joints.forEach(([x, y, z]) => {
      const m = new THREE.Mesh(nodeGeo, nodeMat);
      m.position.set(x, y, z);
      rig.add(m);
    });

    const edges: [number, number][] = [
      [0, 1],
      [1, 2],
      [1, 3],
      [2, 3],
      [1, 4],
      [4, 5],
      [5, 6],
      [5, 7],
      [6, 7],
      [6, 8],
      [7, 9],
    ];
    const linePoints: THREE.Vector3[] = [];
    edges.forEach(([a, b]) => {
      linePoints.push(new THREE.Vector3(...joints[a]), new THREE.Vector3(...joints[b]));
    });
    const lineGeo = new THREE.BufferGeometry().setFromPoints(linePoints);
    const lineMat = new THREE.LineBasicMaterial({ color: 0xdbc4bb, transparent: true, opacity: 0.85 });
    const skeleton = new THREE.LineSegments(lineGeo, lineMat);
    rig.add(skeleton);

    // Horizontal laser scan ring
    const scanGeo = new THREE.TorusGeometry(1.15, 0.015, 12, 72);
    const scanMat = new THREE.MeshBasicMaterial({
      color: 0x7ac7c4,
      transparent: true,
      opacity: 0.8,
    });
    const scanRing = new THREE.Mesh(scanGeo, scanMat);
    scanRing.rotation.x = Math.PI / 2;
    scene.add(scanRing);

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

      rig.rotation.y = Math.sin(t * 0.7) * 0.42;
      scanRing.position.y = scanningRef.current ? Math.sin(t * 2.8) * 1.45 : Math.sin(t * 0.8) * 1.25;
      scanMat.opacity = scanningRef.current ? 0.95 : 0.35;

      renderer?.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", onResize);
      nodeGeo.dispose();
      nodeMat.dispose();
      lineGeo.dispose();
      lineMat.dispose();
      scanGeo.dispose();
      scanMat.dispose();
      renderer?.dispose();
      if (renderer?.domElement && host.contains(renderer.domElement)) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={hostRef} aria-hidden="true" className={className} />;
}
