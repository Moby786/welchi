"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Star,
  Play,
  CheckCircle2,
  Clock,
  Flame,
  ChevronDown,
  Plus,
  Check,
  ScanLine,
} from "lucide-react";
import { toggleEnrollProgram } from "@/lib/db";
import { localizeProgram, localizeWorkout } from "@/lib/i18n/catalog";
import { useWelchi } from "@/components/providers/WelchiProvider";

export default function ProgramDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug ?? "";

  const {
    isReady,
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
  const [expandedWorkoutId, setExpandedWorkoutId] = useState<string | null>(null);

  const rawProgram = useMemo(() => programs.find((p) => p.slug === slug) ?? null, [programs, slug]);
  const program = useMemo(
    () => (rawProgram ? localizeProgram(rawProgram, lang) : null),
    [rawProgram, lang]
  );

  const programWorkouts = useMemo(
    () =>
      rawProgram
        ? workouts
            .filter((w) => w.programId === rawProgram.id)
            .sort((a, b) => a.dayNumber - b.dayNumber)
            .map((w) => localizeWorkout(w, lang))
        : [],
    [rawProgram, workouts, lang]
  );

  const enrollment = useMemo(
    () => (rawProgram ? enrollments.find((e) => e.programId === rawProgram.id) ?? null : null),
    [rawProgram, enrollments]
  );

  const completedIds = useMemo(
    () => new Set(enrollment?.completedWorkoutIds ?? []),
    [enrollment]
  );

  if (!isReady) {
    return (
      <div className="min-h-[70vh] bg-[#F2ECE8] flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-[#2C1F1A] border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!program) {
    return (
      <div className="min-h-[70vh] bg-[#F2ECE8] flex items-center justify-center px-4">
        <div className="max-w-md w-full rounded-3xl bg-[#FAF7F5] border border-[#E5D9D1] p-8 text-center space-y-4">
          <h1 className="font-display text-2xl text-[#2C1F1A]">
            {isEn ? "Program not found" : "Программа не найдена"}
          </h1>
          <Link
            href="/programs"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#2C1F1A] text-[#FAF7F5] text-sm font-medium"
          >
            <ArrowLeft className="w-4 h-4" /> {isEn ? "All Programs" : "Все программы"}
          </Link>
        </div>
      </div>
    );
  }

  const nextWorkout = programWorkouts.find((w) => !completedIds.has(w.id)) ?? programWorkouts[0];

  async function handleToggleEnroll() {
    if (!program) return;
    if (!user) {
      openAuthModal("login");
      return;
    }
    const status = await toggleEnrollProgram(user.id, program.id);
    notify(
      status === "enrolled"
        ? isEn
          ? `Enrolled in "${program.title}".`
          : `Вы записаны на «${program.title}».`
        : isEn
          ? `Removed "${program.title}" from your plan.`
          : `Вы отписались от «${program.title}».`,
      status === "enrolled" ? "success" : "info"
    );
  }

  return (
    <div className="min-h-screen bg-[#F2ECE8] pb-16">
      <section className="relative bg-[#17100D] text-[#FAF7F5] overflow-hidden">
        <div className="absolute inset-0">
          <video
            src={program.previewVideoUrl || "/videos/morning-sculpt.mp4"}
            poster={program.coverImage}
            autoPlay
            loop
            muted
            playsInline
            className="w-full h-full object-cover opacity-50"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#17100D] via-[#17100D]/82 to-[#17100D]/35" />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
          <Link
            href="/programs"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-[#DBC4BB] hover:text-[#E7B6B3] mb-6"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> {isEn ? "All Programs" : "Все программы"}
          </Link>

          <div className="space-y-4 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-[#E7B6B3]/20 border border-[#E7B6B3]/35 text-xs text-[#E7B6B3]">
                {program.displayCategory}
              </span>
              <span className="px-3 py-1 rounded-full bg-white/10 text-xs">
                {program.durationDays} {isEn ? "days" : "дней"} · {program.displayLevel}
              </span>
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/10 text-xs text-[#E7B6B3]">
                <Star className="w-3.5 h-3.5 fill-[#E7B6B3]" /> {program.rating}
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-5xl font-light">{program.title}</h1>
            <p className="text-sm sm:text-base text-[#DBC4BB]/90 leading-relaxed">
              {program.description}
            </p>
            <p className="text-xs text-[#DBC4BB]/75">
              {isEn ? "Coach:" : "Тренер:"}{" "}
              <strong className="text-[#FAF7F5]">{program.coachName}</strong> · {program.coachRole}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              {nextWorkout && (
                <button
                  type="button"
                  onClick={() => openWorkoutPlayer(nextWorkout.id)}
                  className="px-7 py-3.5 rounded-full bg-[#E7B6B3] hover:bg-[#F1CBC8] text-[#2C1F1A] font-semibold text-sm inline-flex items-center gap-2"
                >
                  <Play className="w-4 h-4 fill-[#2C1F1A]" />
                  <span>
                    {isEn ? `Start: ${nextWorkout.title}` : `Запустить: ${nextWorkout.title}`}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={handleToggleEnroll}
                className={`px-6 py-3.5 rounded-full text-sm font-medium border inline-flex items-center gap-2 ${
                  enrollment
                    ? "bg-[#4B362F] text-[#FAF7F5] border-[#E7B6B3]/40"
                    : "bg-white/10 text-[#FAF7F5] border-white/20"
                }`}
              >
                {enrollment ? <Check className="w-4 h-4 text-[#E7B6B3]" /> : <Plus className="w-4 h-4" />}
                <span>
                  {enrollment
                    ? isEn
                      ? "In My Plan"
                      : "В моём плане"
                    : isEn
                      ? "Enroll"
                      : "Записаться"}
                </span>
              </button>

              <button
                type="button"
                onClick={openPostureModal}
                className="px-5 py-3.5 rounded-full bg-white/10 hover:bg-white/18 text-xs sm:text-sm font-medium inline-flex items-center gap-2"
              >
                <ScanLine className="w-4 h-4 text-[#E7B6B3]" />
                <span>{isEn ? "Check Posture 3D" : "Проверить осанку 3D"}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-4">
          <h2 className="font-display text-2xl text-[#2C1F1A]">
            {isEn ? "Program Sessions" : "Занятия программы"}
          </h2>

          {programWorkouts.map((wk) => {
            const done = completedIds.has(wk.id);
            const open = expandedWorkoutId === wk.id;
            return (
              <div
                key={wk.id}
                className="rounded-3xl bg-[#FAF7F5] border border-[#E5D9D1] overflow-hidden"
              >
                <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-4 min-w-0">
                    <div
                      className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 font-display text-sm ${
                        done ? "bg-[#E7B6B3] text-[#2C1F1A] font-bold" : "bg-[#2C1F1A] text-[#FAF7F5]"
                      }`}
                    >
                      {done ? <CheckCircle2 className="w-5 h-5" /> : `0${wk.dayNumber}`}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-display text-lg text-[#2C1F1A]">{wk.title}</h3>
                      <p className="text-xs sm:text-sm text-[#8D7366] mt-0.5">{wk.subtitle}</p>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-[#4B362F] mt-2">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-[#8D7366]" /> {wk.durationMin}{" "}
                          {isEn ? "min" : "мин"}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Flame className="w-3.5 h-3.5 text-[#8D7366]" /> {wk.calories}{" "}
                          {isEn ? "kcal" : "ккал"}
                        </span>
                        <span>
                          · {wk.steps.length} {isEn ? "steps" : "шагов"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setExpandedWorkoutId(open ? null : wk.id)}
                      className="px-3.5 py-2.5 rounded-full bg-[#EFE7E1] text-xs font-medium text-[#2C1F1A] inline-flex items-center gap-1"
                    >
                      <span>{isEn ? "Exercises" : "Упражнения"}</span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform ${open ? "rotate-180" : ""}`}
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => openWorkoutPlayer(wk.id)}
                      className="px-5 py-2.5 rounded-full bg-[#2C1F1A] hover:bg-[#4B362F] text-[#FAF7F5] text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>{isEn ? "Start" : "Старт"}</span>
                    </button>
                  </div>
                </div>

                <AnimatePresence>
                  {open && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden border-t border-[#ECE2DC] bg-[#F5EFEA]"
                    >
                      <div className="p-5 space-y-3">
                        {wk.steps.map((st, idx) => (
                          <div
                            key={st.id}
                            className="flex items-start justify-between gap-4 rounded-2xl bg-white p-3.5 border border-[#ECE2DC]"
                          >
                            <div>
                              <p className="text-xs font-semibold text-[#2C1F1A]">
                                {idx + 1}. {st.name}
                              </p>
                              <p className="text-xs text-[#8D7366] mt-0.5">{st.cue}</p>
                            </div>
                            <span className="text-xs font-semibold text-[#4B362F] tabular-nums shrink-0">
                              {Math.round(st.durationSec / 60)} {isEn ? "m" : "м"}
                            </span>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        <aside className="lg:col-span-4 space-y-5">
          <div className="rounded-3xl bg-[#FAF7F5] border border-[#E5D9D1] p-6 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#8D7366]">
              {isEn ? "WHAT YOU GAIN" : "ЧТО ДАЁТ ПРОГРАММА"}
            </p>
            <ul className="space-y-3">
              {program.highlights.map((h) => (
                <li key={h} className="flex items-start gap-2.5 text-sm text-[#2C1F1A]">
                  <CheckCircle2 className="w-4 h-4 text-[#8D7366] shrink-0 mt-0.5" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
