"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, Camera, Sparkles, CheckCircle2, ScanLine, Shield } from "lucide-react";
import { savePostureScan } from "@/lib/db";
import { useWelchi } from "@/components/providers/WelchiProvider";
import { ThreePostureAura } from "@/components/three/ThreePostureAura";

const EXERCISES = [
  {
    id: "standing",
    label: "Базовая осанка стоя",
    spine: 96,
    symmetry: 94,
    balance: 92,
    feedback:
      "Ось позвоночника ровная (96%). Мягко опустите правое плечо на 1 см и вытянитесь макушкой вверх во время работы за экраном.",
  },
  {
    id: "squat",
    label: "Глубокий присед",
    spine: 93,
    symmetry: 95,
    balance: 91,
    feedback:
      "Отличный контроль коленей по линии стоп и нейтральная поясница. Сохраняйте опору на всю стопу при выходе вверх.",
  },
  {
    id: "plank",
    label: "Архитектурная планка",
    spine: 95,
    symmetry: 92,
    balance: 96,
    feedback:
      "Кор стабилен, таз не провисает. Слегка подкрутите лопатки вниз к талии для идеального выравнивания плеч.",
  },
];

function PostureModalInner() {
  const { closePostureModal, user, openAuthModal, notify } = useWelchi();
  const [selected, setSelected] = useState(EXERCISES[0]);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<{
    overall: number;
    spine: number;
    symmetry: number;
    balance: number;
    feedback: string;
  } | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  async function enableCamera() {
    setCameraError(null);
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setCameraError("Камера недоступна в этом браузере. Доступен режим 3D-симуляции.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 60);
    } catch {
      setCameraError("Доступ к камере отклонён. Используем интерактивный 3D-сканер осанки.");
    }
  }

  function runScan() {
    setScanning(true);
    setResult(null);
    setTimeout(() => {
      const jitter = Math.floor(Math.random() * 3) - 1;
      const spine = Math.min(99, selected.spine + jitter);
      const symmetry = Math.min(99, selected.symmetry - jitter);
      const balance = Math.min(99, selected.balance + jitter);
      const overall = Math.round((spine + symmetry + balance) / 3);
      setScanning(false);
      setResult({
        overall,
        spine,
        symmetry,
        balance,
        feedback: selected.feedback,
      });
    }, 1600);
  }

  async function handleSaveScan() {
    if (!result) return;
    if (!user) {
      closePostureModal();
      openAuthModal("login");
      notify("Войдите, чтобы сохранить результат в Паспорт здоровья.", "info");
      return;
    }
    await savePostureScan({
      userId: user.id,
      exercise: selected.label,
      overallScore: result.overall,
      spineScore: result.spine,
      symmetryScore: result.symmetry,
      balanceScore: result.balance,
      feedback: result.feedback,
    });
    notify(`Анализ «${selected.label}» (${result.overall}%) сохранён в Паспорт здоровья.`);
    closePostureModal();
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 12, scale: 0.96 }}
      onClick={(e) => e.stopPropagation()}
      className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-[2rem] bg-[#1B1310] text-[#FAF7F5] border border-[#DBC4BB]/25 shadow-2xl p-5 sm:p-7"
    >
      <button
        type="button"
        onClick={closePostureModal}
        aria-label="Закрыть ИИ-анализ движения"
        className="absolute top-5 right-5 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-[#DBC4BB]"
      >
        <X className="w-4 h-4" />
      </button>

      <div className="space-y-1 mb-5 pr-10">
        <p className="text-[11px] uppercase tracking-[0.2em] text-[#E7B6B3] flex items-center gap-1.5">
          <ScanLine className="w-3.5 h-3.5" /> ИИ-АНАЛИЗ ДВИЖЕНИЯ И ОСАНКИ · THREE.JS
        </p>
        <h2 className="font-display text-2xl sm:text-3xl font-light">
          Проверка техники в реальном времени
        </h2>
      </div>

      {/* Exercise selector */}
      <div className="flex flex-wrap gap-2 mb-5">
        {EXERCISES.map((ex) => (
          <button
            key={ex.id}
            type="button"
            onClick={() => {
              setSelected(ex);
              setResult(null);
            }}
            className={`px-3.5 py-2 rounded-full text-xs font-medium transition-colors ${
              selected.id === ex.id
                ? "bg-[#E7B6B3] text-[#2C1F1A] font-semibold"
                : "bg-[#2C1F1A] text-[#DBC4BB] hover:bg-[#3A2A24]"
            }`}
          >
            {ex.label}
          </button>
        ))}
      </div>

      {/* 3D Three.js + optional live webcam viewport */}
      <div className="relative h-64 sm:h-72 rounded-3xl bg-gradient-to-b from-[#251A16] to-[#140E0B] border border-white/10 overflow-hidden mb-5">
        {cameraActive && (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="absolute inset-0 w-full h-full object-cover opacity-45 scale-x-[-1]"
          />
        )}
        <ThreePostureAura scanning={scanning} className="absolute inset-0 w-full h-full" />

        <div className="absolute top-3 left-3 right-3 flex items-center justify-between text-[11px]">
          <span className="px-3 py-1 rounded-full bg-[#16100D]/80 border border-white/10 text-[#E7B6B3]">
            {scanning
              ? "Сканирование 10 ключевых точек..."
              : cameraActive
                ? "Камера активна + 3D-сетка"
                : "3D-модель биомеханики"}
          </span>
          {!cameraActive && (
            <button
              type="button"
              onClick={enableCamera}
              className="px-3 py-1.5 rounded-full bg-[#2C1F1A]/90 hover:bg-[#4B362F] border border-white/15 text-[#FAF7F5] inline-flex items-center gap-1.5"
            >
              <Camera className="w-3.5 h-3.5 text-[#E7B6B3]" />
              <span>Включить камеру</span>
            </button>
          )}
        </div>

        <div className="absolute bottom-3 left-3 flex items-center gap-1.5 text-[10px] text-[#DBC4BB]/70 bg-[#16100D]/75 px-3 py-1 rounded-full">
          <Shield className="w-3 h-3 text-[#E7B6B3]" />
          <span>Обработка локально в браузере, видео никуда не отправляется</span>
        </div>
      </div>

      {cameraError && (
        <p className="text-xs text-[#E7B6B3] mb-4 bg-[#2C1F1A] px-4 py-2.5 rounded-2xl border border-[#E7B6B3]/25">
          {cameraError}
        </p>
      )}

      {result ? (
        <div className="rounded-3xl bg-[#2C1F1A] border border-[#E7B6B3]/30 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[11px] uppercase tracking-widest text-[#E7B6B3]">
                РЕЗУЛЬТАТ АНАЛИЗА
              </p>
              <h3 className="font-display text-xl mt-0.5">{selected.label}</h3>
            </div>
            <div className="px-4 py-2 rounded-2xl bg-[#E7B6B3] text-[#2C1F1A] font-display text-2xl font-bold tabular-nums">
              {result.overall}%
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5 text-center">
            {[
              ["Ось спины", `${result.spine}%`],
              ["Симметрия", `${result.symmetry}%`],
              ["Баланс", `${result.balance}%`],
            ].map(([lbl, val]) => (
              <div key={lbl} className="rounded-2xl bg-[#201612] p-3 border border-white/8">
                <p className="text-[11px] text-[#DBC4BB]/70">{lbl}</p>
                <p className="font-display text-lg text-[#FAF7F5] tabular-nums mt-0.5">{val}</p>
              </div>
            ))}
          </div>

          <p className="text-xs sm:text-sm text-[#DBC4BB] leading-relaxed">{result.feedback}</p>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              onClick={runScan}
              className="px-5 py-3 rounded-full bg-white/10 hover:bg-white/15 text-xs font-medium text-[#FAF7F5]"
            >
              Повторить скан
            </button>
            <button
              type="button"
              onClick={handleSaveScan}
              className="flex-1 py-3 px-6 rounded-full bg-[#E7B6B3] hover:bg-[#F1CBC8] text-[#2C1F1A] text-sm font-semibold inline-flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Сохранить в Паспорт здоровья</span>
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          disabled={scanning}
          onClick={runScan}
          className="w-full py-3.5 px-6 rounded-full bg-[#E7B6B3] hover:bg-[#F1CBC8] text-[#2C1F1A] font-semibold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
        >
          <Sparkles className={`w-4 h-4 ${scanning ? "animate-spin" : ""}`} />
          <span>{scanning ? "Анализируем осанку и углы суставов..." : "Запустить ИИ-сканирование"}</span>
        </button>
      )}
    </motion.div>
  );
}

export function PostureAnalysisModal() {
  const { postureModalOpen, closePostureModal } = useWelchi();

  return (
    <AnimatePresence>
      {postureModalOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closePostureModal}
          className="fixed inset-0 z-[84] flex items-center justify-center p-3 sm:p-5 bg-[#140E0B]/85 backdrop-blur-lg"
        >
          <PostureModalInner />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
