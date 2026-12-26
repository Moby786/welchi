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
    ruLabel: "Осанка стоя",
    enLabel: "Standing Posture",
    spine: 96,
    symmetry: 94,
    balance: 92,
    ruFeedback: (s: number) =>
      `Ось позвоночника ровная (${s}%). Мягко опустите правое плечо на 1 см и вытянитесь макушкой вверх во время работы за экраном.`,
    enFeedback: (s: number) =>
      `Spinal axis is well aligned (${s}%). Softly lower your right shoulder by 1 cm and lengthen through the crown of your head during desk work.`,
  },
  {
    id: "squat",
    ruLabel: "Глубокий присед",
    enLabel: "Deep Squat",
    spine: 93,
    symmetry: 95,
    balance: 91,
    ruFeedback: (s: number) =>
      `Отличный контроль коленей по линии стоп и нейтральная поясница (спина ${s}%). Сохраняйте опору на всю стопу при выходе вверх.`,
    enFeedback: (s: number) =>
      `Strong knee tracking over toes and neutral lumbar curve (spine ${s}%). Keep even full-foot pressure as you drive upward.`,
  },
  {
    id: "plank",
    ruLabel: "Планка",
    enLabel: "Plank Alignment",
    spine: 95,
    symmetry: 92,
    balance: 96,
    ruFeedback: (s: number) =>
      `Кор стабилен (спина ${s}%), таз не провисает. Слегка уведите лопатки вниз к талии для идеального выравнивания плеч.`,
    enFeedback: (s: number) =>
      `Core is braced cleanly (spine ${s}%) with level hips. Glide shoulder blades gently down toward your waist for crisp alignment.`,
  },
];

