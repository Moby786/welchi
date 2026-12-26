"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Star,
  Dumbbell,
  Leaf,
  Sparkles,
  Moon,
  ScanLine,
  Camera,
  Plane,
  HeartPulse,
  Check,
  Play,
  Copy,
  ShoppingBag,
  Crown,
} from "lucide-react";
import { addToCart, setMembershipTier } from "@/lib/db";
import { ECOSYSTEM_RETREATS } from "@/lib/db/seed";
import type { MembershipTier } from "@/lib/db/types";
import { UI_COPY } from "@/lib/i18n";
import {
  localizeAtelierItem,
  localizeProgram,
  localizeRetreat,
  localizeUser,
} from "@/lib/i18n/catalog";
import { useWelchi } from "@/components/providers/WelchiProvider";
import { WelchiMark, WelchiWordmark } from "@/components/brand/WelchiLogo";
import { InteractivePhonePreview } from "@/components/home/InteractivePhonePreview";
import { ThreeChiHeroCanvas } from "@/components/three/ThreeChiHeroCanvas";

const PALETTE_SWATCHES = [
  { hex: "#2C1F1A", ru: "Эспрессо", en: "Espresso", lightText: true },
  { hex: "#4B362F", ru: "Какао", en: "Cocoa", lightText: true },
  { hex: "#8D7366", ru: "Мокко", en: "Mocha", lightText: true },
  { hex: "#DBC4BB", ru: "Песок", en: "Sand", lightText: false },
  { hex: "#E7B6B3", ru: "Роза", en: "Blush", lightText: false },
];

