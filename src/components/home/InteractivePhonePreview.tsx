"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Bell,
  User,
  Moon,
  Heart,
  Footprints,
  Check,
  Play,
  Wifi,
  Battery,
  Signal,
  ArrowRight,
} from "lucide-react";
import { addSteps } from "@/lib/db";
import { localizeUser } from "@/lib/i18n/catalog";
import { useWelchi } from "@/components/providers/WelchiProvider";
import { WelchiWordmark } from "@/components/brand/WelchiLogo";

function formatSleepLabel(hours: number, isEn: boolean): string {
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  return isEn
    ? `${h}h ${String(m).padStart(2, "0")}m`
    : `${h}ч ${String(m).padStart(2, "0")}м`;
}

export function InteractivePhonePreview() {
  const { lang, user, todayCheckin, wellnessScore, openWorkoutPlayer, openAuthModal, notify } =
    useWelchi();

  const isEn = lang === "en";
  const firstName = user ? localizeUser(user, lang).firstName : isEn ? "Eva" : "Ева";
  const sleepHours = todayCheckin?.sleepHours ?? 8.2;
  const recovery = todayCheckin?.recoveryScore ?? 82;
  const steps = todayCheckin?.steps ?? 6240;

  const ringRadius = 30;
  const circumference = 2 * Math.PI * ringRadius;
  const dashOffset = circumference * (1 - wellnessScore.overall / 100);

  async function handleQuickStepBoost() {
    if (!user) {
      openAuthModal("login");
      notify(
        isEn
          ? "Sign in to record steps in your local browser database."
          : "Войдите, чтобы фиксировать шаги в локальной базе.",
        "info"
      );
      return;
    }
    const next = await addSteps(user.id, 500);
    notify(
      isEn
        ? `+500 steps added (${next.toLocaleString("en-US")} today).`
        : `+500 шагов добавлено (${next.toLocaleString("ru-RU")} сегодня).`
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.55, ease: "easeOut" }}
      className="relative mx-auto w-full max-w-[308px] sm:max-w-[324px]"
    >
      <div
        aria-hidden="true"
        className="absolute -inset-5 rounded-[3.25rem] bg-gradient-to-br from-[#E7B6B3]/30 via-[#8D7366]/15 to-transparent blur-2xl pointer-events-none"
      />

      <div className="relative rounded-[2.9rem] bg-[#140F0D] p-[10px] shadow-[0_32px_72px_rgba(22,16,13,0.42)] border border-[#4B362F]/60">
        <div className="absolute top-[18px] left-1/2 -translate-x-1/2 w-24 h-5 rounded-full bg-black z-20" />

        <div className="relative rounded-[2.3rem] bg-gradient-to-b from-[#231915] via-[#1C1411] to-[#16100D] text-[#FAF7F5] px-4 pt-3.5 pb-4 overflow-hidden">
          {/* Status bar */}
          <div className="flex items-center justify-between text-[11px] font-medium text-[#FAF7F5]/85 px-1.5 mb-4">
            <span className="tabular-nums">10:27</span>
            <div className="flex items-center gap-1.5">
              <Signal className="w-3 h-3" />
              <Wifi className="w-3 h-3" />
              <Battery className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* App Header */}
          <div className="flex items-center justify-between mb-3">
            <WelchiWordmark tone="blush" size="sm" />
            <div className="flex items-center gap-2 text-[#DBC4BB]">
              <Link
                href="/community"
                aria-label={isEn ? "Club notifications" : "Уведомления клуба"}
                className="hover:text-[#E7B6B3]"
              >
                <Bell className="w-4 h-4" />
              </Link>
              <Link
                href="/profile"
                aria-label={isEn ? "Profile" : "Профиль"}
                className="hover:text-[#E7B6B3]"
              >
                <User className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <p className="text-[10px] uppercase tracking-[0.18em] text-[#DBC4BB]/70">
            {isEn ? "YOUR DAILY WELLNESS" : "ВАШ ЕЖЕДНЕВНЫЙ ВЕЛНЕС"}
          </p>
          <p className="font-display text-xl font-normal text-[#FAF7F5] mt-1">
            {isEn ? `Good morning, ${firstName}.` : `Доброе утро, ${firstName}.`}
          </p>
          <p className="text-xs text-[#DBC4BB]/75 mt-0.5">
            {isEn ? "Make time for yourself today." : "Уделите время себе сегодня."}
          </p>

          {/* Wellness Score Block */}
          <div className="mt-4 flex items-center justify-between gap-2">
            <div>
              <p className="text-[11px] text-[#DBC4BB]/80">
                {isEn ? "Wellness Score" : "Индекс благополучия"}
              </p>
              <div className="flex items-baseline gap-1 mt-0.5">
                <span className="font-display text-4xl font-light text-[#E7B6B3] tabular-nums">
                  {wellnessScore.overall}
                </span>
                <span className="text-xs text-[#DBC4BB]/70">/ 100</span>
              </div>
              <p className="text-[10px] text-[#DBC4BB]/75 mt-0.5">
                {isEn ? "Building great habits daily." : "Отличные привычки каждый день."}
              </p>
            </div>

            <div className="relative w-[74px] h-[74px] flex items-center justify-center shrink-0">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 74 74">
                <circle
                  cx="37"
                  cy="37"
                  r={ringRadius}
                  fill="none"
                  stroke="rgba(219, 196, 187, 0.16)"
                  strokeWidth="5.5"
                />
                <motion.circle
                  cx="37"
                  cy="37"
                  r={ringRadius}
                  fill="none"
                  stroke="#E7B6B3"
                  strokeWidth="5.5"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  animate={{ strokeDashoffset: dashOffset }}
                  transition={{ type: "spring", stiffness: 120, damping: 20 }}
                />
              </svg>
              <Check className="absolute w-5 h-5 text-[#E7B6B3]" />
            </div>
          </div>

          {/* 3 Metric Tiles */}
          <div className="mt-4 grid grid-cols-3 gap-2">
            <Link
              href="/mind"
              className="rounded-2xl bg-[#2D211C] border border-white/8 p-2.5 hover:border-[#E7B6B3]/40 transition-colors"
            >
              <Moon className="w-3.5 h-3.5 text-[#E7B6B3] mb-1.5" />
              <p className="text-xs font-semibold tabular-nums text-[#FAF7F5]">
                {formatSleepLabel(sleepHours, isEn)}
              </p>
              <p className="text-[10px] text-[#DBC4BB]/70 mt-0.5">{isEn ? "Sleep" : "Сон"}</p>
            </Link>

            <Link
              href="/studio"
              className="rounded-2xl bg-[#2D211C] border border-white/8 p-2.5 hover:border-[#E7B6B3]/40 transition-colors"
            >
              <Heart className="w-3.5 h-3.5 text-[#E7B6B3] mb-1.5" />
              <p className="text-xs font-semibold tabular-nums text-[#FAF7F5]">{recovery}%</p>
              <p className="text-[10px] text-[#DBC4BB]/70 mt-0.5">{isEn ? "Recovery" : "Ресурс"}</p>
            </Link>

            <button
              type="button"
              onClick={handleQuickStepBoost}
              title={isEn ? "Tap to add +500 steps" : "Нажмите, чтобы добавить +500 шагов"}
              className="rounded-2xl bg-[#2D211C] border border-white/8 p-2.5 text-left hover:border-[#E7B6B3]/40 transition-colors"
            >
              <Footprints className="w-3.5 h-3.5 text-[#E7B6B3] mb-1.5" />
              <p className="text-xs font-semibold tabular-nums text-[#FAF7F5]">
                {steps.toLocaleString(isEn ? "en-US" : "ru-RU")}
              </p>
              <p className="text-[10px] text-[#DBC4BB]/70 mt-0.5">{isEn ? "Steps +" : "Шаги +"}</p>
            </button>
          </div>

          {/* Personalized Plan Card */}
          <div className="mt-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-semibold text-[#FAF7F5]">
                {isEn ? "Your personalized plan" : "Ваш персональный план"}
              </p>
              <Link
                href="/studio"
                className="text-[10px] text-[#E7B6B3] inline-flex items-center gap-0.5"
              >
                <span>{isEn ? "Full day" : "Весь день"}</span>
                <ArrowRight className="w-2.5 h-2.5" />
              </Link>
            </div>

            <div className="relative rounded-2xl overflow-hidden h-36 border border-white/10 bg-[#120D0B]">
              <video
                src="/videos/morning-sculpt.mp4"
                poster="/images/program-pilates-sculpt.jpg"
                autoPlay
                loop
                muted
                playsInline
                preload="metadata"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#16100D]/90 via-[#16100D]/20 to-transparent" />
              <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-[#16100D]/80 border border-white/10 text-[9px] font-semibold uppercase tracking-wider text-[#E7B6B3]">
                {isEn ? "HD Video" : "HD Видео"}
              </span>
              <div className="absolute bottom-2.5 left-2.5 right-2.5 rounded-xl bg-[#231915]/90 backdrop-blur-md border border-white/10 px-3 py-2 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#FAF7F5] truncate">
                    {isEn ? "Morning Sculpt" : "Утренний Скульпт"}
                  </p>
                  <p className="text-[10px] text-[#DBC4BB]/80">
                    {isEn ? "Pilates · 25 min" : "Пилатес · 25 минут"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => openWorkoutPlayer("wk-morning-sculpt")}
                  className="px-3 py-1.5 rounded-full bg-[#E7B6B3] hover:bg-[#F1CBC8] text-[#2C1F1A] text-[10px] font-bold inline-flex items-center gap-1 shrink-0"
                >
                  <Play className="w-2.5 h-2.5 fill-[#2C1F1A]" />
                  <span>{isEn ? "Start" : "Старт"}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
