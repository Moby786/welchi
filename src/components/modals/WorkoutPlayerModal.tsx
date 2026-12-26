"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  X,
  Play,
  Pause,
  SkipForward,
  SkipBack,
  Volume2,
  VolumeX,
  CheckCircle2,
  Flame,
  Clock,
  Sparkles,
  Wind,
} from "lucide-react";
import { logCompletedWorkout } from "@/lib/db";
import type { Workout, WorkoutLog } from "@/lib/db/types";
import { useWelchi } from "@/components/providers/WelchiProvider";

function playSpaChime(enabled: boolean, freq = 528) {
  if (!enabled || typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.14, ctx.currentTime + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.9);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.92);
  } catch {
    // Ignore autoplay blocks
  }
}

function formatMMSS(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

function WorkoutPlayerContent({ workout }: { workout: Workout }) {
  const { closeWorkoutPlayer, user, openAuthModal, notify } = useWelchi();

  const [stepIndex, setStepIndex] = useState(0);
  const [remainingSec, setRemainingSec] = useState(workout.steps[0]?.durationSec ?? 60);
  const [isPlaying, setIsPlaying] = useState(true);
  const [speedMultiplier, setSpeedMultiplier] = useState<1 | 10>(1);
  const [soundOn, setSoundOn] = useState(true);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [showCompleteView, setShowCompleteView] = useState(false);
  const [mood, setMood] = useState<WorkoutLog["mood"]>("Энергия");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const soundRef = useRef(soundOn);

  useEffect(() => {
    soundRef.current = soundOn;
  }, [soundOn]);

  const currentStep = workout.steps[stepIndex];

  const advanceStep = useCallback(() => {
    if (stepIndex + 1 < workout.steps.length) {
      const nextIdx = stepIndex + 1;
      setStepIndex(nextIdx);
      setRemainingSec(workout.steps[nextIdx].durationSec);
      playSpaChime(soundRef.current, 528);
    } else {
      setIsPlaying(false);
      setShowCompleteView(true);
      playSpaChime(soundRef.current, 660);
    }
  }, [workout, stepIndex]);

  useEffect(() => {
    if (!isPlaying || showCompleteView) return;
    const tickMs = speedMultiplier === 10 ? 100 : 1000;
    const id = setInterval(() => {
      setElapsedSec((prev) => prev + 1);
      setRemainingSec((prev) => {
        if (prev <= 1) {
          advanceStep();
          return 0;
        }
        return prev - 1;
      });
    }, tickMs);
    return () => clearInterval(id);
  }, [isPlaying, showCompleteView, speedMultiplier, advanceStep]);

  // Exact aligned duration and kcal used in summary, toast, and DB persistence
  const effectiveDurationMin = Math.max(
    Math.min(workout.durationMin, Math.ceil(elapsedSec / 60)),
    Math.round(workout.durationMin * 0.5)
  );
  const effectiveCalories = Math.max(
    25,
    Math.round((effectiveDurationMin / Math.max(1, workout.durationMin)) * workout.calories)
  );

  async function handleSaveWorkout() {
    if (!user) {
      closeWorkoutPlayer();
      openAuthModal("login");
      notify("Войдите, чтобы сохранить завершённую тренировку в студию.", "info");
      return;
    }

    setSaving(true);
    try {
      await logCompletedWorkout({
        userId: user.id,
        workout,
        durationMin: effectiveDurationMin,
        mood,
        notes,
      });
      notify(
        `Завершено: «${workout.title}» (${effectiveDurationMin} мин · +${effectiveCalories} ккал).`
      );
      closeWorkoutPlayer();
    } finally {
      setSaving(false);
    }
  }

  const totalStepSec = currentStep?.durationSec ?? 1;
  const stepPct = Math.max(0, Math.min(100, ((totalStepSec - remainingSec) / totalStepSec) * 100));
  const ringRadius = 74;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const strokeDashoffset = ringCircumference * (1 - stepPct / 100);

  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 16, scale: 0.97 }}
      transition={{ type: "spring", stiffness: 300, damping: 28 }}
      className="relative w-full max-w-2xl max-h-[94vh] overflow-y-auto rounded-[2rem] bg-[#1D1512] text-[#FAF7F5] border border-[#DBC4BB]/20 shadow-2xl overflow-hidden"
    >
      <div className="relative h-36 sm:h-44 overflow-hidden">
        <img
          src={workout.coverImage}
          alt={workout.title}
          className="w-full h-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1D1512] via-[#1D1512]/55 to-transparent" />
        <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
          <span className="px-3 py-1 rounded-full bg-[#2C1F1A]/85 border border-[#DBC4BB]/25 text-[11px] uppercase tracking-wider text-[#E7B6B3] truncate max-w-[55%]">
            {workout.category} · {workout.coachName}
          </span>
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setSpeedMultiplier((prev) => (prev === 1 ? 10 : 1))}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                speedMultiplier === 10
                  ? "bg-[#E7B6B3] text-[#2C1F1A] border-[#E7B6B3]"
                  : "bg-[#2C1F1A]/85 text-[#DBC4BB] border-white/15 hover:border-[#E7B6B3]"
              }`}
            >
              {speedMultiplier === 10 ? "10x Быстро" : "1x Таймер"}
            </button>
            <button
              type="button"
              onClick={() => setSoundOn((s) => !s)}
              aria-label={soundOn ? "Выключить звук" : "Включить звук"}
              className="w-9 h-9 rounded-full bg-[#2C1F1A]/85 border border-white/15 flex items-center justify-center text-[#DBC4BB] hover:text-white"
            >
              {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={closeWorkoutPlayer}
              aria-label="Закрыть плеер"
              className="w-9 h-9 rounded-full bg-[#2C1F1A]/85 border border-white/15 flex items-center justify-center text-[#DBC4BB] hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className="absolute bottom-3 left-5 right-5">
          <h2 className="font-display text-2xl sm:text-3xl font-light text-[#FAF7F5]">
            {workout.title}
          </h2>
          <p className="text-xs sm:text-sm text-[#DBC4BB]/80 mt-0.5">
            {workout.durationMin} мин · {workout.calories} ккал · Инвентарь: {workout.equipment}
          </p>
        </div>
      </div>

      <div className="p-5 sm:p-7">
        {!showCompleteView && currentStep ? (
          <>
            <div className="flex gap-1.5 mb-6">
              {workout.steps.map((st, i) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => {
                    setStepIndex(i);
                    setRemainingSec(st.durationSec);
                  }}
                  aria-label={`Перейти к шагу ${i + 1}: ${st.name}`}
                  className="flex-1 h-1.5 rounded-full overflow-hidden bg-white/10"
                >
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      i < stepIndex
                        ? "w-full bg-[#E7B6B3]"
                        : i === stepIndex
                          ? "bg-[#E7B6B3]"
                          : "w-0"
                    }`}
                    style={i === stepIndex ? { width: `${stepPct}%` } : undefined}
                  />
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
              <div className="sm:col-span-5 flex flex-col items-center justify-center">
                <div className="relative w-44 h-44 flex items-center justify-center">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 180 180">
                    <circle
                      cx="90"
                      cy="90"
                      r={ringRadius}
                      fill="none"
                      stroke="rgba(219, 196, 187, 0.14)"
                      strokeWidth="8"
                    />
                    <circle
                      cx="90"
                      cy="90"
                      r={ringRadius}
                      fill="none"
                      stroke="#E7B6B3"
                      strokeWidth="8"
                      strokeLinecap="round"
                      strokeDasharray={ringCircumference}
                      strokeDashoffset={strokeDashoffset}
                      className="transition-all duration-300"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-[11px] uppercase tracking-widest text-[#DBC4BB]/70">
                      Шаг {stepIndex + 1} / {workout.steps.length}
                    </span>
                    <span className="font-display text-4xl font-light tabular-nums text-[#FAF7F5] mt-1">
                      {formatMMSS(remainingSec)}
                    </span>
                    <span className="text-[11px] text-[#E7B6B3] mt-1">
                      {isPlaying ? "В движении" : "Пауза"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="sm:col-span-7 space-y-4">
                <div>
                  <span className="inline-block px-2.5 py-1 rounded-full bg-[#4B362F]/70 text-[11px] text-[#E7B6B3] tracking-wide mb-2">
                    {currentStep.targetArea}
                  </span>
                  <h3 className="font-display text-xl sm:text-2xl text-[#FAF7F5]">
                    {currentStep.name}
                  </h3>
                  <p className="text-sm text-[#DBC4BB]/90 leading-relaxed mt-2">{currentStep.cue}</p>
                </div>

                <div className="rounded-2xl bg-[#2C1F1A] border border-[#DBC4BB]/15 p-3.5 flex items-start gap-3">
                  <Wind className="w-4 h-4 text-[#E7B6B3] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-[#DBC4BB]/70">
                      Ритм дыхания
                    </p>
                    <p className="text-xs sm:text-sm text-[#FAF7F5] mt-0.5">
                      {currentStep.breathCue}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-7 pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  disabled={stepIndex === 0}
                  onClick={() => {
                    const prevIdx = Math.max(0, stepIndex - 1);
                    setStepIndex(prevIdx);
                    setRemainingSec(workout.steps[prevIdx].durationSec);
                  }}
                  aria-label="Предыдущее упражнение"
                  className="w-11 h-11 rounded-full bg-[#2C1F1A] border border-white/15 flex items-center justify-center text-[#FAF7F5] hover:border-[#E7B6B3] disabled:opacity-35"
                >
                  <SkipBack className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  className="h-12 px-7 rounded-full bg-[#E7B6B3] hover:bg-[#F1CBC8] text-[#2C1F1A] font-semibold text-sm flex items-center gap-2 shadow-lg shadow-[#E7B6B3]/20"
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  <span>{isPlaying ? "Пауза" : "Продолжить"}</span>
                </button>

                <button
                  type="button"
                  onClick={advanceStep}
                  aria-label="Следующее упражнение"
                  className="w-11 h-11 rounded-full bg-[#2C1F1A] border border-white/15 flex items-center justify-center text-[#FAF7F5] hover:border-[#E7B6B3]"
                >
                  <SkipForward className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setShowCompleteView(true);
                  playSpaChime(soundOn, 660);
                }}
                className="px-4 py-2.5 rounded-full bg-[#4B362F] hover:bg-[#5E453D] text-xs sm:text-sm font-medium text-[#FAF7F5] flex items-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4 text-[#E7B6B3]" />
                <span>Завершить и записать</span>
              </button>
            </div>
          </>
        ) : (
          <div className="space-y-6">
            <div className="text-center">
              <div className="w-14 h-14 mx-auto rounded-full bg-[#E7B6B3]/20 border border-[#E7B6B3]/40 flex items-center justify-center mb-3">
                <Sparkles className="w-7 h-7 text-[#E7B6B3]" />
              </div>
              <h3 className="font-display text-2xl sm:text-3xl font-light text-[#FAF7F5]">
                Практика завершена
              </h3>
              <p className="text-sm text-[#DBC4BB]/85 mt-1">
                Прекрасная работа. Сохраните сессию, чтобы обновить Индекс благополучия и серию.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-[#2C1F1A] p-4 border border-white/10 flex items-center gap-3">
                <Clock className="w-5 h-5 text-[#E7B6B3]" />
                <div>
                  <p className="text-xs text-[#DBC4BB]/70">Засчитано времени</p>
                  <p className="text-lg font-semibold tabular-nums">{effectiveDurationMin} мин</p>
                </div>
              </div>
              <div className="rounded-2xl bg-[#2C1F1A] p-4 border border-white/10 flex items-center gap-3">
                <Flame className="w-5 h-5 text-[#E7B6B3]" />
                <div>
                  <p className="text-xs text-[#DBC4BB]/70">Расход энергии</p>
                  <p className="text-lg font-semibold tabular-nums">{effectiveCalories} ккал</p>
                </div>
              </div>
            </div>

            <div>
              <span className="block text-xs uppercase tracking-wider text-[#DBC4BB]/80 mb-2">
                Как ощущается тело?
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(["Энергия", "Спокойствие", "Сила", "Восстановление"] as WorkoutLog["mood"][]).map(
                  (m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setMood(m)}
                      className={`py-2.5 px-3 rounded-xl text-xs font-medium border transition-all ${
                        mood === m
                          ? "bg-[#E7B6B3] text-[#2C1F1A] border-[#E7B6B3]"
                          : "bg-[#2C1F1A] text-[#DBC4BB] border-white/10 hover:border-[#DBC4BB]/40"
                      }`}
                    >
                      {m}
                    </button>
                  )
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="workout-notes"
                className="block text-xs uppercase tracking-wider text-[#DBC4BB]/80 mb-2"
              >
                Заметка в дневник (по желанию)
              </label>
              <textarea
                id="workout-notes"
                name="notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Появилась лёгкость в плечах и спине..."
                className="w-full rounded-2xl bg-[#2C1F1A] border border-white/15 px-4 py-3 text-sm text-[#FAF7F5] placeholder:text-[#DBC4BB]/40 focus:outline-none focus:border-[#E7B6B3]"
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => setShowCompleteView(false)}
                className="sm:w-auto px-5 py-3 rounded-full bg-white/10 hover:bg-white/15 text-sm text-[#DBC4BB]"
              >
                Назад к плееру
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={handleSaveWorkout}
                className="flex-1 py-3.5 px-6 rounded-full bg-[#E7B6B3] hover:bg-[#F1CBC8] text-[#2C1F1A] font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{saving ? "Сохраняем..." : "Сохранить в Мой день"}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}

export function WorkoutPlayerModal() {
  const { activeWorkoutId, workouts } = useWelchi();
  const workout = useMemo(
    () => workouts.find((w) => w.id === activeWorkoutId) ?? null,
    [workouts, activeWorkoutId]
  );

  return (
    <AnimatePresence>
      {workout && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[85] flex items-center justify-center p-3 sm:p-6 bg-[#140E0B]/90 backdrop-blur-lg"
        >
          <WorkoutPlayerContent key={workout.id} workout={workout} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
