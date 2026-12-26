"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  Search,
  Star,
  ArrowRight,
  Check,
  Play,
  Clock,
  Flame,
  Plus,
  Filter,
  ScanLine,
} from "lucide-react";
import { toggleEnrollProgram } from "@/lib/db";
import type { ExperienceLevel, ProgramCategory } from "@/lib/db/types";
import { localizeProgram, localizeWorkout, tCategory, tLevel } from "@/lib/i18n/catalog";
import { useWelchi } from "@/components/providers/WelchiProvider";

const CATEGORIES: ("Все" | ProgramCategory)[] = [
  "Все",
  "Пилатес и йога",
  "Силовые",
  "Гибкость",
  "Осанка",
  "Дом и отель",
  "Восстановление",
];

const LEVELS: ("Все" | ExperienceLevel)[] = ["Все", "Начинающий", "Средний", "Любой уровень"];

function ProgramsContent() {
  const searchParams = useSearchParams();
  const initialCat = (searchParams.get("category") as ProgramCategory | null) ?? "Все";

  const {
    lang,
    programs,
    workouts,
    enrollments,
    user,
    openAuthModal,
    openWorkoutPlayer,
    openPostureModal,
    notify,
  } = useWelchi();

  const isEn = lang === "en";
  const [category, setCategory] = useState<"Все" | ProgramCategory>(
    CATEGORIES.includes(initialCat) ? initialCat : "Все"
  );
  const [level, setLevel] = useState<"Все" | ExperienceLevel>("Все");
  const [search, setSearch] = useState("");
  const [enrolledOnly, setEnrolledOnly] = useState(false);

  const enrolledSet = useMemo(() => new Set(enrollments.map((e) => e.programId)), [enrollments]);

  const filteredPrograms = useMemo(() => {
    const q = search.trim().toLowerCase();
    return programs
      .filter((p) => {
        if (category !== "Все" && p.category !== category) return false;
        if (level !== "Все" && p.level !== level) return false;
        if (enrolledOnly && !enrolledSet.has(p.id)) return false;
        if (q) {
          const lp = localizeProgram(p, lang);
          const hay = [
            p.title,
            p.description,
            p.coachName,
            ...p.focusTags,
            lp.title,
            lp.description,
            lp.coachName,
            ...lp.focusTags,
          ]
            .join(" ")
            .toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .map((p) => localizeProgram(p, lang));
  }, [programs, category, level, enrolledOnly, enrolledSet, search, lang]);

  const filteredWorkouts = useMemo(
    () =>
      workouts
        .filter((w) => (category === "Все" ? true : w.category === category))
        .map((w) => localizeWorkout(w, lang)),
    [workouts, category, lang]
  );

  async function handleEnrollToggle(programId: string, title: string) {
    if (!user) {
      openAuthModal("login");
      notify(
        isEn ? "Sign in to enroll in a program." : "Войдите, чтобы записаться на программу.",
        "info"
      );
      return;
    }
    const status = await toggleEnrollProgram(user.id, programId);
    notify(
      status === "enrolled"
        ? isEn
          ? `Enrolled in "${title}". Added to Today.`
          : `Вы записались на «${title}». Добавлено в Мой день.`
        : isEn
          ? `Removed "${title}" from active programs.`
          : `Программа «${title}» убрана из активных.`,
      status === "enrolled" ? "success" : "info"
    );
  }

  return (
    <div className="min-h-screen bg-[#F2ECE8] pb-16">
      <section className="bg-[#1D1512] text-[#FAF7F5] border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-[#E7B6B3]">
                {isEn ? "EXPANDED FITNESS PROGRAMS" : "РАСШИРЕННЫЕ ФИТНЕС-ПРОГРАММЫ"}
              </p>
              <h1 className="font-display text-3xl sm:text-5xl font-light mt-2">
                {isEn ? "Programs for every goal" : "Программы под любую цель"}
              </h1>
              <p className="text-sm sm:text-base text-[#DBC4BB]/85 max-w-2xl mt-2.5">
                {isEn
                  ? "Pilates and yoga, sculpted strength, flexibility, posture relief, hotel travel flows, and guided recovery."
                  : "Пилатес и йога, силовые, гибкость, осанка, тренировки в отеле и управляемое восстановление."}
              </p>
            </div>

            <button
              type="button"
              onClick={openPostureModal}
              className="self-start lg:self-auto px-5 py-3 rounded-full bg-[#E7B6B3] hover:bg-[#F1CBC8] text-[#2C1F1A] text-xs sm:text-sm font-semibold inline-flex items-center gap-2 shrink-0 shadow-lg"
            >
              <ScanLine className="w-4 h-4" />
              <span>{isEn ? "AI Movement Analysis (3D)" : "ИИ-анализ техники (3D)"}</span>
            </button>
          </div>

          <div className="mt-7 flex flex-col md:flex-row gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-[#DBC4BB]/60 absolute left-4 top-1/2 -translate-y-1/2" />
              <label htmlFor="program-search" className="sr-only">
                {isEn ? "Search programs" : "Поиск программ"}
              </label>
              <input
                id="program-search"
                name="search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={
                  isEn
                    ? "Search: Pilates, posture, hotel, Clara..."
                    : "Поиск: пилатес, осанка, отель, Клара..."
                }
                className="w-full pl-11 pr-4 py-3 rounded-full bg-[#2C1F1A] border border-white/15 text-sm text-[#FAF7F5] placeholder:text-[#DBC4BB]/50 focus:outline-none focus:border-[#E7B6B3]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-[#2C1F1A] border border-white/15">
                <Filter className="w-3.5 h-3.5 text-[#E7B6B3]" />
                <select
                  id="program-level-filter"
                  name="level"
                  aria-label={isEn ? "Experience level" : "Уровень подготовки"}
                  value={level}
                  onChange={(e) => setLevel(e.target.value as "Все" | ExperienceLevel)}
                  className="bg-transparent text-xs text-[#FAF7F5] focus:outline-none pr-1"
                >
                  {LEVELS.map((l) => (
                    <option key={l} value={l} className="bg-[#2C1F1A]">
                      {isEn
                        ? `Level: ${l === "Все" ? "All" : tLevel(l, lang)}`
                        : `Уровень: ${l}`}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={() => setEnrolledOnly((v) => !v)}
                className={`px-4 py-2.5 rounded-full text-xs font-medium border transition-colors ${
                  enrolledOnly
                    ? "bg-[#E7B6B3] text-[#2C1F1A] border-[#E7B6B3]"
                    : "bg-[#2C1F1A] text-[#DBC4BB] border-white/15"
                }`}
              >
                {isEn
                  ? `My Programs (${enrollments.length})`
                  : `Мои программы (${enrollments.length})`}
              </button>
            </div>
          </div>

          <div className="mt-5 flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                  category === cat
                    ? "bg-[#E7B6B3] text-[#2C1F1A] font-semibold"
                    : "bg-white/8 text-[#DBC4BB] hover:bg-white/15"
                }`}
              >
                {cat === "Все" ? (isEn ? "All" : "Все") : tCategory(cat, lang)}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-14">
        {filteredPrograms.length === 0 ? (
          <div className="rounded-3xl bg-[#FAF7F5] border border-[#E5D9D1] p-10 text-center space-y-3">
            <p className="font-display text-xl text-[#2C1F1A]">
              {isEn ? "No matching programs found" : "Программы не найдены"}
            </p>
            <button
              type="button"
              onClick={() => {
                setCategory("Все");
                setLevel("Все");
                setSearch("");
                setEnrolledOnly(false);
              }}
              className="px-5 py-2.5 rounded-full bg-[#2C1F1A] text-[#FAF7F5] text-xs font-semibold"
            >
              {isEn ? "Reset Filters" : "Сбросить фильтры"}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPrograms.map((prog, idx) => {
              const isEnrolled = enrolledSet.has(prog.id);
              return (
                <motion.article
                  key={prog.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="group rounded-[1.8rem] bg-[#FAF7F5] border border-[#E5D9D1] overflow-hidden shadow-xs hover:shadow-lg transition-all flex flex-col"
                >
                  <Link
                    href={`/programs/${prog.slug}`}
                    className="relative aspect-[16/11] overflow-hidden block"
                  >
                    <img
                      src={prog.coverImage}
                      alt={prog.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1D1512]/82 via-transparent to-transparent" />
                    <div className="absolute top-3.5 left-3.5 flex flex-wrap items-center gap-1.5">
                      <span className="px-3 py-1 rounded-full bg-[#1D1512]/80 text-[11px] font-medium text-[#FAF7F5]">
                        {prog.displayCategory}
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-[#FAF7F5]/90 text-[11px] font-semibold text-[#2C1F1A]">
                        {prog.displayLevel}
                      </span>
                    </div>
                    <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between text-[#FAF7F5]">
                      <div>
                        <h2 className="font-display text-xl sm:text-2xl font-light">{prog.title}</h2>
                        <p className="text-xs text-[#DBC4BB]">{prog.subtitle}</p>
                      </div>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#2C1F1A]/85 text-xs text-[#E7B6B3]">
                        <Star className="w-3.5 h-3.5 fill-[#E7B6B3]" /> {prog.rating}
                      </span>
                    </div>
                  </Link>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-3">
                      <p className="text-sm text-[#4B362F]/85 leading-relaxed line-clamp-2">
                        {prog.description}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {prog.focusTags.map((tag) => (
                          <span
                            key={tag}
                            className="px-2.5 py-1 rounded-full bg-[#EFE7E1] text-[11px] text-[#4B362F]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                      <p className="text-xs text-[#8D7366]">
                        {isEn
                          ? `Coach ${prog.coachName} · ${prog.enrolledCount.toLocaleString("en-US")} members`
                          : `Тренер ${prog.coachName} · ${prog.enrolledCount.toLocaleString("ru-RU")} участников`}
                      </p>
                    </div>

                    <div className="flex items-center gap-2.5 pt-3 border-t border-[#ECE2DC]">
                      <button
                        type="button"
                        onClick={() => handleEnrollToggle(prog.id, prog.title)}
                        className={`px-4 py-2.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                          isEnrolled
                            ? "bg-[#E7B6B3] text-[#2C1F1A]"
                            : "bg-[#EFE7E1] text-[#2C1F1A] hover:bg-[#E4D6CD]"
                        }`}
                      >
                        {isEnrolled ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                        <span>
                          {isEnrolled
                            ? isEn
                              ? "Enrolled"
                              : "В плане"
                            : isEn
                              ? "Enroll"
                              : "Записаться"}
                        </span>
                      </button>

                      <Link
                        href={`/programs/${prog.slug}`}
                        className="flex-1 py-2.5 px-4 rounded-full bg-[#2C1F1A] hover:bg-[#4B362F] text-[#FAF7F5] text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                      >
                        <span>{isEn ? "View Program" : "Программа"}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}

        <section className="space-y-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8D7366]">
              {isEn ? "QUICK START" : "БЫСТРЫЙ СТАРТ"}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl text-[#2C1F1A] mt-1">
              {isEn
                ? "Launch an instructor video right now"
                : "Запустите сессию в плеере прямо сейчас"}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredWorkouts.map((wk) => (
              <div
                key={wk.id}
                className="rounded-3xl bg-[#FAF7F5] border border-[#E5D9D1] p-4 flex items-center gap-3.5 overflow-hidden"
              >
                <div className="relative w-24 h-20 rounded-2xl overflow-hidden shrink-0 bg-[#1D1512]">
                  <video
                    src={wk.videoUrl || "/videos/morning-sculpt.mp4"}
                    poster={wk.coverImage}
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-[#16100D]/80 text-[9px] font-semibold text-[#E7B6B3]">
                    HD
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <span className="text-[10px] uppercase tracking-wider text-[#8D7366] block truncate">
                    {wk.displayCategory} · {wk.coachName}
                  </span>
                  <h3 className="font-display text-sm sm:text-base text-[#2C1F1A] line-clamp-2 leading-snug mt-0.5">
                    {wk.title}
                  </h3>
                  <div className="flex items-center gap-2.5 text-xs text-[#8D7366] mt-1">
                    <span className="inline-flex items-center gap-1 whitespace-nowrap">
                      <Clock className="w-3 h-3" /> {wk.durationMin} {isEn ? "m" : "м"}
                    </span>
                    <span className="inline-flex items-center gap-1 whitespace-nowrap">
                      <Flame className="w-3 h-3" /> {wk.calories} {isEn ? "kcal" : "ккал"}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => openWorkoutPlayer(wk.id)}
                  aria-label={isEn ? `Start ${wk.title}` : `Запустить ${wk.title}`}
                  className="w-11 h-11 rounded-full bg-[#2C1F1A] hover:bg-[#E7B6B3] text-[#FAF7F5] hover:text-[#2C1F1A] flex items-center justify-center shrink-0 transition-colors"
                >
                  <Play className="w-4 h-4 fill-current" />
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

export default function ProgramsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[70vh] bg-[#F2ECE8] flex items-center justify-center">
          <div className="w-8 h-8 rounded-full border-2 border-[#2C1F1A] border-t-transparent animate-spin" />
        </div>
      }
    >
      <ProgramsContent />
    </Suspense>
  );
}