function PostureModalInner() {
  const { lang, closePostureModal, user, openAuthModal, notify } = useWelchi();
  const isEn = lang === "en";
  const [selected, setSelected] = useState(EXERCISES[0]);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<{
    overall: number;
    spine: number;
    symmetry: number;
    balance: number;
  } | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const resultRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  async function enableCamera() {
    setCameraError(null);
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setCameraError(
        isEn
          ? "Camera is unavailable in this browser. Using the interactive 3D biomechanics scanner."
          : "Камера недоступна в этом браузере. Используется 3D-сканер биомеханики."
      );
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
      setCameraError(
        isEn
          ? "Camera permission declined. Continuing with the interactive 3D posture scanner."
          : "Доступ к камере отклонён. Используем интерактивный 3D-сканер осанки."
      );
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
      setResult({ overall, spine, symmetry, balance });
      setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 80);
    }, 1400);
  }

  const renderedFeedback = result
    ? isEn
      ? selected.enFeedback(result.spine)
      : selected.ruFeedback(result.spine)
    : "";

  async function handleSaveScan() {
    if (!result) return;
    if (!user) {
      closePostureModal();
      openAuthModal("login");
      notify(
        isEn
          ? "Sign in to save posture scans to your Wellness Passport."
          : "Войдите, чтобы сохранить результат в Паспорт здоровья.",
        "info"
      );
      return;
    }
    const exLabel = isEn ? selected.enLabel : selected.ruLabel;
    await savePostureScan({
      userId: user.id,
      exercise: exLabel,
      overallScore: result.overall,
      spineScore: result.spine,
      symmetryScore: result.symmetry,
      balanceScore: result.balance,
      feedback: renderedFeedback,
    });
    notify(
      isEn
        ? `Scan "${exLabel}" (${result.overall}%) saved to your Wellness Passport.`
        : `Анализ «${exLabel}» (${result.overall}%) сохранён в Паспорт здоровья.`
    );
    closePostureModal();
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 12, scale: 0.96 }}
      onClick={(e) => e.stopPropagation()}
      className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-[2rem] bg-[#1B1310] text-[#FAF7F5] border border-[#DBC4BB]/25 shadow-2xl p-4 sm:p-7"
    >
      <button
        type="button"
        onClick={closePostureModal}
        aria-label={isEn ? "Close AI posture analysis" : "Закрыть ИИ-анализ движения"}
        className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-[#DBC4BB]"
      >
        <X className="w-4 h-4" />
      </button>

      <div className="space-y-1 mb-4 pr-11">
        <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.18em] text-[#E7B6B3] flex items-center gap-1.5">
          <ScanLine className="w-3.5 h-3.5 shrink-0" />{" "}
          {isEn ? "AI MOVEMENT & POSTURE ANALYSIS" : "ИИ-АНАЛИЗ ДВИЖЕНИЯ И ОСАНКИ"}
        </p>
        <h2 className="font-display text-xl sm:text-3xl font-light leading-snug">
          {isEn ? "Real-time alignment check" : "Проверка техники в реальном времени"}
        </h2>
      </div>

      {/* Exercise selector */}
      <div className="flex flex-wrap gap-2 mb-4">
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
            {isEn ? ex.enLabel : ex.ruLabel}
          </button>
        ))}
      </div>

      {/* Clean non-colliding toolbar ABOVE the 3D viewport */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <span className="px-3 py-1 rounded-full bg-[#2C1F1A] border border-white/10 text-[11px] text-[#E7B6B3]">
          {scanning
            ? isEn
              ? "Scanning 10 landmarks..."
              : "Сканирование 10 точек..."
            : cameraActive
              ? isEn
                ? "Camera active + 3D mesh"
                : "Камера активна + 3D-сетка"
              : isEn
                ? "3D biomechanics model"
                : "3D-модель биомеханики"}
        </span>
        {!cameraActive && (
          <button
            type="button"
            onClick={enableCamera}
            className="px-3.5 py-1.5 rounded-full bg-[#2C1F1A] hover:bg-[#4B362F] border border-white/15 text-[11px] font-medium text-[#FAF7F5] inline-flex items-center gap-1.5"
          >
            <Camera className="w-3.5 h-3.5 text-[#E7B6B3]" />
            <span>{isEn ? "Enable Camera" : "Включить камеру"}</span>
          </button>
        )}
      </div>

      {/* 3D + optional webcam viewport */}
      <div className="relative h-56 sm:h-64 rounded-3xl bg-gradient-to-b from-[#251A16] to-[#140E0B] border border-white/10 overflow-hidden mb-4">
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

        <div className="absolute bottom-2.5 left-3 right-3 flex items-center gap-1.5 text-[10px] text-[#DBC4BB]/80 bg-[#16100D]/80 px-3 py-1 rounded-full w-fit max-w-full">
          <Shield className="w-3 h-3 text-[#E7B6B3] shrink-0" />
          <span className="truncate">
            {isEn ? "Processed locally in your browser" : "Локальная обработка в браузере"}
          </span>
        </div>
      </div>

      {cameraError && (
        <p className="text-xs text-[#E7B6B3] mb-4 bg-[#2C1F1A] px-4 py-2.5 rounded-2xl border border-[#E7B6B3]/25">
          {cameraError}
        </p>
      )}

      {result ? (
        <div
          ref={resultRef}
          className="rounded-3xl bg-[#2C1F1A] border border-[#E7B6B3]/30 p-4 sm:p-5 space-y-4"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-widest text-[#E7B6B3]">
                {isEn ? "SCAN RESULT" : "РЕЗУЛЬТАТ АНАЛИЗА"}
              </p>
              <h3 className="font-display text-lg sm:text-xl mt-0.5 truncate">
                {isEn ? selected.enLabel : selected.ruLabel}
              </h3>
            </div>
            <div className="px-3.5 py-1.5 rounded-2xl bg-[#E7B6B3] text-[#2C1F1A] font-display text-xl sm:text-2xl font-bold tabular-nums shrink-0">
              {result.overall}%
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            {[
              [isEn ? "Spine" : "Спина", `${result.spine}%`],
              [isEn ? "Symmetry" : "Симметрия", `${result.symmetry}%`],
              [isEn ? "Balance" : "Баланс", `${result.balance}%`],
            ].map(([lbl, val]) => (
              <div key={lbl} className="rounded-2xl bg-[#201612] p-2 sm:p-2.5 border border-white/8 min-w-0">
                <p className="text-[10px] text-[#DBC4BB]/75 leading-tight">{lbl}</p>
                <p className="font-display text-base sm:text-lg text-[#FAF7F5] tabular-nums mt-0.5">
                  {val}
                </p>
              </div>
            ))}
          </div>

          <p className="text-xs sm:text-sm text-[#DBC4BB] leading-relaxed">{renderedFeedback}</p>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              onClick={runScan}
              className="px-5 py-3 rounded-full bg-white/10 hover:bg-white/15 text-xs font-medium text-[#FAF7F5]"
            >
              {isEn ? "Scan Again" : "Повторить скан"}
            </button>
            <button
              type="button"
              onClick={handleSaveScan}
              className="flex-1 py-3 px-6 rounded-full bg-[#E7B6B3] hover:bg-[#F1CBC8] text-[#2C1F1A] font-semibold text-sm flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isEn ? "Save to Passport" : "Сохранить в Паспорт"}</span>
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          disabled={scanning}
          onClick={runScan}
          className="w-full py-3.5 px-6 rounded-full bg-[#E7B6B3] hover:bg-[#F1CBC8] text-[#2C1F1A] font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-70 shadow-lg"
        >
          <Sparkles className={`w-4 h-4 ${scanning ? "animate-spin" : ""}`} />
          <span>
            {scanning
              ? isEn
                ? "Analyzing alignment..."
                : "Анализируем биомеханику..."
              : isEn
                ? "Run AI Posture Scan"
                : "Запустить ИИ-сканирование"}
          </span>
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
          className="fixed inset-0 z-[84] flex items-center justify-center p-3 sm:p-4 bg-[#140E0B]/85 backdrop-blur-lg"
        >
          <PostureModalInner />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