export default function HomePage() {
  const router = useRouter();
  const {
    lang,
    user,
    programs,
    enrollments,
    atelierItems,
    wellnessScore,
    openAuthModal,
    openWorkoutPlayer,
    openPostureModal,
    openCartDrawer,
    notify,
  } = useWelchi();

  const isEn = lang === "en";
  const copy = UI_COPY[lang];
  const displayUser = user ? localizeUser(user, lang) : null;
  const featuredPrograms = useMemo(
    () => programs.slice(0, 4).map((p) => localizeProgram(p, lang)),
    [programs, lang]
  );
  const displayAtelier = useMemo(
    () => atelierItems.slice(0, 3).map((it) => localizeAtelierItem(it, lang)),
    [atelierItems, lang]
  );
  const enrolledIds = useMemo(() => new Set(enrollments.map((e) => e.programId)), [enrollments]);

  const pillars = useMemo(
    () => [
      {
        title: isEn ? "Pilates & Stretching" : "Пилатес и растяжка",
        description: isEn
          ? "Flexibility, sculpted tone, healthy posture, and travel-ready home flows."
          : "Гибкость, рельеф, здоровая осанка и домашние комплексы для поездок.",
        href: "/programs",
        icon: Dumbbell,
      },
      {
        title: isEn ? "AI Nutrition Scanner" : "ИИ-сканер питания",
        description: isEn
          ? "Photo macro analysis, auto grocery lists, and healthy restaurant picks."
          : "Фото блюд для оценки КБЖУ, списки покупок и подсказки в ресторанах.",
        href: "/nutrition",
        icon: Leaf,
      },
      {
        title: isEn ? "Mind & Deep Sleep" : "Осознанность и сон",
        description: isEn
          ? "3D 4-7-8 breathwork, sleep soundscapes, mood tracking, and private journal."
          : "3D-дыхание 4-7-8, звуки для сна, трекер настроения и личный дневник.",
        href: "/mind",
        icon: Moon,
      },
      {
        title: isEn ? "24/7 AI Coach" : "ИИ-Коуч 24/7",
        description: isEn
          ? "Voice and chat guidance, weekly reviews, cycle, fatigue, and travel adaptation."
          : "Голос и чат, разбор недели, адаптация под цикл, усталость и перелёты.",
        href: "/coach",
        icon: Sparkles,
      },
    ],
    [isEn]
  );

  const differentiators = useMemo(
    () => [
      {
        title: isEn ? "3D AI Posture Analysis" : "ИИ-анализ осанки (3D)",
        desc: isEn
          ? "Camera and 3D biomechanics grid for spine, shoulder, and exercise form feedback."
          : "Камера и 3D-сетка биомеханики для оценки спины, плеч и техники упражнений.",
        badge: isEn ? "3D + Camera" : "3D + Камера",
        icon: ScanLine,
        action: "posture" as const,
      },
      {
        title: isEn ? "AI Photo Meal Scanner" : "ИИ-сканер блюд по фото",
        desc: isEn
          ? "Instant macro estimates, glycemic guidance, and one-tap diary logging."
          : "Мгновенный расчёт КБЖУ, гликемического отклика и запись в дневник за секунду.",
        badge: isEn ? "Smart Nutrition" : "Умное питание",
        icon: Camera,
        href: "/nutrition#scanner",
      },
      {
        title: isEn ? "Women's Wellness & Cycle" : "Женское здоровье и цикл",
        desc: isEn
          ? "Gentle workout and nutrition adaptation synced to your cycle phase and recovery."
          : "Бережная адаптация тренировок и питания под фазу цикла и ресурс тела.",
        badge: isEn ? "Personalization" : "Персонализация",
        icon: HeartPulse,
        href: "/studio#modes",
      },
      {
        title: isEn ? "Travel & Hotel Mode" : "Режим путешествий и отеля",
        desc: isEn
          ? "15-minute zero-equipment lymphatic flows designed for hotels and flights."
          : "15-минутные лимфодренажные потоки без инвентаря в любой точке мира.",
        badge: isEn ? "Hotels & Flights" : "Отели и перелёты",
        icon: Plane,
        href: "/studio#modes",
      },
    ],
    [isEn]
  );

  const tiers: {
    id: MembershipTier;
    name: string;
    price: string;
    period: string;
    badge?: string;
    description: string;
    features: string[];
  }[] = useMemo(
    () => [
      {
        id: "free",
        name: "Welchi Free",
        price: "$0",
        period: isEn ? "forever" : "навсегда",
        description: isEn
          ? "Essential workouts, daily habit tracking, and introductory flows."
          : "Базовые тренировки, трекер привычек и вводные программы.",
        features: isEn
          ? [
              "Core stretching and posture video library",
              "Water, step, and daily mood diary",
              "Access to open community challenges",
            ]
          : [
              "Базовая библиотека растяжки и осанки",
              "Дневник воды, шагов и настроения",
              "Доступ к открытым челленджам клуба",
            ],
      },
      {
        id: "plus",
        name: "Welchi Plus",
        price: "$14.99",
        period: isEn ? "/ mo" : "/ мес",
        badge: isEn ? "Most Popular" : "Основная подписка",
        description: isEn
          ? "AI coach, adaptive programs, AI nutrition plans, and wearable sync."
          : "ИИ-коуч, персональные программы, планы питания и носимые устройства.",
        features: isEn
          ? [
              "24/7 voice & chat AI coach with weekly reviews",
              "AI meal scanner, auto grocery lists & restaurant guide",
              "Apple Watch, Oura, Garmin & WHOOP sync",
              "3D AI posture analysis and Travel Mode",
            ]
          : [
              "ИИ-коуч с голосом 24/7 и еженедельные обзоры",
              "ИИ-сканер питания, списки покупок и рестораны",
              "Синхронизация Apple Watch, Oura, Garmin, WHOOP",
              "ИИ-анализ осанки и режим путешествий",
            ],
      },
      {
        id: "elite",
        name: "Welchi Elite",
        price: "$49.99",
        period: isEn ? "/ mo" : "/ мес",
        badge: isEn ? "Concierge" : "Консьерж",
        description: isEn
          ? "Advanced personalization, partner Pilates studios, and private perks."
          : "Продвинутая персонализация, премиум-классы и эксклюзивные привилегии.",
        features: isEn
          ? [
              "Everything in Welchi Plus + partner studio access",
              "Priority booking for Bali, Marbella & Dubai retreats",
              "Personal concierge and live 1-on-1 human experts",
              "Private accountability circles & Welchi Shop discount",
            ]
          : [
              "Всё из Welchi Plus + доступ в студии-партнёры",
              "Приоритетная бронь ретритов Бали, Марбелья, Дубай",
              "Персональный консьерж и живые эксперты 1-на-1",
              "Закрытые группы поддержки и скидка в Welchi Shop",
            ],
      },
    ],
    [isEn]
  );

  const retreatCities = useMemo(
    () =>
      ECOSYSTEM_RETREATS.map((r) => localizeRetreat(r, lang).location.split(",")[0]).join(", "),
    [lang]
  );

  function handleStartJourney() {
    if (user) {
      router.push("/studio");
    } else {
      openAuthModal("register");
    }
  }

  async function handleSelectTier(tier: MembershipTier, label: string) {
    if (!user) {
      openAuthModal("register");
      notify(
        isEn
          ? "Create an account or sign in to activate this plan."
          : "Создайте аккаунт или войдите, чтобы активировать тариф.",
        "info"
      );
      return;
    }
    await setMembershipTier(user.id, tier);
    notify(
      isEn
        ? `${label} plan activated in your local IndexedDB profile.`
        : `Тариф «${label}» активирован в вашем локальном профиле IndexedDB.`
    );
  }

  async function handleQuickAdd(itemId: string, name: string) {
    if (!user) {
      openAuthModal("login");
      return;
    }
    await addToCart(user.id, itemId);
    notify(isEn ? `Added to bag: ${name}.` : `Добавлено в корзину: ${name}.`);
    openCartDrawer();
  }

  async function handleCopyHex(hex: string) {
    try {
      await navigator.clipboard.writeText(hex);
      notify(isEn ? `Copied color ${hex}.` : `Цвет ${hex} скопирован.`);
    } catch {
      notify(hex, "info");
    }
  }

  return (
    <div className="bg-[#F2ECE8]">
      {/* LUXURY HERO WITH LIVE THREE.JS CHI SCULPTURE */}
      <section className="relative bg-[#16100D] text-[#FAF7F5] overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="/images/hero-wellness.jpg"
            alt={isEn ? "welchi studio atmosphere" : "welchi студийная атмосфера"}
            className="w-full h-full object-cover object-[72%_center] sm:object-right opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#16100D] via-[#16100D]/84 to-[#16100D]/20" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#16100D] via-transparent to-[#16100D]/35 sm:hidden" />
        </div>

        {/* Live Three.js WebGL Energy Canvas */}
        <ThreeChiHeroCanvas className="absolute inset-0 w-full h-full z-[5] opacity-90" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-18 sm:pt-24 sm:pb-28 lg:pt-28 lg:pb-32">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: "easeOut" }}
            className="max-w-xl"
          >
            <p className="text-[11px] sm:text-xs uppercase tracking-[0.24em] text-[#DBC4BB] mb-4">
              {copy.hero.eyebrow}
            </p>
            <h1 className="font-display font-light text-4xl sm:text-6xl lg:text-[4.4rem] leading-[1.06] tracking-[-0.01em] text-[#F1D5D1]">
              {copy.hero.titleLine1}
              <br />
              {copy.hero.titleLine2}
            </h1>
            <p className="mt-5 text-sm sm:text-lg text-[#FAF7F5]/85 leading-relaxed max-w-lg">
              {copy.hero.subtitle}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5 sm:gap-5">
              <button
                type="button"
                onClick={handleStartJourney}
                className="px-7 py-3.5 rounded-full bg-[#E7B6B3] hover:bg-[#F1CBC8] text-[#2C1F1A] font-semibold text-sm sm:text-base transition-all shadow-xl shadow-black/30 active:scale-[0.98]"
              >
                {user ? copy.hero.ctaAuthed : copy.hero.ctaGuest}
              </button>

              <Link
                href="/programs"
                className="inline-flex items-center gap-2 text-sm sm:text-base text-[#FAF7F5] hover:text-[#E7B6B3] transition-colors group py-2"
              >
                <span>{copy.hero.explore}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>

            {/* Live status pill */}
            <div className="mt-7 inline-flex flex-wrap items-center gap-2.5 px-4 py-2 rounded-2xl sm:rounded-full bg-white/8 border border-white/14 backdrop-blur-md">
              <span className="w-2 h-2 rounded-full bg-[#E7B6B3] animate-pulse shrink-0" />
              <span className="text-xs text-[#DBC4BB]">
                {user && displayUser
                  ? isEn
                    ? `${displayUser.name} · Score ${wellnessScore.overall}/100 · ${user.streakDays}-day streak`
                    : `${displayUser.name} · Индекс ${wellnessScore.overall}/100 · Серия ${user.streakDays} дн.`
                  : isEn
                    ? "Local IndexedDB database ready"
                    : "Локальная база IndexedDB готова к работе"}
              </span>
              <button
                type="button"
                onClick={() => openWorkoutPlayer("wk-morning-sculpt")}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#E7B6B3] hover:text-white"
              >
                <Play className="w-3 h-3 fill-current" />
                <span>{copy.hero.playDemo}</span>
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* STATS BAR */}
      <section className="bg-[#2C1F1A] text-[#FAF7F5] border-y border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-9">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-0 lg:divide-x lg:divide-white/12">
            {copy.stats.map((stat, idx) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.07, duration: 0.4 }}
                className="text-center px-3"
              >
                <div className="font-display font-light text-3xl sm:text-4xl text-[#DBC4BB] inline-flex items-center justify-center gap-1.5 tabular-nums">
                  <span>{stat.value}</span>
                  {"star" in stat && stat.star && (
                    <Star className="w-5 h-5 fill-[#DBC4BB] text-[#DBC4BB]" />
                  )}
                </div>
                <p className="text-xs sm:text-sm text-[#DBC4BB]/75 mt-1">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ALL-IN-ONE SECTION + LIVE INTERACTIVE DASHBOARD PHONE */}
      <section className="py-14 sm:py-22 bg-[#F2ECE8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            <div className="lg:col-span-8 space-y-8">
              <div className="space-y-3">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8D7366]">
                  {copy.pillars.eyebrow}
                </p>
                <h2 className="font-display font-normal text-3xl sm:text-4xl text-[#2C1F1A] leading-tight">
                  {copy.pillars.titleLine1}
                  <br />
                  {copy.pillars.titleLine2}
                </h2>
                <p className="text-sm sm:text-base text-[#4B362F]/85 max-w-xl leading-relaxed">
                  {copy.pillars.subtitle}
                </p>
                <Link
                  href="/about"
                  className="inline-flex items-center gap-2 text-sm font-medium text-[#2C1F1A] hover:text-[#8D7366] pt-1 group"
                >
                  <span>{copy.pillars.learnMore}</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {pillars.map((pillar, i) => {
                  const Icon = pillar.icon;
                  return (
                    <motion.div
                      key={pillar.href}
                      initial={{ opacity: 0, y: 16 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.06 }}
                    >
                      <Link
                        href={pillar.href}
                        className="group block h-full rounded-3xl bg-[#F7F2EE] hover:bg-white border border-[#E3D6CE] hover:border-[#DBC4BB] p-5 text-center transition-all hover:-translate-y-1 shadow-[0_8px_24px_rgba(44,31,26,0.04)]"
                      >
                        <div className="w-12 h-12 mx-auto rounded-2xl bg-[#EFE6DF] group-hover:bg-[#E7B6B3]/35 flex items-center justify-center text-[#8D7366] group-hover:text-[#2C1F1A] transition-colors mb-3.5">
                          <Icon className="w-6 h-6 stroke-[1.5]" />
                        </div>
                        <h3 className="font-display text-sm sm:text-base font-medium text-[#2C1F1A]">
                          {pillar.title}
                        </h3>
                        <p className="text-xs text-[#8D7366] leading-relaxed mt-2">
                          {pillar.description}
                        </p>
                      </Link>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-4 flex justify-center lg:justify-end">
              <InteractivePhonePreview />
            </div>
          </div>
        </div>
      </section>

      {/* SIGNATURE OS DIFFERENTIATORS */}
      <section className="py-14 sm:py-18 bg-[#1E1512] text-[#FAF7F5] border-y border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-[#E7B6B3]">
                {isEn ? "WELCHI OS TECHNOLOGY" : "ТЕХНОЛОГИИ WELCHI OS"}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-light mt-1.5">
                {isEn ? "More than a fitness app" : "Больше, чем просто фитнес-приложение"}
              </h2>
            </div>
            <Link
              href="/studio"
              className="inline-flex items-center gap-2 text-sm text-[#E7B6B3] hover:text-[#F1CBC8]"
            >
              <span>{isEn ? "Open personal dashboard" : "Открыть персональный дашборд"}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {differentiators.map((item) => {
              const Icon = item.icon;
              const inner = (
                <div className="h-full rounded-3xl bg-[#2A1E1A] hover:bg-[#33241F] border border-white/10 hover:border-[#E7B6B3]/40 p-5 flex flex-col justify-between gap-4 transition-all text-left">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <span className="w-11 h-11 rounded-2xl bg-[#E7B6B3]/15 text-[#E7B6B3] flex items-center justify-center">
                        <Icon className="w-5 h-5" />
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-white/8 text-[10px] text-[#DBC4BB]">
                        {item.badge}
                      </span>
                    </div>
                    <h3 className="font-display text-lg text-[#FAF7F5]">{item.title}</h3>
                    <p className="text-xs text-[#DBC4BB]/80 leading-relaxed mt-2">{item.desc}</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E7B6B3]">
                    <span>{isEn ? "Try now" : "Попробовать сейчас"}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              );

              if (item.action === "posture") {
                return (
                  <button key={item.title} type="button" onClick={openPostureModal} className="w-full">
                    {inner}
                  </button>
                );
              }
              return (
                <Link key={item.title} href={item.href ?? "/studio"} className="block">
                  {inner}
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* PROGRAMS FOR EVERY GOAL */}
      <section className="py-14 sm:py-20 bg-[#ECE4DE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8D7366]">
                {copy.programsBand.eyebrow}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl text-[#2C1F1A] mt-1.5">
                {copy.programsBand.title}
              </h2>
            </div>

            <Link
              href="/programs"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#2C1F1A] hover:text-[#8D7366] group"
            >
              <span>{copy.programsBand.viewAll}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {featuredPrograms.map((prog, idx) => {
              const isEnrolled = enrolledIds.has(prog.id);
              return (
                <motion.div
                  key={prog.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.06 }}
                >
                  <Link
                    href={`/programs/${prog.slug}`}
                    className="group block rounded-[1.75rem] overflow-hidden bg-[#2C1F1A] shadow-[0_14px_34px_rgba(44,31,26,0.14)] hover:-translate-y-1 transition-all"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden">
                      <img
                        src={prog.coverImage}
                        alt={prog.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#2C1F1A] via-transparent to-transparent opacity-80" />
                      {isEnrolled && (
                        <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#E7B6B3] text-[#2C1F1A] text-[10px] font-bold">
                          <Check className="w-3 h-3" /> {isEn ? "Active" : "Активна"}
                        </span>
                      )}
                    </div>
                    <div className="px-5 py-4 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="font-display text-base sm:text-lg text-[#FAF7F5] truncate">
                          {prog.title}
                        </h3>
                        <p className="text-xs text-[#DBC4BB]/80 mt-0.5 truncate">{prog.subtitle}</p>
                      </div>
                      <span className="w-9 h-9 rounded-full bg-white/10 group-hover:bg-[#E7B6B3] text-[#FAF7F5] group-hover:text-[#2C1F1A] flex items-center justify-center shrink-0 transition-colors">
                        <ArrowRight className="w-4 h-4" />
                      </span>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* LUXURY ECOSYSTEM PREVIEW */}
      <section className="py-14 sm:py-20 bg-[#F5EFEA] border-t border-[#E5D9D1]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8D7366]">
                {isEn ? "WELCHI ECOSYSTEM" : "ЭКОСИСТЕМА WELCHI"}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl text-[#2C1F1A] mt-1.5">
                {isEn ? "A luxury wellness lifestyle around you" : "Премиальный образ жизни вокруг вас"}
              </h2>
            </div>
            <Link
              href="/about"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#2C1F1A] hover:text-[#8D7366]"
            >
              <span>{isEn ? "Explore Ecosystem" : "Перейти в Экосистему"}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                title: "Welchi Shop",
                desc: isEn
                  ? "Natural rubber mats, cork recovery sets, insulated bottles, and studio essentials."
                  : "Каучуковые коврики, пробковые роллеры, термобутылки и одежда для студии.",
                image: "/images/shop-mat-set.jpg",
                href: "/about#shop",
              },
              {
                title: "Welchi Retreats",
                desc: isEn
                  ? `Curated wellness escapes in ${retreatCities}.`
                  : `Авторские велнес-ретриты: ${retreatCities}.`,
                image: "/images/retreat-bali.jpg",
                href: "/about#retreats",
              },
              {
                title: "Welchi Studio",
                desc: isEn
                  ? "Member access to boutique Reformer Pilates studios and partner wellness clubs."
                  : "Доступ в премиальные студии реформер-пилатеса и велнес-клубы партнёров.",
                image: "/images/studio-reformer.jpg",
                href: "/about#studios",
              },
              {
                title: "Welchi Experts",
                desc: isEn
                  ? "Private 1-on-1 consultations with coaches, nutritionists, and spine specialists."
                  : "Индивидуальные онлайн-консультации с тренерами, нутрициологами и врачами.",
                image: "/images/program-evening-restore.jpg",
                href: "/about#experts",
              },
            ].map((card) => (
              <Link
                key={card.title}
                href={card.href}
                className="group rounded-3xl bg-[#FAF7F5] border border-[#E5D9D1] overflow-hidden shadow-xs hover:shadow-lg transition-all flex flex-col"
              >
                <div className="aspect-[4/3] overflow-hidden">
                  <img
                    src={card.image}
                    alt={card.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <h3 className="font-display text-lg text-[#2C1F1A]">{card.title}</h3>
                    <p className="text-xs text-[#8D7366] leading-relaxed mt-1.5">{card.desc}</p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#2C1F1A] group-hover:text-[#8D7366]">
                    <span>{isEn ? "Explore" : "Открыть"}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* SUBSCRIPTION TIERS */}
      <section className="py-14 sm:py-20 bg-[#2C1F1A] text-[#FAF7F5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10 space-y-2.5">
            <p className="text-xs uppercase tracking-[0.22em] text-[#E7B6B3]">{copy.tiers.eyebrow}</p>
            <h2 className="font-display text-3xl sm:text-4xl font-light">{copy.tiers.title}</h2>
            <p className="text-sm text-[#DBC4BB]/80">{copy.tiers.subtitle}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {tiers.map((tier) => {
              const isCurrent = user?.tier === tier.id;
              const isHighlighted = tier.id === "plus";
              return (
                <div
                  key={tier.id}
                  className={`rounded-3xl p-6 sm:p-7 flex flex-col justify-between gap-6 border transition-all ${
                    isHighlighted
                      ? "bg-[#FAF7F5] text-[#2C1F1A] border-[#E7B6B3] shadow-2xl"
                      : "bg-[#211713] text-[#FAF7F5] border-white/12"
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-xl flex items-center gap-2">
                        {tier.id === "elite" && <Crown className="w-4 h-4 text-[#E7B6B3]" />}
                        {tier.name}
                      </h3>
                      {tier.badge && (
                        <span
                          className={`px-3 py-1 rounded-full text-[10px] font-semibold ${
                            isHighlighted
                              ? "bg-[#E7B6B3]/40 text-[#2C1F1A]"
                              : "bg-[#4B362F] text-[#E7B6B3]"
                          }`}
                        >
                          {tier.badge}
                        </span>
                      )}
                    </div>

                    <div className="flex items-baseline gap-1.5">
                      <span className="font-display text-4xl font-light tabular-nums">
                        {tier.price}
                      </span>
                      <span
                        className={`text-xs ${
                          isHighlighted ? "text-[#8D7366]" : "text-[#DBC4BB]/70"
                        }`}
                      >
                        {tier.period}
                      </span>
                    </div>

                    <p
                      className={`text-xs sm:text-sm leading-relaxed ${
                        isHighlighted ? "text-[#4B362F]" : "text-[#DBC4BB]/85"
                      }`}
                    >
                      {tier.description}
                    </p>

                    <ul className="space-y-2.5 pt-2">
                      {tier.features.map((f) => (
                        <li key={f} className="flex items-start gap-2 text-xs">
                          <Check
                            className={`w-4 h-4 shrink-0 mt-0.5 ${
                              isHighlighted ? "text-[#2C1F1A]" : "text-[#E7B6B3]"
                            }`}
                          />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSelectTier(tier.id, tier.name)}
                    className={`w-full py-3.5 rounded-full text-sm font-semibold transition-all ${
                      isCurrent
                        ? "bg-[#E7B6B3] text-[#2C1F1A]"
                        : isHighlighted
                          ? "bg-[#2C1F1A] hover:bg-[#4B362F] text-[#FAF7F5]"
                          : "bg-white/10 hover:bg-white/18 text-[#FAF7F5]"
                    }`}
                  >
                    {isCurrent
                      ? isEn
                        ? "Current Plan"
                        : "Активный тариф"
                      : isEn
                        ? `Choose ${tier.name}`
                        : `Выбрать ${tier.name}`}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* BRAND IDENTITY + QUICK SHOP STRIP */}
      <section className="py-14 sm:py-18 bg-[#F2ECE8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-5 rounded-3xl bg-[#FAF7F5] border border-[#E5D9D1] p-7 flex flex-col justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8D7366] mb-4">
                  {isEn ? "BRAND IDENTITY" : "ФИЛОСОФИЯ БРЕНДА"}
                </p>
                <WelchiWordmark tone="mocha" size="xl" />
                <p className="text-xs uppercase tracking-[0.28em] text-[#8D7366] mt-2">
                  WELLNESS PLATFORM
                </p>
              </div>
              <div className="mt-7 pt-5 border-t border-[#ECE2DC] grid grid-cols-5 items-center text-center gap-1">
                <div>
                  <p className="font-display text-sm font-semibold text-[#2C1F1A]">wel</p>
                  <p className="text-[10px] text-[#8D7366] mt-0.5">
                    {isEn ? "wellbeing" : "благополучие"}
                  </p>
                </div>
                <span className="text-[#8D7366]">+</span>
                <div>
                  <p className="font-display text-sm font-semibold text-[#2C1F1A]">chi</p>
                  <p className="text-[10px] text-[#8D7366] mt-0.5">
                    {isEn ? "life energy" : "энергия ци"}
                  </p>
                </div>
                <span className="text-[#8D7366]">=</span>
                <div>
                  <p className="font-display text-sm font-semibold text-[#2C1F1A]">welchi</p>
                  <p className="text-[10px] text-[#8D7366] mt-0.5">
                    {isEn ? "energy in motion" : "энергия в движении"}
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-3 rounded-3xl bg-[#FAF7F5] border border-[#E5D9D1] p-7 flex flex-col items-center justify-between text-center">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8D7366]">
                {isEn ? "MONOGRAM" : "МОНОГРАММА"}
              </p>
              <div className="my-4">
                <WelchiMark variant="bare" size={84} />
              </div>
              <div className="flex items-center gap-3">
                <WelchiMark variant="dark" size={50} />
                <WelchiMark variant="sand" size={50} />
              </div>
            </div>

            <div className="lg:col-span-4 rounded-3xl bg-[#FAF7F5] border border-[#E5D9D1] p-7 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8D7366]">
                  {isEn ? "PALETTE" : "ПАЛИТРА"}
                </p>
                <span className="text-[11px] text-[#8D7366]">
                  {isEn ? "Tap to copy" : "Нажмите для копирования"}
                </span>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {PALETTE_SWATCHES.map((sw) => (
                  <button
                    key={sw.hex}
                    type="button"
                    onClick={() => handleCopyHex(sw.hex)}
                    style={{ backgroundColor: sw.hex }}
                    aria-label={isEn ? `Copy ${sw.en} ${sw.hex}` : `Копировать ${sw.ru} ${sw.hex}`}
                    className="group h-20 rounded-2xl flex flex-col items-center justify-end p-1.5 hover:scale-[1.04] transition-transform"
                  >
                    <Copy
                      className={`w-3 h-3 mb-1 opacity-0 group-hover:opacity-90 ${
                        sw.lightText ? "text-white" : "text-[#2C1F1A]"
                      }`}
                    />
                    <span
                      className={`text-[9px] font-semibold ${
                        sw.lightText ? "text-[#FAF7F5]" : "text-[#2C1F1A]"
                      }`}
                    >
                      {sw.hex}
                    </span>
                  </button>
                ))}
              </div>
              <div className="mt-4 pt-4 border-t border-[#ECE2DC] flex items-center justify-between gap-3">
                <span className="font-display text-2xl text-[#2C1F1A]">{isEn ? "Aa" : "Аа"}</span>
                <p className="text-xs text-[#8D7366]">
                  {isEn
                    ? "Soft rounded typography and warm calm contrast designed for mobile flow."
                    : "Мягкая скруглённая кириллица и плавная графика для мобильного комфорта."}
                </p>
              </div>
            </div>
          </div>

          {/* Compact Quick-Add Shop Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {displayAtelier.map((item) => (
              <div
                key={item.id}
                className="rounded-3xl bg-[#FAF7F5] border border-[#E5D9D1] p-4 flex items-center gap-4"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-20 h-20 rounded-2xl object-cover shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-display text-sm text-[#2C1F1A] truncate">{item.name}</p>
                  <p className="text-[11px] text-[#8D7366] truncate">{item.variant}</p>
                  <div className="mt-2 flex items-center justify-between">
                    <span className="font-semibold text-sm tabular-nums text-[#2C1F1A]">
                      ${item.price}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleQuickAdd(item.id, item.name)}
                      className="px-3 py-1.5 rounded-full bg-[#2C1F1A] hover:bg-[#4B362F] text-[#FAF7F5] text-[11px] font-semibold inline-flex items-center gap-1"
                    >
                      <ShoppingBag className="w-3 h-3 text-[#E7B6B3]" />
                      {isEn ? "Add" : "В корзину"}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
