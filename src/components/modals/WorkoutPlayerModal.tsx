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
  Maximize2,
  Mic,
  Video,
} from "lucide-react";
import { logCompletedWorkout } from "@/lib/db";
import type { Workout, WorkoutLog } from "@/lib/db/types";
import { localizeWorkout, tMood } from "@/lib/i18n/catalog";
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
    // Ignore browser audio restrictions
  }
}

function speakStepCue(enabled: boolean, text: string, lang: "ru" | "en") {
  if (!enabled || typeof window === "undefined" || !("speechSynthesis" in window)) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang === "en" ? "en-US" : "ru-RU";
    u.rate = 0.98;
    window.speechSynthesis.speak(u);
  } catch {
    // Ignore synthesis restrictions
  }
}

function formatMMSS(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

function WorkoutPlayerContent({ rawWorkout }: { rawWorkout: Workout }) {
  const { lang, closeWorkoutPlayer, user, openAuthModal, notify } = useWelchi();
  const isEn = lang === "en";
  const workout = useMemo(() => localizeWorkout(rawWorkout, lang), [rawWorkout, lang]);

  const [stepIndex, setStepIndex] = useState(0);
  const [remainingSec, setRemainingSec] = useState(rawWorkout.steps[0]?.durationSec ?? 60);
  const [isPlaying, setIsPlaying] = useState(true);
  const [videoSpeed, setVideoSpeed] = useState<0.75 | 1 | 1.25>(1);
  const [timerFast, setTimerFast] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [voiceGuideOn, setVoiceGuideOn] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [showCompleteView, setShowCompleteView] = useState(false);
  const [mood, setMood] = useState<WorkoutLog["mood"]>("Энергия");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const soundRef = useRef(soundOn);
  const voiceRef = useRef(voiceGuideOn);
  const langRef = useRef(lang);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    soundRef.current = soundOn;
  }, [soundOn]);

  useEffect(() => {
    voiceRef.current = voiceGuideOn;
  }, [voiceGuideOn]);

  useEffect(() => {
    langRef.current = lang;
  }, [lang]);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.playbackRate = videoSpeed;
    if (isPlaying && !showCompleteView) {
      vid.play().catch(() => {});
    } else {
      vid.pause();
    }
  }, [isPlaying, videoSpeed, showCompleteView]);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // Ignore
        }
      }
    };
  }, []);

  const currentStep = workout.steps[stepIndex];

  const advanceStep = useCallback(() => {
    if (stepIndex + 1 < workout.steps.length) {
      const nextIdx = stepIndex + 1;
      const nextStep = workout.steps[nextIdx];
      setStepIndex(nextIdx);
      setRemainingSec(nextStep.durationSec);
      playSpaChime(soundRef.current, 528);
      speakStepCue(voiceRef.current, `${nextStep.name}. ${nextStep.cue}`, langRef.current);
    } else {
      setIsPlaying(false);
      setShowCompleteView(true);
      playSpaChime(soundRef.current, 660);
      speakStepCue(
        voiceRef.current,
        langRef.current === "en"
          ? "Session complete. Beautiful work."
          : "Практика завершена. Прекрасная работа.",
        langRef.current
      );
    }
  }, [workout, stepIndex]);

  useEffect(() => {
    if (!isPlaying || showCompleteView) return;
    const tickMs = timerFast ? 100 : 1000;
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
  }, [isPlaying, showCompleteView, timerFast, advanceStep]);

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
      notify(
        isEn
          ? "Sign in to save completed sessions to your dashboard."
          : "Войдите, чтобы сохранить завершённую тренировку в студию.",
        "info"
      );
      return;
    }

    setSaving(true);
    try {
      await logCompletedWorkout({
        userId: user.id,
        workout: rawWorkout,
        durationMin: effectiveDurationMin,
        mood,
        notes,
      });
      notify(
        isEn
          ? `Completed: ${workout.title} (${effectiveDurationMin} min · +${effectiveCalories} kcal).`
          : `Завершено: «${workout.title}» (${effectiveDurationMin} мин · +${effectiveCalories} ккал).`
      );
      closeWorkoutPlayer();
    } finally {
      setSaving(false);
    }
  }

  function handleFullscreen() {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.requestFullscreen) {
      vid.requestFullscreen().catch(() => {});
    }
  }

  function toggleVoiceCoach() {
    const next = !voiceGuideOn;
    setVoiceGuideOn(next);
    if (next && currentStep) {
      speakStepCue(true, `${currentStep.name}. ${currentStep.cue} ${currentStep.breathCue}`, lang);
      notify(
        isEn ? "Instructor voice cues enabled." : "Голосовое сопровождение инструктора включено.",
        "info"
      );
    } else if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }

  const totalStepSec = currentStep?.durationSec ?? 1;
  const stepPct = Math.max(0, Math.min(100, ((totalStepSec - remainingSec) / totalStepSec) * 100));
  const ringRadius = 56;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const strokeDashoffset = ringCircumference * (1 - stepPct / 100);

  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 16, scale: 0.97 }}
      transition={{ type: "spring", stiffness: 300, damping: 28 }}
      className="relative w-full max-w-3xl max-h-[94vh] overflow-y-auto rounded-[2rem] bg-[#1D1512] text-[#FAF7F5] border border-[#DBC4BB]/20 shadow-2xl overflow-hidden"
    >
      {/* REAL 16:9 HD INSTRUCTOR VIDEO VIEWPORT */}
      <div className="relative aspect-video bg-black overflow-hidden">
        <video
          ref={videoRef}
          src={workout.videoUrl || "/videos/morning-sculpt.mp4"}
          poster={workout.coverImage}
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          className="w-full h-full object-cover"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#16100D]/60 via-transparent to-transparent" />

        {/* Top Bar Over Video */}
        <div className="absolute top-3 left-3 right-3 sm:top-4 sm:left-4 sm:right-4 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#16100D]/80 backdrop-blur-md border border-[#E7B6B3]/35 text-[11px] font-medium text-[#E7B6B3] truncate max-w-[54%] sm:max-w-[65%]">
            <Video className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{workout.coachName} · HD</span>
          </span>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={toggleVoiceCoach}
              title={isEn ? "Instructor voice guidance" : "Голосовые подсказки инструктора"}
              aria-label={isEn ? "Instructor voice guidance" : "Голосовые подсказки инструктора"}
              className={`h-8 px-2.5 rounded-full text-[11px] font-medium border inline-flex items-center gap-1 transition-colors ${
                voiceGuideOn
                  ? "bg-[#E7B6B3] text-[#2C1F1A] border-[#E7B6B3]"
                  : "bg-[#16100D]/80 text-[#DBC4BB] border-white/15 hover:border-[#E7B6B3]"
              }`}
            >
              <Mic className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {voiceGuideOn
                  ? isEn
                    ? "Voice On"
                    : "Голос вкл"
                  : isEn
                    ? "Voice"
                    : "Голос"}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setSoundOn((s) => !s)}
              aria-label={
                soundOn
                  ? isEn
                    ? "Mute chime"
                    : "Выключить гонг"
                  : isEn
                    ? "Enable chime"
                    : "Включить гонг"
              }
              className="w-8 h-8 rounded-full bg-[#16100D]/80 border border-white/15 flex items-center justify-center text-[#DBC4BB] hover:text-white"
            >
              {soundOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={handleFullscreen}
              aria-label={isEn ? "Fullscreen video" : "Видео на весь экран"}
              className="w-8 h-8 rounded-full bg-[#16100D]/80 border border-white/15 flex items-center justify-center text-[#DBC4BB] hover:text-white"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={closeWorkoutPlayer}
              aria-label={isEn ? "Close workout player" : "Закрыть плеер"}
              className="w-8 h-8 rounded-full bg-[#16100D]/80 border border-white/15 flex items-center justify-center text-[#DBC4BB] hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Dedicated Title & Playback Speed Bar cleanly below the video */}
      <div className="px-4 sm:px-6 py-3 bg-[#241A16] border-b border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="min-w-0">
          <h2 className="font-display text-lg sm:text-xl font-light text-[#FAF7F5] leading-snug">
            {workout.title}
          </h2>
          <p className="text-[11px] sm:text-xs text-[#DBC4BB]/80">
            {workout.durationMin} {isEn ? "min" : "мин"} · {workout.calories}{" "}
            {isEn ? "kcal" : "ккал"} · {workout.equipment}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          {([0.75, 1, 1.25] as const).map((rate) => (
            <button
              key={rate}
              type="button"
              onClick={() => setVideoSpeed(rate)}
              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors ${
                videoSpeed === rate
                  ? "bg-[#E7B6B3] text-[#2C1F1A] border-[#E7B6B3]"
                  : "bg-[#16100D]/75 text-[#DBC4BB] border-white/15 hover:border-[#E7B6B3]/40"
              }`}
            >
              {rate}x
            </button>
          ))}
          <button
            type="button"
            onClick={() => setTimerFast((f) => !f)}
            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors ${
              timerFast
                ? "bg-[#E7B6B3] text-[#2C1F1A] border-[#E7B6B3]"
                : "bg-[#16100D]/75 text-[#DBC4BB] border-white/15 hover:border-[#E7B6B3]/40"
            }`}
          >
            {timerFast ? (isEn ? "10x Demo" : "10x Демо") : isEn ? "Timer 1x" : "Таймер 1x"}
          </button>
        </div>
      </div>

      {/* BODY: STEP PROGRESS, COUNTDOWN & FORM CUES */}
      <div className="p-4 sm:p-6">
        {!showCompleteView && currentStep ? (
          <>
            <div className="flex gap-1.5 mb-5">
              {workout.steps.map((st, i) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => {
                    setStepIndex(i);
                    setRemainingSec(st.durationSec);
                    speakStepCue(voiceRef.current, `${st.name}. ${st.cue}`, lang);
                  }}
                  aria-label={isEn ? `Step ${i + 1}: ${st.name}` : `Шаг ${i + 1}: ${st.name}`}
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

            <div className="flex flex-col sm:flex-row gap-5 items-center">
              <div className="relative w-32 h-32 shrink-0 flex items-center justify-center">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 132 132">
                  <circle
                    cx="66"
                    cy="66"
                    r={ringRadius}
                    fill="none"
                    stroke="rgba(219, 196, 187, 0.14)"
                    strokeWidth="7"
                  />
                  <circle
                    cx="66"
                    cy="66"
                    r={ringRadius}
                    fill="none"
                    stroke="#E7B6B3"
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={strokeDashoffset}
                    className="transition-all duration-300"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-[10px] uppercase tracking-wider text-[#DBC4BB]/70">
                    {isEn ? `Step ${stepIndex + 1}/${workout.steps.length}` : `Шаг ${stepIndex + 1}/${workout.steps.length}`}
                  </span>
                  <span className="font-display text-2xl font-light tabular-nums text-[#FAF7F5] mt-0.5">
                    {formatMMSS(remainingSec)}
                  </span>
                  <span className="text-[10px] text-[#E7B6B3]">
                    {isPlaying ? (isEn ? "Active" : "Идёт") : isEn ? "Paused" : "Пауза"}
                  </span>
                </div>
              </div>

              <div className="flex-1 min-w-0 space-y-3 text-center sm:text-left">
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#4B362F]/75 text-[11px] text-[#E7B6B3] mb-1.5">
                    {currentStep.targetArea}
                  </span>
                  <h3 className="font-display text-lg sm:text-xl text-[#FAF7F5]">
                    {currentStep.name}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#DBC4BB]/90 leading-relaxed mt-1">
                    {currentStep.cue}
                  </p>
                </div>

                <div className="rounded-2xl bg-[#2C1F1A] border border-[#DBC4BB]/15 px-3.5 py-2.5 flex items-start gap-2.5 text-left">
                  <Wind className="w-4 h-4 text-[#E7B6B3] shrink-0 mt-0.5" />
                  <p className="text-xs text-[#FAF7F5] leading-snug">{currentStep.breathCue}</p>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  disabled={stepIndex === 0}
                  onClick={() => {
                    const prevIdx = Math.max(0, stepIndex - 1);
                    setStepIndex(prevIdx);
                    setRemainingSec(workout.steps[prevIdx].durationSec);
                  }}
                  aria-label={isEn ? "Previous step" : "Предыдущий шаг"}
                  className="w-10 h-10 rounded-full bg-[#2C1F1A] border border-white/15 flex items-center justify-center text-[#FAF7F5] disabled:opacity-35"
                >
                  <SkipBack className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  className="h-11 px-6 rounded-full bg-[#E7B6B3] hover:bg-[#F1CBC8] text-[#2C1F1A] font-semibold text-sm flex items-center gap-2 shadow-lg"
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  <span>
                    {isPlaying ? (isEn ? "Pause" : "Пауза") : isEn ? "Resume" : "Продолжить"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={advanceStep}
                  aria-label={isEn ? "Next step" : "Следующий шаг"}
                  className="w-10 h-10 rounded-full bg-[#2C1F1A] border border-white/15 flex items-center justify-center text-[#FAF7F5]"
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
                className="w-full sm:w-auto justify-center px-5 py-2.5 rounded-full bg-[#4B362F] hover:bg-[#5E453D] text-xs sm:text-sm font-medium text-[#FAF7F5] flex items-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4 text-[#E7B6B3]" />
                <span>{isEn ? "Complete & Log" : "Завершить и записать"}</span>
              </button>
            </div>
          </>
        ) : (
          <div className="space-y-5">
            <div className="text-center">
              <div className="w-12 h-12 mx-auto rounded-full bg-[#E7B6B3]/20 border border-[#E7B6B3]/40 flex items-center justify-center mb-2">
                <Sparkles className="w-6 h-6 text-[#E7B6B3]" />
              </div>
              <h3 className="font-display text-2xl font-light text-[#FAF7F5]">
                {isEn ? "Session Complete" : "Практика завершена"}
              </h3>
              <p className="text-xs sm:text-sm text-[#DBC4BB]/85 mt-1">
                {isEn
                  ? "Save this session to update your Wellness Score and daily streak."
                  : "Сохраните сессию, чтобы обновить Индекс благополучия и серию."}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-[#2C1F1A] p-3.5 border border-white/10 flex items-center gap-3">
                <Clock className="w-5 h-5 text-[#E7B6B3] shrink-0" />
                <div>
                  <p className="text-[11px] text-[#DBC4BB]/70">{isEn ? "Duration" : "Время"}</p>
                  <p className="text-base font-semibold tabular-nums">
                    {effectiveDurationMin} {isEn ? "min" : "мин"}
                  </p>
                </div>
              </div>
              <div className="rounded-2xl bg-[#2C1F1A] p-3.5 border border-white/10 flex items-center gap-3">
                <Flame className="w-5 h-5 text-[#E7B6B3] shrink-0" />
                <div>
                  <p className="text-[11px] text-[#DBC4BB]/70">{isEn ? "Energy" : "Расход"}</p>
                  <p className="text-base font-semibold tabular-nums">
                    {effectiveCalories} {isEn ? "kcal" : "ккал"}
                  </p>
                </div>
              </div>
            </div>

            <div>
              <span className="block text-xs uppercase tracking-wider text-[#DBC4BB]/80 mb-2">
                {isEn ? "How does your body feel?" : "Как ощущается тело?"}
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(["Энергия", "Спокойствие", "Сила", "Восстановление"] as WorkoutLog["mood"][]).map(
                  (m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setMood(m)}
                      className={`py-2.5 px-2 rounded-xl text-xs font-medium border transition-all ${
                        mood === m
                          ? "bg-[#E7B6B3] text-[#2C1F1A] border-[#E7B6B3]"
                          : "bg-[#2C1F1A] text-[#DBC4BB] border-white/10"
                      }`}
                    >
                      {tMood(m, lang)}
                    </button>
                  )
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="workout-notes"
                className="block text-xs uppercase tracking-wider text-[#DBC4BB]/80 mb-1.5"
              >
                {isEn ? "Session note (optional)" : "Заметка в дневник (по желанию)"}
              </label>
              <textarea
                id="workout-notes"
                name="notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={
                  isEn
                    ? "Shoulders and upper back feel light and open..."
                    : "Появилась лёгкость в плечах и спине..."
                }
                className="w-full rounded-2xl bg-[#2C1F1A] border border-white/15 px-4 py-2.5 text-sm text-[#FAF7F5] placeholder:text-[#DBC4BB]/40 focus:outline-none focus:border-[#E7B6B3]"
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={() => setShowCompleteView(false)}
                className="sm:w-auto px-5 py-3 rounded-full bg-white/10 hover:bg-white/15 text-sm text-[#DBC4BB]"
              >
                {isEn ? "Back to video" : "Назад к видео"}
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={handleSaveWorkout}
                className="flex-1 py-3.5 px-6 rounded-full bg-[#E7B6B3] hover:bg-[#F1CBC8] text-[#2C1F1A] font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {saving
                    ? isEn
                      ? "Saving..."
                      : "Сохраняем..."
                    : isEn
                      ? "Save to Today"
                      : "Сохранить в Мой день"}
                </span>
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
          className="fixed inset-0 z-[85] flex items-center justify-center p-2.5 sm:p-6 bg-[#140E0B]/92 backdrop-blur-lg"
        >
          <WorkoutPlayerContent key={workout.id} rawWorkout={workout} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
