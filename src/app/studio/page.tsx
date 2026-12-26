"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Flame,
  Play,
  Droplets,
  Plus,
  Minus,
  Moon,
  Heart,
  Footprints,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Salad,
  Plane,
  BatteryCharging,
  Calendar,
  Watch,
  ScanLine,
  UserCheck,
  Trash2,
  Check,
  Flower2,
  RefreshCw,
  Video,
} from "lucide-react";
import {
  addScheduleItem,
  addSteps,
  addWater,
  deleteScheduleItem,
  quickLoginDemo,
  setCyclePhase,
  toggleFocusTag,
  toggleScheduleItem,
  toggleWearableConnection,
  updateUserProfile,
  upsertTodayCheckin,
} from "@/lib/db";
import { daysAgoDate } from "@/lib/db/seed";
import type { CyclePhase, DailyCheckin } from "@/lib/db/types";
import { useWelchi } from "@/components/providers/WelchiProvider";
import { ThreeWellnessOrb } from "@/components/three/ThreeWellnessOrb";

const ALL_FOCUS_TAGS = ["Мобильность", "Ягодицы", "Осанка", "Кор", "Восстановление", "Сон"];
const MOOD_OPTIONS: DailyCheckin["mood"][] = ["Сияние", "Баланс", "Спокойствие", "Усталость"];

const WEARABLES = [
  { id: "apple_watch", name: "Apple Watch", metric: "Пульс, шаги, кольца" },
  { id: "oura", name: "Oura Ring", metric: "Сон, HRV, ресурс" },
  { id: "garmin", name: "Garmin", metric: "Тренировки, стресс" },
  { id: "whoop", name: "WHOOP", metric: "Нагрузка и восстановление" },
];

const CYCLE_PHASES: { id: CyclePhase; label: string; tip: string }[] = [
  {
    id: "menstrual",
    label: "Менструальная",
    tip: "Приоритет: мягкая растяжка, тепло, железо и отдых без высокой нагрузки.",
  },
  {
    id: "follicular",
    label: "Фолликулярная",
    tip: "Рост эстрогена и энергии: отличное время для пилатеса и прогресса в силе.",
  },
  {
    id: "ovulation",
    label: "Овуляция",
    tip: "Пик ресурса: смело выбирайте «Силу и Рельеф» с гирей и активный темп.",
  },
  {
    id: "luteal",
    label: "Лютеиновая",
    tip: "Фокус на осанку, магний, сложные углеводы и раннее восстановление.",
  },
];

function formatSleep(hours: number) {
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  return `${h}ч ${String(m).padStart(2, "0")}м`;
}

