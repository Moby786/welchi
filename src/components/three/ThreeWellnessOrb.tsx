"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";

export function ThreeWellnessOrb({
  score = 86,
  breathPhase = "idle",
  tone = "blush",
  className = "",
}: {
  score?: number;
  breathPhase?: "inhale" | "hold" | "exhale" | "idle";
  tone?: "blush" | "calm";
  className?: string;
}) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const phaseRef = useRef(breathPhase);
  const scoreRef = useRef(score);

  useEffect(() => {
    phaseRef.current = breathPhase;
    scoreRef.current = score;
  }, [breathPhase, score]);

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
    const camera = new THREE.PerspectiveCamera(42, host.clientWidth / Math.max(1, host.clientHeight), 0.1, 50);
    camera.position.z = 4.6;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(host.clientWidth, host.clientHeight);
    renderer.setClearColor(0x000000, 0);
    host.appendChild(renderer.domElement);

    const primaryColor = tone === "calm" ? 0x7ac7c4 : 0xe7b6b3;
    const secondaryColor = tone === "calm" ? 0xe7b6b3 : 0xdbc4bb;

    scene.add(new THREE.AmbientLight(0xffffff, 0.85));
    const l1 = new THREE.PointLight(primaryColor, 4.2, 16);
    l1.position.set(2.5, 2.5, 3.5);
    scene.add(l1);

    const l2 = new THREE.PointLight(secondaryColor, 2.8, 16);
    l2.position.set(-2.5, -2.0, 2.5);
    scene.add(l2);

    const sphereGeo = new THREE.IcosahedronGeometry(1.12, 4);
    const basePos = new Float32Array(sphereGeo.attributes.position.array);
    const sphereMat = new THREE.MeshStandardMaterial({
      color: primaryColor,
      emissive: tone === "calm" ? 0x1a4b4f : 0x4b2a26,
      emissiveIntensity: 0.45,
      metalness: 0.52,
      roughness: 0.24,
    });
    const sphere = new THREE.Mesh(sphereGeo, sphereMat);
    scene.add(sphere);

    const ringGeo1 = new THREE.TorusGeometry(1.52, 0.018, 12, 96);
    const ringMat1 = new THREE.MeshBasicMaterial({
      color: primaryColor,
      transparent: true,
      opacity: 0.55,
    });
    const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
    ring1.rotation.x = Math.PI * 0.38;
    scene.add(ring1);

    const ringGeo2 = new THREE.TorusGeometry(1.72, 0.012, 12, 96);
    const ringMat2 = new THREE.MeshBasicMaterial({
      color: secondaryColor,
      transparent: true,
      opacity: 0.32,
    });
    const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
    ring2.rotation.y = Math.PI * 0.28;
    scene.add(ring2);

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
    let currentScale = 1;
    const startedAt = performance.now();

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const t = (performance.now() - startedAt) * 0.001;
      const phase = phaseRef.current;

      const targetScale =
        phase === "inhale" ? 1.24 : phase === "hold" ? 1.2 : phase === "exhale" ? 0.84 : 1.0 + Math.sin(t * 1.4) * 0.04;
      currentScale += (targetScale - currentScale) * 0.035;
      sphere.scale.setScalar(currentScale);

      // Smooth organic liquid ripple
      const posAttr = sphereGeo.attributes.position as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      const amp = phase === "hold" ? 0.03 : 0.065;
      for (let i = 0; i < arr.length; i += 3) {
        const bx = basePos[i];
        const by = basePos[i + 1];
        const bz = basePos[i + 2];
        const wave =
          Math.sin(bx * 2.6 + t * 1.5) * Math.cos(by * 2.4 + t * 1.1) * amp;
        const factor = 1 + wave;
        arr[i] = bx * factor;
        arr[i + 1] = by * factor;
        arr[i + 2] = bz * factor;
      }
      posAttr.needsUpdate = true;

      sphere.rotation.y = t * 0.28;
      sphere.rotation.x = Math.sin(t * 0.4) * 0.2;

      const speedBoost = 0.7 + (scoreRef.current / 100) * 0.6;
      ring1.rotation.z = t * 0.35 * speedBoost;
      ring1.rotation.y = Math.sin(t * 0.5) * 0.35;
      ring2.rotation.z = -t * 0.22 * speedBoost;
      ring2.rotation.x = Math.cos(t * 0.4) * 0.45;

      renderer?.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", onResize);
      sphereGeo.dispose();
      sphereMat.dispose();
      ringGeo1.dispose();
      ringMat1.dispose();
      ringGeo2.dispose();
      ringMat2.dispose();
      renderer?.dispose();
      if (renderer?.domElement && host.contains(renderer.domElement)) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [tone]);

  return <div ref={hostRef} aria-hidden="true" className={className} />;
}
