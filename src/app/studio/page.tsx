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
import {
  localizeScheduleItem,
  localizeUser,
  localizeWorkout,
  localizeWorkoutLog,
  tCyclePhase,
  tFocusTag,
  tMood,
} from "@/lib/i18n/catalog";
import { useWelchi } from "@/components/providers/WelchiProvider";
import { ThreeWellnessOrb } from "@/components/three/ThreeWellnessOrb";

const ALL_FOCUS_TAGS = ["Мобильность", "Ягодицы", "Осанка", "Кор", "Восстановление", "Сон"];
const MOOD_OPTIONS: DailyCheckin["mood"][] = ["Сияние", "Баланс", "Спокойствие", "Усталость"];
const CYCLE_IDS: CyclePhase[] = ["menstrual", "follicular", "ovulation", "luteal"];

const WEARABLES = [
  { id: "apple_watch", name: "Apple Watch", ru: "Пульс, шаги, кольца", en: "Heart rate, steps, rings" },
  { id: "oura", name: "Oura Ring", ru: "Сон, HRV, ресурс", en: "Sleep, HRV, readiness" },
  { id: "garmin", name: "Garmin", ru: "Тренировки, стресс", en: "Workouts, body battery" },
  { id: "whoop", name: "WHOOP", ru: "Нагрузка и восстановление", en: "Strain & recovery" },
];

function formatSleep(hours: number, isEn: boolean) {
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  return isEn
    ? `${h}h ${String(m).padStart(2, "0")}m`
    : `${h}ч ${String(m).padStart(2, "0")}м`;
}