export default function StudioPage() {
  const {
    isReady,
    user,
    workouts,
    workoutLogs,
    todayMeals,
    todayCheckin,
    scheduleItems,
    postureScans,
    wellnessScore,
    openAuthModal,
    openWorkoutPlayer,
    openPostureModal,
    notify,
  } = useWelchi();

  const [newTime, setNewTime] = useState("18:30");
  const [newTitle, setNewTitle] = useState("");
  const [scoreBreakdownOpen, setScoreBreakdownOpen] = useState(false);
  const [activeMetric, setActiveMetric] = useState<"sleep" | "recovery" | "steps">("steps");
  const [syncingSensors, setSyncingSensors] = useState(false);

  const todayMacros = useMemo(
    () =>
      todayMeals.reduce(
        (acc, m) => ({
          calories: acc.calories + m.calories,
          protein: acc.protein + m.protein,
          carbs: acc.carbs + m.carbs,
          fat: acc.fat + m.fat,
        }),
        { calories: 0, protein: 0, carbs: 0, fat: 0 }
      ),
    [todayMeals]
  );

  const weeklyBars = useMemo(() => {
    if (!isReady) return [];
    const days = [6, 5, 4, 3, 2, 1, 0].map((offset) => {
      const dateStr = daysAgoDate(offset);
      const d = new Date();
      d.setDate(d.getDate() - offset);
      const label = d.toLocaleDateString("ru-RU", { weekday: "short" });
      const minutes = workoutLogs
        .filter((l) => l.date === dateStr)
        .reduce((sum, l) => sum + l.durationMin, 0);
      return { dateStr, label, minutes, isToday: offset === 0 };
    });
    const maxMin = Math.max(30, ...days.map((d) => d.minutes));
    return days.map((d) => ({ ...d, heightPct: Math.round((d.minutes / maxMin) * 100) }));
  }, [isReady, workoutLogs]);

  const adaptiveWorkout = useMemo(() => {
    if (!user) return workouts[0];
    if (user.travelMode) {
      return workouts.find((w) => w.id === "wk-hotel-reset") ?? workouts[0];
    }
    if (user.recoveryMode || (user.cycleTrackingEnabled && user.cyclePhase === "menstrual")) {
      return workouts.find((w) => w.id === "wk-candlelit-unwind") ?? workouts[0];
    }
    if (user.cycleTrackingEnabled && user.cyclePhase === "ovulation") {
      return workouts.find((w) => w.id === "wk-kettlebell-sculpt") ?? workouts[0];
    }
    return workouts.find((w) => w.id === "wk-morning-sculpt") ?? workouts[0];
  }, [user, workouts]);

  if (!isReady) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-[#F2ECE8]">
        <div className="w-8 h-8 rounded-full border-2 border-[#2C1F1A] border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-[76vh] bg-[#F2ECE8] flex items-center justify-center px-4 py-14">
        <div className="max-w-lg w-full rounded-[2rem] bg-[#2C1F1A] text-[#FAF7F5] p-8 sm:p-10 text-center shadow-2xl border border-[#DBC4BB]/20 space-y-6">
          <div className="w-14 h-14 mx-auto rounded-full bg-[#E7B6B3]/20 flex items-center justify-center">
            <UserCheck className="w-7 h-7 text-[#E7B6B3]" />
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#E7B6B3]">МОЙ ДЕНЬ · WELCHI OS</p>
            <h1 className="font-display text-3xl font-light mt-2">
              Ваш персональный центр здоровья
            </h1>
            <p className="text-sm text-[#DBC4BB]/85 mt-2 leading-relaxed">
              Войдите или создайте локальный профиль, чтобы отслеживать Индекс благополучия, сон,
              шаги, цикл, носимые устройства и расписание.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={() => openAuthModal("login")}
              className="flex-1 py-3.5 px-6 rounded-full bg-[#E7B6B3] hover:bg-[#F1CBC8] text-[#2C1F1A] font-semibold text-sm"
            >
              Войти
            </button>
            <button
              type="button"
              onClick={() => openAuthModal("register")}
              className="flex-1 py-3.5 px-6 rounded-full bg-white/10 hover:bg-white/15 text-[#FAF7F5] font-medium text-sm"
            >
              Регистрация
            </button>
          </div>
          <button
            type="button"
            onClick={async () => {
              const res = await quickLoginDemo("eva@welchi.app");
              if (res.ok) notify("Вы вошли как Ева Линдквист (демо).");
            }}
            className="text-xs text-[#E7B6B3] hover:underline"
          >
            Или открыть сразу профиль Евы Линдквист (демо)
          </button>
        </div>
      </div>
    );
  }

  const waterMl = todayCheckin?.waterMl ?? 1500;
  const waterPct = Math.min(100, Math.round((waterMl / Math.max(1, user.dailyWaterTargetMl)) * 100));
  const steps = todayCheckin?.steps ?? 6240;
  const recovery = todayCheckin?.recoveryScore ?? 82;
  const sleepHours = todayCheckin?.sleepHours ?? 8.2;
  const mood = todayCheckin?.mood ?? "Баланс";
  const activeFocus = todayCheckin?.focusTags ?? ["Мобильность", "Ягодицы", "Осанка"];
  const activePhaseMeta = CYCLE_PHASES.find((c) => c.id === user.cyclePhase) ?? CYCLE_PHASES[1];

  async function handleAddSchedule(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !newTitle.trim()) return;
    await addScheduleItem({
      userId: user.id,
      time: newTime,
      title: newTitle,
      category: "Ритуал",
      durationMin: 20,
    });
    setNewTitle("");
    notify("Событие добавлено в Умное расписание.");
  }

  async function handleSyncRecovery() {
    if (!user || syncingSensors) return;
    setSyncingSensors(true);
    setTimeout(async () => {
      const nextRecovery = Math.min(96, Math.max(74, Math.round(70 + sleepHours * 1.6)));
      await upsertTodayCheckin(user.id, { recoveryScore: nextRecovery });
      setSyncingSensors(false);
      notify(`Биометрия обновлена: ресурс ${nextRecovery}%, пульс покоя ${user.restingHr} уд/м.`);
    }, 600);
  }

  return (
    <div className="min-h-screen bg-[#F2ECE8] pb-16 overflow-x-hidden">
      {/* DARK ESPRESSO PERSONAL DASHBOARD HERO */}
      <section className="bg-gradient-to-b from-[#1A120F] via-[#221713] to-[#2C1F1A] text-[#FAF7F5] border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-start">
            {/* Left Column: Greeting, Wellness Score 3D Orb, 3 Clean Metric Cards + Interactive Stepper */}
            <div className="lg:col-span-7 space-y-5 min-w-0">
              <div className="space-y-3">
                <p className="text-[11px] uppercase tracking-[0.22em] text-[#E7B6B3]">
                  ВАШ ЕЖЕДНЕВНЫЙ ВЕЛНЕС
                </p>
                <h1 className="font-display text-3xl sm:text-5xl font-light leading-tight">
                  Доброе утро, {user.name.split(" ")[0]}.
                </h1>
                <p className="text-sm text-[#DBC4BB]/80">Уделите время себе сегодня.</p>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="px-3.5 py-2 rounded-full bg-white/8 border border-white/10 inline-flex items-center gap-2 text-xs whitespace-nowrap">
                    <Flame className="w-4 h-4 text-[#E7B6B3] shrink-0" />
                    <span className="font-semibold tabular-nums">{user.streakDays} дн. серия</span>
                  </span>
                  <button
                    type="button"
                    onClick={openPostureModal}
                    aria-label="Запустить 3D-анализ осанки"
                    className="px-3.5 py-2 rounded-full bg-[#E7B6B3]/18 hover:bg-[#E7B6B3]/28 border border-[#E7B6B3]/35 text-xs font-medium text-[#E7B6B3] inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <ScanLine className="w-4 h-4 shrink-0" />
                    <span>3D-осанка</span>
                  </button>
                </div>
              </div>

              {/* Wellness Score + Live Three.js Orb */}
              <div className="rounded-3xl bg-white/5 border border-white/10 p-4 sm:p-6 overflow-hidden">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs text-[#DBC4BB]/80">Индекс благополучия</p>
                    <div className="flex items-baseline gap-1.5 mt-1 whitespace-nowrap">
                      <span className="font-display text-4xl sm:text-6xl font-light text-[#E7B6B3] tabular-nums">
                        {wellnessScore.overall}
                      </span>
                      <span className="text-sm sm:text-base text-[#DBC4BB]/70">/ 100</span>
                    </div>
                    <p className="text-xs sm:text-sm text-[#DBC4BB]/85 mt-1 leading-snug">
                      Вы формируете отличные привычки.
                    </p>
                    <button
                      type="button"
                      onClick={() => setScoreBreakdownOpen((v) => !v)}
                      className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-[#E7B6B3] hover:text-white underline underline-offset-4 whitespace-nowrap"
                    >
                      <span>{scoreBreakdownOpen ? "Скрыть детали" : "Разбор 6 показателей"}</span>
                      <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                    </button>
                  </div>

                  <div className="relative w-24 h-24 sm:w-36 sm:h-36 shrink-0">
                    <ThreeWellnessOrb
                      score={wellnessScore.overall}
                      tone="blush"
                      className="w-full h-full"
                    />
                    <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
                      <Check className="w-5 h-5 sm:w-6 sm:h-6 text-[#FAF7F5] drop-shadow" />
                    </span>
                  </div>
                </div>

                {scoreBreakdownOpen && (
                  <div className="mt-5 pt-4 border-t border-white/10 grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                    {[
                      ["Сон", wellnessScore.sleepScore],
                      ["Движение", wellnessScore.movementScore],
                      ["Питание", wellnessScore.nutritionScore],
                      ["Ресурс", wellnessScore.recoveryScore],
                      ["Стресс", wellnessScore.stressScore],
                      ["Ритм", wellnessScore.consistencyScore],
                    ].map(([label, val]) => (
                      <div key={label as string} className="rounded-2xl bg-[#1D1512] p-3 min-w-0">
                        <div className="flex items-center justify-between gap-2 text-[#DBC4BB] mb-1.5">
                          <span className="truncate text-[11px]">{label as string}</span>
                          <span className="font-semibold text-[#E7B6B3] tabular-nums shrink-0">
                            {val as number}
                          </span>
                        </div>
                        <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#E7B6B3]"
                            style={{ width: `${val as number}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 3 Clean Symmetrical Metric Tiles (Tap to adjust smoothly in the bar below!) */}
              <div className="space-y-3">
                <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveMetric("sleep")}
                    className={`rounded-2xl p-3 sm:p-4 text-left border transition-all min-w-0 ${
                      activeMetric === "sleep"
                        ? "bg-[#3E2C25] border-[#E7B6B3]/60 shadow-md"
                        : "bg-[#342520]/80 border-white/10 hover:border-white/25"
                    }`}
                  >
                    <Moon className="w-4 h-4 text-[#E7B6B3] mb-2" />
                    <p className="font-display text-base sm:text-2xl tabular-nums whitespace-nowrap">
                      {formatSleep(sleepHours)}
                    </p>
                    <p className="text-[11px] text-[#DBC4BB]/80 mt-0.5 truncate">Сон</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveMetric("recovery")}
                    className={`rounded-2xl p-3 sm:p-4 text-left border transition-all min-w-0 ${
                      activeMetric === "recovery"
                        ? "bg-[#3E2C25] border-[#E7B6B3]/60 shadow-md"
                        : "bg-[#342520]/80 border-white/10 hover:border-white/25"
                    }`}
                  >
                    <Heart className="w-4 h-4 text-[#E7B6B3] mb-2" />
                    <p className="font-display text-base sm:text-2xl tabular-nums whitespace-nowrap">
                      {recovery}%
                    </p>
                    <p className="text-[11px] text-[#DBC4BB]/80 mt-0.5 truncate">Ресурс</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveMetric("steps")}
                    className={`rounded-2xl p-3 sm:p-4 text-left border transition-all min-w-0 ${
                      activeMetric === "steps"
                        ? "bg-[#3E2C25] border-[#E7B6B3]/60 shadow-md"
                        : "bg-[#342520]/80 border-white/10 hover:border-white/25"
                    }`}
                  >
                    <Footprints className="w-4 h-4 text-[#E7B6B3] mb-2" />
                    <p className="font-display text-base sm:text-2xl tabular-nums whitespace-nowrap">
                      {steps.toLocaleString("ru-RU")}
                    </p>
                    <p className="text-[11px] text-[#DBC4BB]/80 mt-0.5 truncate">Движение</p>
                  </button>
                </div>

                {/* Spacious 44px Touch-Friendly Quick Control Bar for Selected Metric */}
                <div className="rounded-2xl bg-[#201612] border border-white/10 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                  {activeMetric === "sleep" && (
                    <>
                      <span className="text-xs text-[#DBC4BB]">
                        Длительность сна: <strong className="text-white">{formatSleep(sleepHours)}</strong>
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          aria-label="Уменьшить сон на 30 минут"
                          onClick={async () => {
                            const next = Math.max(4, Number((sleepHours - 0.5).toFixed(1)));
                            await upsertTodayCheckin(user.id, { sleepHours: next });
                            notify(`Сон обновлён: ${formatSleep(next)}.`, "info");
                          }}
                          className="h-9 px-3.5 rounded-full bg-white/10 hover:bg-white/18 text-xs font-semibold text-[#FAF7F5] inline-flex items-center gap-1"
                        >
                          <Minus className="w-3.5 h-3.5" /> 30 мин
                        </button>
                        <button
                          type="button"
                          aria-label="Увеличить сон на 30 минут"
                          onClick={async () => {
                            const next = Math.min(12, Number((sleepHours + 0.5).toFixed(1)));
                            await upsertTodayCheckin(user.id, { sleepHours: next });
                            notify(`Сон обновлён: ${formatSleep(next)}.`);
                          }}
                          className="h-9 px-3.5 rounded-full bg-[#E7B6B3] hover:bg-[#F1CBC8] text-xs font-semibold text-[#2C1F1A] inline-flex items-center gap-1"
                        >
                          <Plus className="w-3.5 h-3.5" /> 30 мин
                        </button>
                      </div>
                    </>
                  )}

                  {activeMetric === "recovery" && (
                    <>
                      <span className="text-xs text-[#DBC4BB]">
                        Пульс покоя <strong className="text-white">{user.restingHr} уд/м</strong> ·
                        HRV <strong className="text-white">{user.hrvMs} мс</strong>
                      </span>
                      <button
                        type="button"
                        disabled={syncingSensors}
                        onClick={handleSyncRecovery}
                        className="h-9 px-4 rounded-full bg-[#E7B6B3] hover:bg-[#F1CBC8] text-xs font-semibold text-[#2C1F1A] inline-flex items-center gap-1.5 disabled:opacity-60"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${syncingSensors ? "animate-spin" : ""}`} />
                        <span>{syncingSensors ? "Синхронизация..." : "Обновить ресурс"}</span>
                      </button>
                    </>
                  )}

                  {activeMetric === "steps" && (
                    <>
                      <span className="text-xs text-[#DBC4BB]">
                        Цель шагов:{" "}
                        <strong className="text-white tabular-nums">
                          {steps.toLocaleString("ru-RU")} /{" "}
                          {user.dailyStepsTarget.toLocaleString("ru-RU")}
                        </strong>
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={async () => {
                            const next = await addSteps(user.id, -500);
                            notify(`Шаги: ${next.toLocaleString("ru-RU")}.`, "info");
                          }}
                          className="h-9 px-3 rounded-full bg-white/10 hover:bg-white/18 text-xs font-semibold text-[#FAF7F5]"
                        >
                          -500
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            const next = await addSteps(user.id, 1000);
                            notify(`+1 000 шагов (всего ${next.toLocaleString("ru-RU")}).`);
                          }}
                          className="h-9 px-4 rounded-full bg-[#E7B6B3] hover:bg-[#F1CBC8] text-xs font-semibold text-[#2C1F1A]"
                        >
                          +1 000 шагов
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column: LIVE HD INSTRUCTOR VIDEO PERSONAL PLAN CARD */}
            <div className="lg:col-span-5 space-y-3 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-lg sm:text-xl text-[#FAF7F5]">
                  Ваш персональный план
                </h2>
                <span className="text-[10px] sm:text-[11px] px-2.5 py-1 rounded-full bg-[#E7B6B3]/20 text-[#E7B6B3] whitespace-nowrap shrink-0">
                  {user.travelMode
                    ? "Режим путешествий"
                    : user.recoveryMode
                      ? "Восстановление"
                      : "Адаптировано ИИ"}
                </span>
              </div>

              {adaptiveWorkout && (
                <div className="rounded-[2rem] overflow-hidden border border-white/12 bg-[#231915] shadow-2xl">
                  {/* Live Auto-Playing Instructor Video Viewport */}
                  <div className="relative aspect-video bg-black overflow-hidden">
                    <video
                      key={adaptiveWorkout.videoUrl}
                      src={adaptiveWorkout.videoUrl || "/videos/morning-sculpt.mp4"}
                      poster={adaptiveWorkout.coverImage}
                      autoPlay
                      loop
                      muted
                      playsInline
                      className="w-full h-full object-cover"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#231915]/70 via-transparent to-[#16100D]/30" />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#16100D]/80 backdrop-blur-md border border-[#E7B6B3]/35 text-[10px] font-semibold text-[#E7B6B3] inline-flex items-center gap-1.5">
                      <Video className="w-3 h-3" /> HD Видео · {adaptiveWorkout.coachName}
                    </span>
                  </div>

                  {/* Clean Dedicated Info + CTA Footer (Zero overlap over video!) */}
                  <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
                    <div className="min-w-0">
                      <p className="font-display text-lg sm:text-xl text-[#FAF7F5] leading-snug">
                        {adaptiveWorkout.title}
                      </p>
                      <p className="text-xs text-[#DBC4BB]/80 mt-1">
                        {adaptiveWorkout.category} · {adaptiveWorkout.durationMin} мин ·{" "}
                        {adaptiveWorkout.calories} ккал
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => openWorkoutPlayer(adaptiveWorkout.id)}
                      className="w-full sm:w-auto justify-center px-6 py-3 rounded-full bg-[#E7B6B3] hover:bg-[#F1CBC8] text-[#2C1F1A] text-xs font-bold inline-flex items-center gap-2 shrink-0 shadow-lg"
                    >
                      <Play className="w-3.5 h-3.5 fill-[#2C1F1A]" />
                      <span>Смотреть и начать</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* BODY OF WELCHI OS DASHBOARD */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-7 space-y-6">
        {/* ADAPTIVE MODES & WOMEN'S WELLNESS */}
        <section id="modes" className="scroll-mt-24 grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 rounded-3xl bg-[#FAF7F5] border border-[#E5D9D1] p-5 sm:p-6 space-y-4 overflow-hidden">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#8D7366]">
                АДАПТИВНЫЕ РЕЖИМЫ
              </p>
              <h2 className="font-display text-xl text-[#2C1F1A] mt-0.5">
                Подстройка под ритм жизни
              </h2>
            </div>

            <div className="space-y-3">
              <button
                type="button"
                onClick={async () => {
                  const next = !user.travelMode;
                  await updateUserProfile(user.id, { travelMode: next, recoveryMode: false });
                  notify(
                    next
                      ? "Режим путешествий включён: видео-план обновлён для отеля."
                      : "Режим путешествий отключён.",
                    "info"
                  );
                }}
                className={`w-full p-4 rounded-2xl border flex items-center justify-between gap-3 text-left transition-all ${
                  user.travelMode
                    ? "bg-[#2C1F1A] text-[#FAF7F5] border-[#2C1F1A]"
                    : "bg-white hover:bg-[#F5EFEA] border-[#E5D9D1] text-[#2C1F1A]"
                }`}
              >
                <div className="flex items-start gap-3 min-w-0">
                  <Plane
                    className={`w-5 h-5 shrink-0 mt-0.5 ${
                      user.travelMode ? "text-[#E7B6B3]" : "text-[#8D7366]"
                    }`}
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">Режим путешествий</p>
                    <p
                      className={`text-xs leading-snug mt-0.5 ${
                        user.travelMode ? "text-[#DBC4BB]/80" : "text-[#8D7366]"
                      }`}
                    >
                      Короткие сессии без инвентаря для отелей и перелётов
                    </p>
                  </div>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-[11px] font-semibold shrink-0 whitespace-nowrap ${
                    user.travelMode ? "bg-[#E7B6B3] text-[#2C1F1A]" : "bg-[#EFE7E1] text-[#4B362F]"
                  }`}
                >
                  {user.travelMode ? "Вкл" : "Выкл"}
                </span>
              </button>

              <button
                type="button"
                onClick={async () => {
                  const next = !user.recoveryMode;
                  await updateUserProfile(user.id, { recoveryMode: next, travelMode: false });
                  notify(
                    next
                      ? "Режим восстановления активен: нагрузка смягчена."
                      : "Режим восстановления отключён.",
                    "info"
                  );
                }}
                className={`w-full p-4 rounded-2xl border flex items-center justify-between gap-3 text-left transition-all ${
                  user.recoveryMode
                    ? "bg-[#2C1F1A] text-[#FAF7F5] border-[#2C1F1A]"
                    : "bg-white hover:bg-[#F5EFEA] border-[#E5D9D1] text-[#2C1F1A]"
                }`}
              >
                <div className="flex items-start gap-3 min-w-0">
                  <BatteryCharging
                    className={`w-5 h-5 shrink-0 mt-0.5 ${
                      user.recoveryMode ? "text-[#E7B6B3]" : "text-[#8D7366]"
                    }`}
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">Режим восстановления</p>
                    <p
                      className={`text-xs leading-snug mt-0.5 ${
                        user.recoveryMode ? "text-[#DBC4BB]/80" : "text-[#8D7366]"
                      }`}
                    >
                      Бережная растяжка и дыхание при усталости
                    </p>
                  </div>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-[11px] font-semibold shrink-0 whitespace-nowrap ${
                    user.recoveryMode
                      ? "bg-[#E7B6B3] text-[#2C1F1A]"
                      : "bg-[#EFE7E1] text-[#4B362F]"
                  }`}
                >
                  {user.recoveryMode ? "Вкл" : "Выкл"}
                </span>
              </button>
            </div>
          </div>

          {/* Women's Wellness Cycle Sync (Clear ON / OFF visual state!) */}
          <div className="lg:col-span-7 rounded-3xl bg-[#FAF7F5] border border-[#E5D9D1] p-5 sm:p-6 space-y-4 overflow-hidden">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-widest text-[#8D7366] flex items-center gap-1.5">
                  <Flower2 className="w-3.5 h-3.5 shrink-0" /> ЖЕНСКОЕ ЗДОРОВЬЕ
                </p>
                <h2 className="font-display text-xl text-[#2C1F1A] mt-0.5">
                  Синхронизация с фазой цикла
                </h2>
              </div>
              <button
                type="button"
                onClick={async () => {
                  const next = !user.cycleTrackingEnabled;
                  await updateUserProfile(user.id, { cycleTrackingEnabled: next });
                  notify(
                    next
                      ? "Синхронизация цикла включена: план адаптируется по фазам."
                      : "Синхронизация цикла приостановлена.",
                    "info"
                  );
                }}
                className={`px-4 py-2 rounded-full text-xs font-semibold shrink-0 whitespace-nowrap transition-colors ${
                  user.cycleTrackingEnabled
                    ? "bg-[#2C1F1A] text-[#E7B6B3]"
                    : "bg-[#EFE7E1] hover:bg-[#E4D6CD] text-[#4B362F]"
                }`}
              >
                {user.cycleTrackingEnabled ? "Включено" : "Включить"}
              </button>
            </div>

            {user.cycleTrackingEnabled ? (
              <>
                <div className="grid grid-cols-2 xl:grid-cols-4 gap-2">
                  {CYCLE_PHASES.map((ph) => {
                    const selected = user.cyclePhase === ph.id;
                    return (
                      <button
                        key={ph.id}
                        type="button"
                        onClick={async () => {
                          await setCyclePhase(user.id, ph.id);
                          notify(`Фаза цикла обновлена: ${ph.label}. План адаптирован.`);
                        }}
                        className={`py-2.5 px-2 sm:px-3 rounded-2xl text-[11px] sm:text-xs font-medium border transition-all text-center ${
                          selected
                            ? "bg-[#E7B6B3] text-[#2C1F1A] border-[#E7B6B3] font-semibold"
                            : "bg-white text-[#4B362F] border-[#E5D9D1] hover:border-[#8D7366]"
                        }`}
                      >
                        {ph.label}
                      </button>
                    );
                  })}
                </div>

                <div className="rounded-2xl bg-[#F2ECE8] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="text-xs sm:text-sm text-[#4B362F] leading-relaxed">
                    <strong className="text-[#2C1F1A]">{activePhaseMeta.label} фаза:</strong>{" "}
                    {activePhaseMeta.tip}
                  </p>
                  <Link
                    href="/coach"
                    className="px-4 py-2.5 rounded-full bg-[#2C1F1A] text-[#FAF7F5] text-xs font-semibold shrink-0 self-start sm:self-center whitespace-nowrap"
                  >
                    Спросить ИИ-коуча
                  </Link>
                </div>
              </>
            ) : (
              <div className="rounded-2xl bg-[#F2ECE8] border border-dashed border-[#DBC4BB] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-xs sm:text-sm text-[#8D7366] leading-relaxed">
                  Адаптация по циклу сейчас отключена. Тренировочный план строится на основе сна,
                  восстановления и выбранных режимов.
                </p>
                <button
                  type="button"
                  onClick={async () => {
                    await updateUserProfile(user.id, { cycleTrackingEnabled: true });
                    notify("Синхронизация цикла включена.");
                  }}
                  className="px-4 py-2.5 rounded-full bg-[#2C1F1A] hover:bg-[#4B362F] text-[#FAF7F5] text-xs font-semibold shrink-0 self-start sm:self-center whitespace-nowrap"
                >
                  Активировать
                </button>
              </div>
            )}
          </div>
        </section>

        {/* SMART SCHEDULING (Zero collisions on 360px!) + WEARABLES (Deterministic HRV!) */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 rounded-3xl bg-[#FAF7F5] border border-[#E5D9D1] p-5 sm:p-6 space-y-4 overflow-hidden">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-widest text-[#8D7366] flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 shrink-0" /> УМНОЕ РАСПИСАНИЕ
                </p>
                <h2 className="font-display text-xl text-[#2C1F1A] mt-0.5">
                  Ритуалы в календаре дня
                </h2>
              </div>
              <span className="text-xs font-medium text-[#8D7366] tabular-nums whitespace-nowrap shrink-0 pt-1">
                {scheduleItems.filter((s) => s.completed).length} / {scheduleItems.length} готово
              </span>
            </div>

            <div className="space-y-2.5">
              {scheduleItems.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl bg-white border border-[#ECE2DC] p-3.5 sm:px-4 sm:py-3.5 space-y-2.5"
                >
                  {/* Row 1: Checkbox, Time, Full Wrapping Title, Trash */}
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() => toggleScheduleItem(item.id)}
                      aria-label={`Отметить ${item.title}`}
                      className={`mt-0.5 w-6 h-6 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                        item.completed
                          ? "bg-[#2C1F1A] border-[#2C1F1A] text-[#E7B6B3]"
                          : "border-[#DBC4BB] hover:border-[#2C1F1A]"
                      }`}
                    >
                      {item.completed && <Check className="w-3.5 h-3.5" />}
                    </button>
                    <span className="mt-0.5 text-xs font-bold text-[#8D7366] tabular-nums shrink-0">
                      {item.time}
                    </span>
                    <p
                      className={`flex-1 min-w-0 text-sm font-medium leading-snug ${
                        item.completed ? "line-through text-[#8D7366]" : "text-[#2C1F1A]"
                      }`}
                    >
                      {item.title}
                    </p>
                    <button
                      type="button"
                      onClick={() => deleteScheduleItem(item.id)}
                      aria-label={`Удалить ${item.title}`}
                      className="p-1.5 -mt-1 -mr-1 text-[#8D7366] hover:text-rose-700 shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Row 2: Category Meta + Start Video Pill cleanly separated */}
                  <div className="pl-9 flex items-center justify-between gap-2">
                    <span className="text-xs text-[#8D7366] truncate">
                      {item.category} · {item.durationMin} мин
                    </span>
                    {item.workoutId && (
                      <button
                        type="button"
                        onClick={() => openWorkoutPlayer(item.workoutId!)}
                        className="px-3.5 py-1.5 rounded-full bg-[#E7B6B3]/45 hover:bg-[#E7B6B3] text-[#2C1F1A] text-xs font-semibold inline-flex items-center gap-1 shrink-0 whitespace-nowrap"
                      >
                        <Play className="w-3 h-3 fill-current" />
                        <span>Старт</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={handleAddSchedule} className="flex flex-col sm:flex-row gap-2 pt-2">
              <label htmlFor="sch-time" className="sr-only">
                Время
              </label>
              <input
                id="sch-time"
                name="scheduleTime"
                type="time"
                value={newTime}
                onChange={(e) => setNewTime(e.target.value)}
                className="px-3.5 py-2.5 rounded-full bg-white border border-[#DBC4BB] text-xs text-[#2C1F1A]"
              />
              <label htmlFor="sch-title" className="sr-only">
                Название ритуала
              </label>
              <input
                id="sch-title"
                name="scheduleTitle"
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Добавить прогулку, массаж или дыхание..."
                className="flex-1 px-4 py-2.5 rounded-full bg-white border border-[#DBC4BB] text-xs text-[#2C1F1A]"
              />
              <button
                type="submit"
                className="px-5 py-2.5 rounded-full bg-[#2C1F1A] hover:bg-[#4B362F] text-[#FAF7F5] text-xs font-semibold shrink-0 whitespace-nowrap"
              >
                + В расписание
              </button>
            </form>
          </div>

          {/* Wearable Integration */}
          <div className="lg:col-span-5 rounded-3xl bg-[#2C1F1A] text-[#FAF7F5] p-5 sm:p-6 space-y-4 overflow-hidden">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs uppercase tracking-widest text-[#E7B6B3] flex items-center gap-1.5">
                  <Watch className="w-3.5 h-3.5 shrink-0" /> НОСИМЫЕ УСТРОЙСТВА
                </p>
                <h2 className="font-display text-xl mt-0.5">Синхронизация датчиков</h2>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-white/8 text-[11px] font-semibold text-[#E7B6B3] tabular-nums whitespace-nowrap shrink-0">
                HRV {user.hrvMs} мс
              </span>
            </div>

            <div className="space-y-2.5">
              {WEARABLES.map((w) => {
                const on = user.connectedWearables.includes(w.id);
                return (
                  <button
                    key={w.id}
                    type="button"
                    onClick={async () => {
                      const connected = await toggleWearableConnection(user.id, w.id);
                      notify(
                        connected
                          ? `${w.name} подключён. Биометрия обновлена.`
                          : `${w.name} отключён.`,
                        connected ? "success" : "info"
                      );
                    }}
                    className={`w-full rounded-2xl p-3.5 border flex items-center justify-between gap-3 text-left transition-colors ${
                      on
                        ? "bg-[#3C2B25] border-[#E7B6B3]/45"
                        : "bg-[#211713] border-white/8 hover:border-white/20"
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate">{w.name}</p>
                      <p className="text-[11px] text-[#DBC4BB]/70 truncate">{w.metric}</p>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-[11px] font-semibold shrink-0 whitespace-nowrap ${
                        on ? "bg-[#E7B6B3] text-[#2C1F1A]" : "bg-white/10 text-[#DBC4BB]"
                      }`}
                    >
                      {on ? "Синхрон." : "Подключить"}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* HYDRATION, MOOD (Clean 2x2 Grid!), FOCUS & LEVEL 7-DAY CHART */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 rounded-3xl bg-[#FAF7F5] border border-[#E5D9D1] p-5 sm:p-6 space-y-5 overflow-hidden">
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-display text-lg text-[#2C1F1A] flex items-center gap-2">
                  <Droplets className="w-4 h-4 text-[#8D7366] shrink-0" /> Гидратация
                </h2>
                <span className="text-xs font-semibold tabular-nums text-[#4B362F] whitespace-nowrap">
                  {waterMl} / {user.dailyWaterTargetMl} мл
                </span>
              </div>
              <div className="mt-2.5 h-3 rounded-full bg-[#EDE4DD] overflow-hidden">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-[#8D7366] to-[#E7B6B3]"
                  animate={{ width: `${waterPct}%` }}
                />
              </div>
              <div className="grid grid-cols-3 gap-2 mt-3">
                <button
                  type="button"
                  aria-label="Уменьшить воду на 250 мл"
                  onClick={async () => {
                    await addWater(user.id, -250);
                    notify("Убрано 250 мл воды.", "info");
                  }}
                  className="py-2.5 px-2 rounded-xl bg-[#F2ECE8] hover:bg-[#E7DCD5] text-xs font-medium text-[#4B362F] flex items-center justify-center gap-1 whitespace-nowrap"
                >
                  <Minus className="w-3.5 h-3.5 shrink-0" /> 250 мл
                </button>
                <button
                  type="button"
                  aria-label="Добавить 250 мл воды"
                  onClick={async () => {
                    await addWater(user.id, 250);
                    notify("Добавлено +250 мл воды.");
                  }}
                  className="py-2.5 px-2 rounded-xl bg-[#2C1F1A] hover:bg-[#4B362F] text-xs font-semibold text-[#FAF7F5] flex items-center justify-center gap-1 whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5 shrink-0" /> 250 мл
                </button>
                <button
                  type="button"
                  aria-label="Добавить 500 мл воды"
                  onClick={async () => {
                    await addWater(user.id, 500);
                    notify("Добавлено +500 мл (бутылка).");
                  }}
                  className="py-2.5 px-2 rounded-xl bg-[#E7B6B3] hover:bg-[#F1CBC8] text-xs font-semibold text-[#2C1F1A] flex items-center justify-center gap-1 whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5 shrink-0" /> 500 мл
                </button>
              </div>
            </div>

            {/* Clean 2x2 Mood Grid: ZERO text bleed at 360px, 375px, 390px, 1024px! */}
            <div className="pt-4 border-t border-[#ECE2DC] space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#8D7366]">
                Настроение дня
              </p>
              <div className="grid grid-cols-2 gap-2">
                {MOOD_OPTIONS.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={async () => {
                      await upsertTodayCheckin(user.id, { mood: m });
                      notify(`Настроение отмечено: ${m}.`);
                    }}
                    className={`py-2.5 px-3 rounded-2xl text-xs font-medium transition-colors text-center ${
                      mood === m
                        ? "bg-[#2C1F1A] text-[#E7B6B3] font-semibold shadow-xs"
                        : "bg-[#F2ECE8] hover:bg-[#E7DCD5] text-[#4B362F]"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>

              <p className="text-xs font-semibold uppercase tracking-wider text-[#8D7366] pt-2">
                Фокус сегодня
              </p>
              <div className="flex flex-wrap gap-2">
                {ALL_FOCUS_TAGS.map((tag) => {
                  const on = activeFocus.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={async () => {
                        const next = await toggleFocusTag(user.id, tag);
                        notify(`Фокус дня: ${next.join(", ")}.`);
                      }}
                      className={`px-3.5 py-1.5 rounded-full text-xs border transition-colors ${
                        on
                          ? "bg-[#2C1F1A] text-[#E7B6B3] border-[#2C1F1A]"
                          : "bg-white text-[#4B362F] border-[#DBC4BB]"
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 7-Day Chart (100% Level Fixed-Height Tracks!) + Summary Cards */}
          <div className="lg:col-span-7 space-y-6">
            <div className="rounded-3xl bg-[#FAF7F5] border border-[#E5D9D1] p-5 sm:p-6 overflow-hidden">
              <div className="flex items-start justify-between gap-3 mb-5">
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-widest text-[#8D7366]">
                    ПОСЛЕДНИЕ 7 ДНЕЙ
                  </p>
                  <h2 className="font-display text-xl text-[#2C1F1A] mt-0.5">Активные минуты</h2>
                </div>
                <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#EDE4DD] text-[#4B362F] tabular-nums whitespace-nowrap shrink-0">
                  {weeklyBars.reduce((s, b) => s + b.minutes, 0)} мин
                </span>
              </div>

              <div className="grid grid-cols-7 gap-2 sm:gap-4">
                {weeklyBars.map((bar) => (
                  <div key={bar.dateStr} className="flex flex-col items-center gap-2">
                    <span className="h-4 leading-4 text-[10px] font-medium text-[#8D7366] tabular-nums whitespace-nowrap">
                      {bar.minutes > 0 ? `${bar.minutes}м` : "\u00A0"}
                    </span>
                    <div className="w-full max-w-[36px] h-24 flex items-end bg-[#EFE7E1] rounded-2xl overflow-hidden p-1">
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{
                          height: `${Math.max(bar.minutes > 0 ? 18 : 8, bar.heightPct)}%`,
                        }}
                        className={`w-full rounded-xl ${
                          bar.isToday
                            ? "bg-[#E7B6B3]"
                            : bar.minutes > 0
                              ? "bg-[#2C1F1A]"
                              : "bg-[#DBC4BB]/50"
                        }`}
                      />
                    </div>
                    <span
                      className={`text-[11px] uppercase ${
                        bar.isToday ? "font-bold text-[#2C1F1A]" : "text-[#8D7366]"
                      }`}
                    >
                      {bar.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-3xl bg-[#FAF7F5] border border-[#E5D9D1] p-5 flex flex-col justify-between gap-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#8D7366] flex items-center gap-1.5">
                    <Salad className="w-4 h-4 shrink-0" /> Питание сегодня
                  </span>
                  <span className="text-xs font-semibold tabular-nums text-[#2C1F1A] whitespace-nowrap">
                    {todayMacros.protein} г белка
                  </span>
                </div>
                <p className="font-display text-2xl tabular-nums text-[#2C1F1A]">
                  {todayMacros.calories}{" "}
                  <span className="text-xs font-sans text-[#8D7366]">
                    / {user.dailyCalorieTarget} ккал
                  </span>
                </p>
                <Link
                  href="/nutrition"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2C1F1A] hover:text-[#8D7366]"
                >
                  <span>Открыть ИИ-сканер и дневник</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="rounded-3xl bg-[#2C1F1A] text-[#FAF7F5] p-5 flex flex-col justify-between gap-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-[#E7B6B3] flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 shrink-0" /> Паспорт здоровья
                  </span>
                  <span className="text-[11px] text-[#DBC4BB] whitespace-nowrap">
                    {postureScans[0] ? `Осанка ${postureScans[0].overallScore}%` : "Готов"}
                  </span>
                </div>
                <p className="text-xs text-[#DBC4BB]/85 leading-relaxed">
                  Все цели, привычки, сканы осанки и история прогресса в одном паспорте.
                </p>
                <Link
                  href="/profile"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E7B6B3]"
                >
                  <span>Открыть Паспорт и БД</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Recent Workouts (Full-Width Titles & Quotes, Zero Cutoffs!) */}
        {workoutLogs.length > 0 && (
          <section className="rounded-3xl bg-[#FAF7F5] border border-[#E5D9D1] p-5 sm:p-6 space-y-4">
            <h2 className="font-display text-xl text-[#2C1F1A] flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-[#8D7366]" /> Недавние тренировки
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {workoutLogs.slice(0, 6).map((log) => (
                <div
                  key={log.id}
                  className="rounded-2xl bg-white border border-[#ECE2DC] p-4 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#EFE7E1] text-[10px] font-semibold text-[#4B362F]">
                      {log.category}
                    </span>
                    <span className="text-[11px] text-[#8D7366] tabular-nums whitespace-nowrap">
                      {log.date}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-[#2C1F1A] leading-snug">{log.title}</p>
                  <p className="text-xs text-[#8D7366] tabular-nums">
                    {log.durationMin} мин · {log.caloriesBurned} ккал · {log.mood}
                  </p>
                  {log.notes && (
                    <p className="text-xs text-[#4B362F]/85 italic leading-relaxed">
                      &laquo;{log.notes}&raquo;
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