export default function StudioPage() {
  const {
    isReady,
    lang,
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

  const isEn = lang === "en";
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
      const label = d.toLocaleDateString(isEn ? "en-US" : "ru-RU", { weekday: "short" });
      const minutes = workoutLogs
        .filter((l) => l.date === dateStr)
        .reduce((sum, l) => sum + l.durationMin, 0);
      return { dateStr, label, minutes, isToday: offset === 0 };
    });
    const maxMin = Math.max(30, ...days.map((d) => d.minutes));
    return days.map((d) => ({ ...d, heightPct: Math.round((d.minutes / maxMin) * 100) }));
  }, [isReady, isEn, workoutLogs]);

  const rawAdaptiveWorkout = useMemo(() => {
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

  const adaptiveWorkout = useMemo(
    () => (rawAdaptiveWorkout ? localizeWorkout(rawAdaptiveWorkout, lang) : undefined),
    [rawAdaptiveWorkout, lang]
  );

  const displaySchedule = useMemo(
    () => scheduleItems.map((it) => localizeScheduleItem(it, lang)),
    [scheduleItems, lang]
  );

  const displayWorkoutLogs = useMemo(
    () => workoutLogs.slice(0, 6).map((l) => localizeWorkoutLog(l, lang)),
    [workoutLogs, lang]
  );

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
            <p className="text-xs uppercase tracking-[0.2em] text-[#E7B6B3]">
              {isEn ? "TODAY · WELCHI OS" : "МОЙ ДЕНЬ · WELCHI OS"}
            </p>
            <h1 className="font-display text-3xl font-light mt-2">
              {isEn ? "Your personal wellness hub" : "Ваш персональный центр здоровья"}
            </h1>
            <p className="text-sm text-[#DBC4BB]/85 mt-2 leading-relaxed">
              {isEn
                ? "Sign in or create a local profile to track your Wellness Score, sleep, steps, cycle phase, wearables, and daily schedule."
                : "Войдите или создайте локальный профиль, чтобы отслеживать Индекс благополучия, сон, шаги, цикл, носимые устройства и расписание."}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={() => openAuthModal("login")}
              className="flex-1 py-3.5 px-6 rounded-full bg-[#E7B6B3] hover:bg-[#F1CBC8] text-[#2C1F1A] font-semibold text-sm"
            >
              {isEn ? "Sign In" : "Войти"}
            </button>
            <button
              type="button"
              onClick={() => openAuthModal("register")}
              className="flex-1 py-3.5 px-6 rounded-full bg-white/10 hover:bg-white/15 text-[#FAF7F5] font-medium text-sm"
            >
              {isEn ? "Register" : "Регистрация"}
            </button>
          </div>
          <button
            type="button"
            onClick={async () => {
              const res = await quickLoginDemo("eva@welchi.app");
              if (res.ok) {
                notify(
                  isEn
                    ? "Signed in as Eva Lindqvist (demo)."
                    : "Вы вошли как Ева Линдквист (демо)."
                );
              }
            }}
            className="text-xs text-[#E7B6B3] hover:underline"
          >
            {isEn
              ? "Or open Eva Lindqvist's demo profile instantly"
              : "Или открыть сразу профиль Евы Линдквист (демо)"}
          </button>
        </div>
      </div>
    );
  }

  const displayUser = localizeUser(user, lang);
  const waterMl = todayCheckin?.waterMl ?? 1500;
  const waterPct = Math.min(100, Math.round((waterMl / Math.max(1, user.dailyWaterTargetMl)) * 100));
  const steps = todayCheckin?.steps ?? 6240;
  const recovery = todayCheckin?.recoveryScore ?? 82;
  const sleepHours = todayCheckin?.sleepHours ?? 8.2;
  const mood = todayCheckin?.mood ?? "Баланс";
  const activeFocus = todayCheckin?.focusTags ?? ["Мобильность", "Ягодицы", "Осанка"];
  const activePhaseMeta = tCyclePhase(user.cyclePhase, lang);

  async function handleAddSchedule(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !newTitle.trim()) return;
    await addScheduleItem({
      userId: user.id,
      time: newTime,
      title: newTitle,
      category: isEn ? "Ritual" : "Ритуал",
      durationMin: 20,
    });
    setNewTitle("");
    notify(
      isEn
        ? "Event added to your Smart Schedule."
        : "Событие добавлено в Умное расписание."
    );
  }

  async function handleSyncRecovery() {
    if (!user || syncingSensors) return;
    setSyncingSensors(true);
    setTimeout(async () => {
      const nextRecovery = Math.min(
        98,
        Math.max(70, Math.round(58 + sleepHours * 1.8 + (user.hrvMs - 56) * 0.9))
      );
      await upsertTodayCheckin(user.id, { recoveryScore: nextRecovery });
      setSyncingSensors(false);
      notify(
        isEn
          ? `Biometrics synced: recovery ${nextRecovery}%, resting HR ${user.restingHr} bpm.`
          : `Биометрия обновлена: ресурс ${nextRecovery}%, пульс покоя ${user.restingHr} уд/м.`
      );
    }, 500);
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
                  {isEn ? "YOUR DAILY WELLNESS" : "ВАШ ЕЖЕДНЕВНЫЙ ВЕЛНЕС"}
                </p>
                <h1 className="font-display text-3xl sm:text-5xl font-light leading-tight">
                  {isEn
                    ? `Good morning, ${displayUser.firstName}.`
                    : `Доброе утро, ${displayUser.firstName}.`}
                </h1>
                <p className="text-sm text-[#DBC4BB]/80">
                  {isEn ? "Let's make time for yourself today." : "Уделите время себе сегодня."}
                </p>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="px-3.5 py-2 rounded-full bg-white/8 border border-white/10 inline-flex items-center gap-2 text-xs whitespace-nowrap">
                    <Flame className="w-4 h-4 text-[#E7B6B3] shrink-0" />
                    <span className="font-semibold tabular-nums">
                      {isEn ? `${user.streakDays}-day streak` : `${user.streakDays} дн. серия`}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={openPostureModal}
                    aria-label={isEn ? "Launch 3D Posture Analysis" : "Запустить 3D-анализ осанки"}
                    className="px-3.5 py-2 rounded-full bg-[#E7B6B3]/18 hover:bg-[#E7B6B3]/28 border border-[#E7B6B3]/35 text-xs font-medium text-[#E7B6B3] inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <ScanLine className="w-4 h-4 shrink-0" />
                    <span>{isEn ? "3D Posture" : "3D-осанка"}</span>
                  </button>
                </div>
              </div>

              {/* Wellness Score + Live Three.js Orb */}
              <div className="rounded-3xl bg-white/5 border border-white/10 p-4 sm:p-6 overflow-hidden">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs text-[#DBC4BB]/80">
                      {isEn ? "Wellness Score" : "Индекс благополучия"}
                    </p>
                    <div className="flex items-baseline gap-1.5 mt-1 whitespace-nowrap">
                      <span className="font-display text-4xl sm:text-6xl font-light text-[#E7B6B3] tabular-nums">
                        {wellnessScore.overall}
                      </span>
                      <span className="text-sm sm:text-base text-[#DBC4BB]/70">/ 100</span>
                    </div>
                    <p className="text-xs sm:text-sm text-[#DBC4BB]/85 mt-1 leading-snug">
                      {isEn
                        ? "You are building great daily habits."
                        : "Вы формируете отличные привычки."}
                    </p>
                    <button
                      type="button"
                      onClick={() => setScoreBreakdownOpen((v) => !v)}
                      className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-[#E7B6B3] hover:text-white underline underline-offset-4 whitespace-nowrap"
                    >
                      <span>
                        {scoreBreakdownOpen
                          ? isEn
                            ? "Hide breakdown"
                            : "Скрыть детали"
                          : isEn
                            ? "6-metric breakdown"
                            : "Разбор 6 показателей"}
                      </span>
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
                      [isEn ? "Sleep" : "Сон", wellnessScore.sleepScore],
                      [isEn ? "Movement" : "Движение", wellnessScore.movementScore],
                      [isEn ? "Nutrition" : "Питание", wellnessScore.nutritionScore],
                      [isEn ? "Recovery" : "Ресурс", wellnessScore.recoveryScore],
                      [isEn ? "Stress" : "Стресс", wellnessScore.stressScore],
                      [isEn ? "Consistency" : "Ритм", wellnessScore.consistencyScore],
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

              {/* 3 Symmetrical Metric Tiles + Dedicated Quick Control Bar */}
              <div className="space-y-3">
                <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveMetric("sleep")}
                    className={`rounded-2xl p-3 sm:p-4 text-left border transition-all min-w-0 overflow-hidden ${
                      activeMetric === "sleep"
                        ? "bg-[#3E2C25] border-[#E7B6B3]/60 shadow-md"
                        : "bg-[#342520]/80 border-white/10 hover:border-white/25"
                    }`}
                  >
                    <Moon className="w-4 h-4 text-[#E7B6B3] mb-2" />
                    <p className="font-display text-base sm:text-2xl tabular-nums whitespace-nowrap">
                      {formatSleep(sleepHours, isEn)}
                    </p>
                    <p className="text-[11px] text-[#DBC4BB]/80 mt-0.5 truncate">
                      {isEn ? "Sleep" : "Сон"}
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveMetric("recovery")}
                    className={`rounded-2xl p-3 sm:p-4 text-left border transition-all min-w-0 overflow-hidden ${
                      activeMetric === "recovery"
                        ? "bg-[#3E2C25] border-[#E7B6B3]/60 shadow-md"
                        : "bg-[#342520]/80 border-white/10 hover:border-white/25"
                    }`}
                  >
                    <Heart className="w-4 h-4 text-[#E7B6B3] mb-2" />
                    <p className="font-display text-base sm:text-2xl tabular-nums whitespace-nowrap">
                      {recovery}%
                    </p>
                    <p className="text-[11px] text-[#DBC4BB]/80 mt-0.5 truncate">
                      {isEn ? "Recovery" : "Ресурс"}
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveMetric("steps")}
                    className={`rounded-2xl p-3 sm:p-4 text-left border transition-all min-w-0 overflow-hidden ${
                      activeMetric === "steps"
                        ? "bg-[#3E2C25] border-[#E7B6B3]/60 shadow-md"
                        : "bg-[#342520]/80 border-white/10 hover:border-white/25"
                    }`}
                  >
                    <Footprints className="w-4 h-4 text-[#E7B6B3] mb-2" />
                    <p className="font-display text-base sm:text-2xl tabular-nums whitespace-nowrap">
                      {steps.toLocaleString(isEn ? "en-US" : "ru-RU")}
                    </p>
                    <p className="text-[11px] text-[#DBC4BB]/80 mt-0.5 truncate">
                      {isEn ? "Movement" : "Движение"}
                    </p>
                  </button>
                </div>

                {/* Touch-Friendly Quick Control Bar for Selected Metric */}
                <div className="rounded-2xl bg-[#201612] border border-white/10 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                  {activeMetric === "sleep" && (
                    <>
                      <span className="text-xs text-[#DBC4BB]">
                        {isEn ? "Sleep duration:" : "Длительность сна:"}{" "}
                        <strong className="text-white">{formatSleep(sleepHours, isEn)}</strong>
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          aria-label={isEn ? "Decrease sleep by 30 minutes" : "Уменьшить сон на 30 минут"}
                          onClick={async () => {
                            const next = Math.max(4, Number((sleepHours - 0.5).toFixed(1)));
                            await upsertTodayCheckin(user.id, { sleepHours: next });
                            notify(
                              isEn
                                ? `Sleep updated: ${formatSleep(next, true)}.`
                                : `Сон обновлён: ${formatSleep(next, false)}.`,
                              "info"
                            );
                          }}
                          className="h-9 px-3.5 rounded-full bg-white/10 hover:bg-white/18 text-xs font-semibold text-[#FAF7F5] inline-flex items-center gap-1"
                        >
                          <Minus className="w-3.5 h-3.5" /> {isEn ? "30 min" : "30 мин"}
                        </button>
                        <button
                          type="button"
                          aria-label={isEn ? "Increase sleep by 30 minutes" : "Увеличить сон на 30 минут"}
                          onClick={async () => {
                            const next = Math.min(12, Number((sleepHours + 0.5).toFixed(1)));
                            await upsertTodayCheckin(user.id, { sleepHours: next });
                            notify(
                              isEn
                                ? `Sleep updated: ${formatSleep(next, true)}.`
                                : `Сон обновлён: ${formatSleep(next, false)}.`
                            );
                          }}
                          className="h-9 px-3.5 rounded-full bg-[#E7B6B3] hover:bg-[#F1CBC8] text-xs font-semibold text-[#2C1F1A] inline-flex items-center gap-1"
                        >
                          <Plus className="w-3.5 h-3.5" /> {isEn ? "30 min" : "30 мин"}
                        </button>
                      </div>
                    </>
                  )}

                  {activeMetric === "recovery" && (
                    <>
                      <span className="text-xs text-[#DBC4BB]">
                        {isEn ? "Resting HR" : "Пульс покоя"}{" "}
                        <strong className="text-white">
                          {user.restingHr} {isEn ? "bpm" : "уд/м"}
                        </strong>{" "}
                        · HRV{" "}
                        <strong className="text-white">
                          {user.hrvMs} {isEn ? "ms" : "мс"}
                        </strong>
                      </span>
                      <button
                        type="button"
                        disabled={syncingSensors}
                        onClick={handleSyncRecovery}
                        className="h-9 px-4 rounded-full bg-[#E7B6B3] hover:bg-[#F1CBC8] text-xs font-semibold text-[#2C1F1A] inline-flex items-center gap-1.5 disabled:opacity-60"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${syncingSensors ? "animate-spin" : ""}`} />
                        <span>
                          {syncingSensors
                            ? isEn
                              ? "Syncing..."
                              : "Синхронизация..."
                            : isEn
                              ? "Sync Recovery"
                              : "Обновить ресурс"}
                        </span>
                      </button>
                    </>
                  )}

                  {activeMetric === "steps" && (
                    <>
                      <span className="text-xs text-[#DBC4BB]">
                        {isEn ? "Daily step goal:" : "Цель шагов:"}{" "}
                        <strong className="text-white tabular-nums">
                          {steps.toLocaleString(isEn ? "en-US" : "ru-RU")} /{" "}
                          {user.dailyStepsTarget.toLocaleString(isEn ? "en-US" : "ru-RU")}
                        </strong>
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={async () => {
                            const next = await addSteps(user.id, -500);
                            notify(
                              isEn
                                ? `Steps: ${next.toLocaleString("en-US")}.`
                                : `Шаги: ${next.toLocaleString("ru-RU")}.`,
                              "info"
                            );
                          }}
                          className="h-9 px-3 rounded-full bg-white/10 hover:bg-white/18 text-xs font-semibold text-[#FAF7F5]"
                        >
                          -500
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            const next = await addSteps(user.id, 1000);
                            notify(
                              isEn
                                ? `+1,000 steps (${next.toLocaleString("en-US")} total).`
                                : `+1 000 шагов (всего ${next.toLocaleString("ru-RU")}).`
                            );
                          }}
                          className="h-9 px-4 rounded-full bg-[#E7B6B3] hover:bg-[#F1CBC8] text-xs font-semibold text-[#2C1F1A]"
                        >
                          {isEn ? "+1,000 steps" : "+1 000 шагов"}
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
                  {isEn ? "Your personalized plan" : "Ваш персональный план"}
                </h2>
                <span className="text-[10px] sm:text-[11px] px-2.5 py-1 rounded-full bg-[#E7B6B3]/20 text-[#E7B6B3] whitespace-nowrap shrink-0">
                  {user.travelMode
                    ? isEn
                      ? "Travel Mode"
                      : "Режим путешествий"
                    : user.recoveryMode
                      ? isEn
                        ? "Recovery Mode"
                        : "Восстановление"
                      : isEn
                        ? "AI Adapted"
                        : "Адаптировано ИИ"}
                </span>
              </div>

              {adaptiveWorkout && (
                <div className="rounded-[2rem] overflow-hidden border border-white/12 bg-[#231915] shadow-2xl">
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
                      <Video className="w-3 h-3" /> {isEn ? "HD Video" : "HD Видео"} ·{" "}
                      {adaptiveWorkout.coachName}
                    </span>
                  </div>

                  <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
                    <div className="min-w-0">
                      <p className="font-display text-lg sm:text-xl text-[#FAF7F5] leading-snug">
                        {adaptiveWorkout.title}
                      </p>
                      <p className="text-xs text-[#DBC4BB]/80 mt-1">
                        {adaptiveWorkout.displayCategory} · {adaptiveWorkout.durationMin}{" "}
                        {isEn ? "min" : "мин"} · {adaptiveWorkout.calories}{" "}
                        {isEn ? "kcal" : "ккал"}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => openWorkoutPlayer(adaptiveWorkout.id)}
                      className="w-full sm:w-auto justify-center px-6 py-3 rounded-full bg-[#E7B6B3] hover:bg-[#F1CBC8] text-[#2C1F1A] text-xs font-bold inline-flex items-center gap-2 shrink-0 shadow-lg"
                    >
                      <Play className="w-3.5 h-3.5 fill-[#2C1F1A]" />
                      <span>{isEn ? "Watch & Start" : "Смотреть и начать"}</span>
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
                {isEn ? "ADAPTIVE MODES" : "АДАПТИВНЫЕ РЕЖИМЫ"}
              </p>
              <h2 className="font-display text-xl text-[#2C1F1A] mt-0.5">
                {isEn ? "Adapted to your rhythm" : "Подстройка под ритм жизни"}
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
                      ? isEn
                        ? "Travel Mode enabled: video plan updated for hotel rooms."
                        : "Режим путешествий включён: видео-план обновлён для отеля."
                      : isEn
                        ? "Travel Mode turned off."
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
                    <p className="text-sm font-semibold">
                      {isEn ? "Travel Mode" : "Режим путешествий"}
                    </p>
                    <p
                      className={`text-xs leading-snug mt-0.5 ${
                        user.travelMode ? "text-[#DBC4BB]/80" : "text-[#8D7366]"
                      }`}
                    >
                      {isEn
                        ? "Short zero-equipment routines for hotels and flights"
                        : "Короткие сессии без инвентаря для отелей и перелётов"}
                    </p>
                  </div>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-[11px] font-semibold shrink-0 whitespace-nowrap ${
                    user.travelMode ? "bg-[#E7B6B3] text-[#2C1F1A]" : "bg-[#EFE7E1] text-[#4B362F]"
                  }`}
                >
                  {user.travelMode ? (isEn ? "On" : "Вкл") : isEn ? "Off" : "Выкл"}
                </span>
              </button>

              <button
                type="button"
                onClick={async () => {
                  const next = !user.recoveryMode;
                  await updateUserProfile(user.id, { recoveryMode: next, travelMode: false });
                  notify(
                    next
                      ? isEn
                        ? "Recovery Mode enabled: intensity softened."
                        : "Режим восстановления активен: нагрузка смягчена."
                      : isEn
                        ? "Recovery Mode turned off."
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
                    <p className="text-sm font-semibold">
                      {isEn ? "Recovery Mode" : "Режим восстановления"}
                    </p>
                    <p
                      className={`text-xs leading-snug mt-0.5 ${
                        user.recoveryMode ? "text-[#DBC4BB]/80" : "text-[#8D7366]"
                      }`}
                    >
                      {isEn
                        ? "Gentle stretching and breathwork on low-energy days"
                        : "Бережная растяжка и дыхание при усталости"}
                    </p>
                  </div>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-[11px] font-semibold shrink-0 whitespace-nowrap ${
                    user.recoveryMode ? "bg-[#E7B6B3] text-[#2C1F1A]" : "bg-[#EFE7E1] text-[#4B362F]"
                  }`}
                >
                  {user.recoveryMode ? (isEn ? "On" : "Вкл") : isEn ? "Off" : "Выкл"}
                </span>
              </button>
            </div>
          </div>

          {/* Women's Wellness Cycle Sync */}
          <div className="lg:col-span-7 rounded-3xl bg-[#FAF7F5] border border-[#E5D9D1] p-5 sm:p-6 space-y-4 overflow-hidden">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-widest text-[#8D7366] flex items-center gap-1.5">
                  <Flower2 className="w-3.5 h-3.5 shrink-0" />{" "}
                  {isEn ? "WOMEN'S WELLNESS" : "ЖЕНСКОЕ ЗДОРОВЬЕ"}
                </p>
                <h2 className="font-display text-xl text-[#2C1F1A] mt-0.5">
                  {isEn ? "Cycle phase synchronization" : "Синхронизация с фазой цикла"}
                </h2>
              </div>
              <button
                type="button"
                onClick={async () => {
                  const next = !user.cycleTrackingEnabled;
                  await updateUserProfile(user.id, { cycleTrackingEnabled: next });
                  notify(
                    next
                      ? isEn
                        ? "Cycle sync enabled: workouts now adapt by phase."
                        : "Синхронизация цикла включена: план адаптируется по фазам."
                      : isEn
                        ? "Cycle sync paused."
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
                {user.cycleTrackingEnabled
                  ? isEn
                    ? "Active"
                    : "Включено"
                  : isEn
                    ? "Enable"
                    : "Включить"}
              </button>
            </div>

            {user.cycleTrackingEnabled ? (
              <>
                <div className="grid grid-cols-2 xl:grid-cols-4 gap-2">
                  {CYCLE_IDS.map((phaseId) => {
                    const meta = tCyclePhase(phaseId, lang);
                    const selected = user.cyclePhase === phaseId;
                    return (
                      <button
                        key={phaseId}
                        type="button"
                        onClick={async () => {
                          await setCyclePhase(user.id, phaseId);
                          notify(
                            isEn
                              ? `Cycle phase updated: ${meta.label}. Plan adapted.`
                              : `Фаза цикла обновлена: ${meta.label}. План адаптирован.`
                          );
                        }}
                        className={`py-2.5 px-2 sm:px-3 rounded-2xl text-[11px] sm:text-xs font-medium border transition-all text-center ${
                          selected
                            ? "bg-[#E7B6B3] text-[#2C1F1A] border-[#E7B6B3] font-semibold"
                            : "bg-white text-[#4B362F] border-[#E5D9D1] hover:border-[#8D7366]"
                        }`}
                      >
                        {meta.label}
                      </button>
                    );
                  })}
                </div>

                <div className="rounded-2xl bg-[#F2ECE8] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="text-xs sm:text-sm text-[#4B362F] leading-relaxed">
                    <strong className="text-[#2C1F1A]">
                      {isEn ? `${activePhaseMeta.label} phase:` : `${activePhaseMeta.label} фаза:`}
                    </strong>{" "}
                    {activePhaseMeta.tip}
                  </p>
                  <Link
                    href="/coach"
                    className="px-4 py-2.5 rounded-full bg-[#2C1F1A] text-[#FAF7F5] text-xs font-semibold shrink-0 self-start sm:self-center whitespace-nowrap"
                  >
                    {isEn ? "Ask AI Coach" : "Спросить ИИ-коуча"}
                  </Link>
                </div>
              </>
            ) : (
              <div className="rounded-2xl bg-[#F2ECE8] border border-dashed border-[#DBC4BB] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-xs sm:text-sm text-[#8D7366] leading-relaxed">
                  {isEn
                    ? "Cycle adaptation is currently paused. Your daily plan is tailored from sleep, recovery, and active modes."
                    : "Адаптация по циклу сейчас отключена. Тренировочный план строится на основе сна, восстановления и выбранных режимов."}
                </p>
                <button
                  type="button"
                  onClick={async () => {
                    await updateUserProfile(user.id, { cycleTrackingEnabled: true });
                    notify(isEn ? "Cycle sync enabled." : "Синхронизация цикла включена.");
                  }}
                  className="px-4 py-2.5 rounded-full bg-[#2C1F1A] hover:bg-[#4B362F] text-[#FAF7F5] text-xs font-semibold shrink-0 self-start sm:self-center whitespace-nowrap"
                >
                  {isEn ? "Activate" : "Активировать"}
                </button>
              </div>
            )}
          </div>
        </section>

        {/* SMART SCHEDULING + WEARABLES */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 rounded-3xl bg-[#FAF7F5] border border-[#E5D9D1] p-5 sm:p-6 space-y-4 overflow-hidden">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-widest text-[#8D7366] flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 shrink-0" />{" "}
                  {isEn ? "SMART SCHEDULING" : "УМНОЕ РАСПИСАНИЕ"}
                </p>
                <h2 className="font-display text-xl text-[#2C1F1A] mt-0.5">
                  {isEn ? "Daily calendar rituals" : "Ритуалы в календаре дня"}
                </h2>
              </div>
              <span className="text-xs font-medium text-[#8D7366] tabular-nums whitespace-nowrap shrink-0 pt-1">
                {displaySchedule.filter((s) => s.completed).length} / {displaySchedule.length}{" "}
                {isEn ? "done" : "готово"}
              </span>
            </div>

            <div className="space-y-2.5">
              {displaySchedule.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl bg-white border border-[#ECE2DC] p-3.5 sm:px-4 sm:py-3.5 space-y-2.5"
                >
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() => toggleScheduleItem(item.id)}
                      aria-label={isEn ? `Toggle ${item.title}` : `Отметить ${item.title}`}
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
                      aria-label={isEn ? `Delete ${item.title}` : `Удалить ${item.title}`}
                      className="p-1.5 -mt-1 -mr-1 text-[#8D7366] hover:text-rose-700 shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="pl-9 flex items-center justify-between gap-2">
                    <span className="text-xs text-[#8D7366] truncate">
                      {item.displayCategory} · {item.durationMin} {isEn ? "min" : "мин"}
                    </span>
                    {item.workoutId ? (
                      <button
                        type="button"
                        onClick={() => openWorkoutPlayer(item.workoutId!)}
                        className="px-3.5 py-1.5 rounded-full bg-[#E7B6B3]/45 hover:bg-[#E7B6B3] text-[#2C1F1A] text-xs font-semibold inline-flex items-center gap-1 shrink-0 whitespace-nowrap"
                      >
                        <Play className="w-3 h-3 fill-current" />
                        <span>{isEn ? "Start" : "Старт"}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => toggleScheduleItem(item.id)}
                        className="px-3.5 py-1.5 rounded-full bg-[#EFE7E1] hover:bg-[#E4D6CD] text-[#4B362F] text-xs font-medium shrink-0 whitespace-nowrap"
                      >
                        {item.completed
                          ? isEn
                            ? "Completed"
                            : "Выполнено"
                          : isEn
                            ? "Mark done"
                            : "Отметить"}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={handleAddSchedule} className="flex flex-col sm:flex-row gap-2 pt-2">
              <label htmlFor="sch-time" className="sr-only">
                {isEn ? "Time" : "Время"}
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
                {isEn ? "Ritual title" : "Название ритуала"}
              </label>
              <input
                id="sch-title"
                name="scheduleTitle"
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder={
                  isEn
                    ? "Add a walk, massage, or breathwork..."
                    : "Добавить прогулку, массаж или дыхание..."
                }
                className="flex-1 px-4 py-2.5 rounded-full bg-white border border-[#DBC4BB] text-xs text-[#2C1F1A]"
              />
              <button
                type="submit"
                className="px-5 py-2.5 rounded-full bg-[#2C1F1A] hover:bg-[#4B362F] text-[#FAF7F5] text-xs font-semibold shrink-0 whitespace-nowrap"
              >
                {isEn ? "+ Add Ritual" : "+ В расписание"}
              </button>
            </form>
          </div>

          {/* Wearable Integration */}
          <div className="lg:col-span-5 rounded-3xl bg-[#2C1F1A] text-[#FAF7F5] p-5 sm:p-6 space-y-4 overflow-hidden">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs uppercase tracking-widest text-[#E7B6B3] flex items-center gap-1.5">
                  <Watch className="w-3.5 h-3.5 shrink-0" />{" "}
                  {isEn ? "WEARABLE INTEGRATION" : "НОСИМЫЕ УСТРОЙСТВА"}
                </p>
                <h2 className="font-display text-xl mt-0.5">
                  {isEn ? "Sensor synchronization" : "Синхронизация датчиков"}
                </h2>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-white/8 text-[11px] font-semibold text-[#E7B6B3] tabular-nums whitespace-nowrap shrink-0">
                HRV {user.hrvMs} {isEn ? "ms" : "мс"}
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
                          ? isEn
                            ? `${w.name} connected. Biometrics updated.`
                            : `${w.name} подключён. Биометрия обновлена.`
                          : isEn
                            ? `${w.name} disconnected.`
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
                      <p className="text-[11px] text-[#DBC4BB]/70 truncate">
                        {isEn ? w.en : w.ru}
                      </p>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-[11px] font-semibold shrink-0 whitespace-nowrap ${
                        on ? "bg-[#E7B6B3] text-[#2C1F1A]" : "bg-white/10 text-[#DBC4BB]"
                      }`}
                    >
                      {on ? (isEn ? "Synced" : "Синхрон.") : isEn ? "Connect" : "Подключить"}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* HYDRATION, MOOD, FOCUS & 7-DAY CHART */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 rounded-3xl bg-[#FAF7F5] border border-[#E5D9D1] p-5 sm:p-6 space-y-5 overflow-hidden">
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-display text-lg text-[#2C1F1A] flex items-center gap-2">
                  <Droplets className="w-4 h-4 text-[#8D7366] shrink-0" />{" "}
                  {isEn ? "Hydration" : "Гидратация"}
                </h2>
                <span className="text-xs font-semibold tabular-nums text-[#4B362F] whitespace-nowrap">
                  {waterMl} / {user.dailyWaterTargetMl} {isEn ? "ml" : "мл"}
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
                  aria-label={isEn ? "Remove 250 ml water" : "Уменьшить воду на 250 мл"}
                  onClick={async () => {
                    await addWater(user.id, -250);
                    notify(isEn ? "Removed 250 ml water." : "Убрано 250 мл воды.", "info");
                  }}
                  className="py-2.5 px-2 rounded-xl bg-[#F2ECE8] hover:bg-[#E7DCD5] text-xs font-medium text-[#4B362F] flex items-center justify-center gap-1 whitespace-nowrap"
                >
                  <Minus className="w-3.5 h-3.5 shrink-0" /> {isEn ? "250 ml" : "250 мл"}
                </button>
                <button
                  type="button"
                  aria-label={isEn ? "Add 250 ml water" : "Добавить 250 мл воды"}
                  onClick={async () => {
                    await addWater(user.id, 250);
                    notify(isEn ? "Added +250 ml water." : "Добавлено +250 мл воды.");
                  }}
                  className="py-2.5 px-2 rounded-xl bg-[#2C1F1A] hover:bg-[#4B362F] text-xs font-semibold text-[#FAF7F5] flex items-center justify-center gap-1 whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5 shrink-0" /> {isEn ? "250 ml" : "250 мл"}
                </button>
                <button
                  type="button"
                  aria-label={isEn ? "Add 500 ml water" : "Добавить 500 мл воды"}
                  onClick={async () => {
                    await addWater(user.id, 500);
                    notify(isEn ? "Added +500 ml bottle." : "Добавлено +500 мл (бутылка).");
                  }}
                  className="py-2.5 px-2 rounded-xl bg-[#E7B6B3] hover:bg-[#F1CBC8] text-xs font-semibold text-[#2C1F1A] flex items-center justify-center gap-1 whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5 shrink-0" /> {isEn ? "500 ml" : "500 мл"}
                </button>
              </div>
            </div>

            {/* Clean 2x2 Mood Grid */}
            <div className="pt-4 border-t border-[#ECE2DC] space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#8D7366]">
                {isEn ? "Today's Mood" : "Настроение дня"}
              </p>
              <div className="grid grid-cols-2 gap-2">
                {MOOD_OPTIONS.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={async () => {
                      await upsertTodayCheckin(user.id, { mood: m });
                      notify(
                        isEn
                          ? `Mood logged: ${tMood(m, lang)}.`
                          : `Настроение отмечено: ${m}.`
                      );
                    }}
                    className={`py-2.5 px-3 rounded-2xl text-xs font-medium transition-colors text-center ${
                      mood === m
                        ? "bg-[#2C1F1A] text-[#E7B6B3] font-semibold shadow-xs"
                        : "bg-[#F2ECE8] hover:bg-[#E7DCD5] text-[#4B362F]"
                    }`}
                  >
                    {tMood(m, lang)}
                  </button>
                ))}
              </div>

              <p className="text-xs font-semibold uppercase tracking-wider text-[#8D7366] pt-2">
                {isEn ? "Today's Focus" : "Фокус сегодня"}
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
                        const labels = next.map((x) => tFocusTag(x, lang)).join(", ");
                        notify(isEn ? `Today's focus: ${labels}.` : `Фокус дня: ${labels}.`);
                      }}
                      className={`px-3.5 py-1.5 rounded-full text-xs border transition-colors ${
                        on
                          ? "bg-[#2C1F1A] text-[#E7B6B3] border-[#2C1F1A]"
                          : "bg-white text-[#4B362F] border-[#DBC4BB]"
                      }`}
                    >
                      {tFocusTag(tag, lang)}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 7-Day Chart + Summary Cards */}
          <div className="lg:col-span-7 space-y-6">
            <div className="rounded-3xl bg-[#FAF7F5] border border-[#E5D9D1] p-5 sm:p-6 overflow-hidden">
              <div className="flex items-start justify-between gap-3 mb-5">
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-widest text-[#8D7366]">
                    {isEn ? "LAST 7 DAYS" : "ПОСЛЕДНИЕ 7 ДНЕЙ"}
                  </p>
                  <h2 className="font-display text-xl text-[#2C1F1A] mt-0.5">
                    {isEn ? "Active minutes" : "Активные минуты"}
                  </h2>
                </div>
                <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#EDE4DD] text-[#4B362F] tabular-nums whitespace-nowrap shrink-0">
                  {weeklyBars.reduce((s, b) => s + b.minutes, 0)} {isEn ? "min" : "мин"}
                </span>
              </div>

              <div className="grid grid-cols-7 gap-2 sm:gap-4">
                {weeklyBars.map((bar) => (
                  <div key={bar.dateStr} className="flex flex-col items-center gap-2">
                    <span className="h-4 leading-4 text-[10px] font-medium text-[#8D7366] tabular-nums whitespace-nowrap">
                      {bar.minutes > 0 ? `${bar.minutes}${isEn ? "m" : "м"}` : "\u00A0"}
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
                    <Salad className="w-4 h-4 shrink-0" />{" "}
                    {isEn ? "Nutrition today" : "Питание сегодня"}
                  </span>
                  <span className="text-xs font-semibold tabular-nums text-[#2C1F1A] whitespace-nowrap">
                    {todayMacros.protein} {isEn ? "g protein" : "г белка"}
                  </span>
                </div>
                <p className="font-display text-2xl tabular-nums text-[#2C1F1A]">
                  {todayMacros.calories}{" "}
                  <span className="text-xs font-sans text-[#8D7366]">
                    / {user.dailyCalorieTarget} {isEn ? "kcal" : "ккал"}
                  </span>
                </p>
                <Link
                  href="/nutrition"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2C1F1A] hover:text-[#8D7366]"
                >
                  <span>{isEn ? "Open AI Scanner & Diary" : "Открыть ИИ-сканер и дневник"}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="rounded-3xl bg-[#2C1F1A] text-[#FAF7F5] p-5 flex flex-col justify-between gap-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-[#E7B6B3] flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 shrink-0" />{" "}
                    {isEn ? "Wellness Passport" : "Паспорт здоровья"}
                  </span>
                  <span className="text-[11px] text-[#DBC4BB] whitespace-nowrap">
                    {postureScans[0]
                      ? isEn
                        ? `Posture ${postureScans[0].overallScore}%`
                        : `Осанка ${postureScans[0].overallScore}%`
                      : isEn
                        ? "Ready"
                        : "Готов"}
                  </span>
                </div>
                <p className="text-xs text-[#DBC4BB]/85 leading-relaxed">
                  {isEn
                    ? "All goals, habits, 3D posture scans, and progress history in one central passport."
                    : "Все цели, привычки, сканы осанки и история прогресса в одном паспорте."}
                </p>
                <Link
                  href="/profile"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E7B6B3]"
                >
                  <span>{isEn ? "Open Passport & DB" : "Открыть Паспорт и БД"}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Recent Workouts */}
        {displayWorkoutLogs.length > 0 && (
          <section className="rounded-3xl bg-[#FAF7F5] border border-[#E5D9D1] p-5 sm:p-6 space-y-4">
            <h2 className="font-display text-xl text-[#2C1F1A] flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-[#8D7366]" />{" "}
              {isEn ? "Recent workouts" : "Недавние тренировки"}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {displayWorkoutLogs.map((log) => (
                <div
                  key={log.id}
                  className="rounded-2xl bg-white border border-[#ECE2DC] p-4 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#EFE7E1] text-[10px] font-semibold text-[#4B362F]">
                      {log.displayCategory}
                    </span>
                    <span className="text-[11px] text-[#8D7366] tabular-nums whitespace-nowrap">
                      {log.date}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-[#2C1F1A] leading-snug">{log.title}</p>
                  <p className="text-xs text-[#8D7366] tabular-nums">
                    {log.durationMin} {isEn ? "min" : "мин"} · {log.caloriesBurned}{" "}
                    {isEn ? "kcal" : "ккал"} · {log.displayMood}
                  </p>
                  {log.notes && (
                    <p className="text-xs text-[#4B362F]/85 italic leading-relaxed">
                      {isEn ? `"${log.notes}"` : `«${log.notes}»`}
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
