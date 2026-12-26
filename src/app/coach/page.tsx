"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Sparkles,
  Send,
  RotateCcw,
  Play,
  Utensils,
  Droplets,
  Plus,
  Check,
  Flame,
  Activity,
  UserCheck,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Moon,
} from "lucide-react";
import {
  addCoachExchange,
  addWater,
  clearCoachHistory,
  logMeal,
  quickLoginDemo,
  toggleEnrollProgram,
  toggleFocusTag,
} from "@/lib/db";
import { generateCoachReply } from "@/lib/coach/engine";
import { localizeProgram, localizeRecipe, localizeUser, tFocusTag } from "@/lib/i18n/catalog";
import type { CoachAction } from "@/lib/db/types";
import { useWelchi } from "@/components/providers/WelchiProvider";

const QUICK_PROMPTS = {
  ru: [
    "Сделай интеллектуальный обзор моей недели",
    "Зажата шея и спина после рабочего дня",
    "Что съесть на ужин, чтобы закрыть норму белка?",
    "Адаптируй тренировку под мою фазу цикла",
    "Я в отеле в командировке, что сделать за 15 минут?",
    "Устала к вечеру, помоги настроиться на сон",
  ],
  en: [
    "Give me an intelligent review of my week",
    "My neck and upper back feel tight after desk work",
    "What should I eat for dinner to hit my protein goal?",
    "Adapt today's workout to my cycle phase",
    "I am in a hotel room, what can I do in 15 minutes?",
    "I feel tired tonight, help me unwind for deep sleep",
  ],
};

export default function CoachPage() {
  const router = useRouter();
  const {
    isReady,
    lang,
    user,
    programs,
    workouts,
    recipes,
    enrollments,
    workoutLogs,
    todayMeals,
    todayCheckin,
    coachMessages,
    wellnessScore,
    openAuthModal,
    openWorkoutPlayer,
    notify,
  } = useWelchi();

  const isEn = lang === "en";
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceReplyOn, setVoiceReplyOn] = useState(false);
  const scrollListRef = useRef<HTMLDivElement | null>(null);
  const prevCountRef = useRef<number>(coachMessages.length);

  const caloriesToday = useMemo(() => todayMeals.reduce((s, m) => s + m.calories, 0), [todayMeals]);
  const proteinToday = useMemo(() => todayMeals.reduce((s, m) => s + m.protein, 0), [todayMeals]);

  useEffect(() => {
    const el = scrollListRef.current;
    if (!el) return;
    if (coachMessages.length > prevCountRef.current || thinking) {
      el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    }
    prevCountRef.current = coachMessages.length;
  }, [coachMessages.length, thinking]);

  function speakReply(text: string) {
    if (!voiceReplyOn || typeof window === "undefined" || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = isEn ? "en-US" : "ru-RU";
      u.rate = 1.02;
      window.speechSynthesis.speak(u);
    } catch {
      // Ignore synthesis errors
    }
  }

  async function handleSend(text: string) {
    const clean = text.trim();
    if (!clean || thinking) return;
    if (!user) {
      openAuthModal("login");
      return;
    }

    setInput("");
    setThinking(true);
    try {
      await new Promise((r) => setTimeout(r, 420));
      const reply = generateCoachReply(
        clean,
        {
          user,
          todayMeals,
          workoutLogs,
          enrollments,
          checkin: todayCheckin,
          programs,
          workouts,
          recipes,
        },
        lang
      );
      await addCoachExchange(user.id, clean, reply.content, reply.actions);
      speakReply(reply.content);
    } finally {
      setThinking(false);
    }
  }

  function handleVoiceInput() {
    if (listening) {
      setListening(false);
      return;
    }
    const fallbackPrompt = isEn
      ? "Give me an intelligent review of my week"
      : "Сделай интеллектуальный обзор моей недели";

    const SpeechRec =
      typeof window !== "undefined"
        ? (window as unknown as {
            SpeechRecognition?: new () => {
              lang: string;
              interimResults: boolean;
              onresult: (e: { results: { [k: number]: { [k: number]: { transcript: string } } } }) => void;
              onerror: () => void;
              onend: () => void;
              start: () => void;
            };
            webkitSpeechRecognition?: new () => {
              lang: string;
              interimResults: boolean;
              onresult: (e: { results: { [k: number]: { [k: number]: { transcript: string } } } }) => void;
              onerror: () => void;
              onend: () => void;
              start: () => void;
            };
          }).SpeechRecognition ||
          (window as unknown as {
            webkitSpeechRecognition?: new () => {
              lang: string;
              interimResults: boolean;
              onresult: (e: { results: { [k: number]: { [k: number]: { transcript: string } } } }) => void;
              onerror: () => void;
              onend: () => void;
              start: () => void;
            };
          }).webkitSpeechRecognition
        : undefined;

    if (!SpeechRec) {
      setListening(true);
      notify(
        isEn ? "Voice demo mode: listening to your request..." : "Голосовой демо-режим: слушаю запрос...",
        "info"
      );
      setTimeout(() => {
        setListening(false);
        handleSend(fallbackPrompt);
      }, 1100);
      return;
    }

    try {
      const rec = new SpeechRec();
      rec.lang = isEn ? "en-US" : "ru-RU";
      rec.interimResults = false;
      setListening(true);
      rec.onresult = (e) => {
        const transcript = e.results[0]?.[0]?.transcript;
        setListening(false);
        if (transcript) {
          handleSend(transcript);
        }
      };
      rec.onerror = () => {
        setListening(false);
        handleSend(fallbackPrompt);
      };
      rec.onend = () => setListening(false);
      rec.start();
    } catch {
      setListening(false);
      handleSend(fallbackPrompt);
    }
  }

  async function executeAction(action: CoachAction) {
    if (!user) {
      openAuthModal("login");
      return;
    }
    if (action.type === "start_workout") {
      openWorkoutPlayer(action.targetId);
      return;
    }
    if (action.type === "open_mind") {
      router.push(action.targetId);
      return;
    }
    if (action.type === "log_recipe") {
      const rawRec = recipes.find((r) => r.id === action.targetId);
      if (!rawRec) return;
      const rec = localizeRecipe(rawRec, lang);
      await logMeal({
        userId: user.id,
        mealType: rawRec.mealType,
        recipeId: rawRec.id,
        name: rawRec.title,
        calories: rawRec.calories,
        protein: rawRec.protein,
        carbs: rawRec.carbs,
        fat: rawRec.fat,
        source: "recipe",
      });
      notify(
        isEn
          ? `AI Coach logged "${rec.title}" (+${rec.calories} kcal, ${rec.protein} g protein).`
          : `ИИ-коуч записал «${rec.title}» (+${rec.calories} ккал, ${rec.protein} г белка).`
      );
      return;
    }
    if (action.type === "enroll_program") {
      const rawProg = programs.find((p) => p.id === action.targetId);
      const prog = rawProg ? localizeProgram(rawProg, lang) : null;
      const status = await toggleEnrollProgram(user.id, action.targetId);
      notify(
        status === "enrolled"
          ? isEn
            ? `Enrolled in "${prog?.title ?? "program"}".`
            : `Вы записаны на «${prog?.title ?? "программу"}».`
          : isEn
            ? "Removed from active programs."
            : "Программа убрана из активных.",
        status === "enrolled" ? "success" : "info"
      );
      return;
    }
    if (action.type === "add_water") {
      const amount = Number(action.targetId) || 250;
      const total = await addWater(user.id, amount);
      notify(isEn ? `Hydration updated: ${total} ml.` : `Гидратация обновлена: ${total} мл.`);
      return;
    }
    if (action.type === "set_focus") {
      const tags = await toggleFocusTag(user.id, action.targetId);
      const labels = tags.map((x) => tFocusTag(x, lang)).join(", ");
      notify(isEn ? `Today's focus: ${labels}.` : `Фокус дня: ${labels}.`);
    }
  }

  if (!isReady) {
    return (
      <div className="min-h-[70vh] bg-[#F2ECE8] flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-[#2C1F1A] border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-[76vh] bg-[#F2ECE8] flex items-center justify-center px-4 py-14">
        <div className="max-w-lg w-full rounded-[2rem] bg-[#2C1F1A] text-[#FAF7F5] p-8 sm:p-10 text-center shadow-2xl space-y-6">
          <div className="w-14 h-14 mx-auto rounded-full bg-[#E7B6B3]/20 flex items-center justify-center">
            <UserCheck className="w-7 h-7 text-[#E7B6B3]" />
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#E7B6B3]">
              {isEn ? "WELCHI AI COACH" : "WELCHI ИИ-КОУЧ"}
            </p>
            <h1 className="font-display text-3xl font-light mt-2">
              {isEn ? "Your 24/7 personal guide" : "Персональный наставник 24/7"}
            </h1>
            <p className="text-sm text-[#DBC4BB]/85 mt-2">
              {isEn
                ? "Sign in so AI Coach can tailor workouts and nutrition around your live Wellness Score, sleep, and protein intake."
                : "Войдите, чтобы ИИ-коуч видел ваш Индекс благополучия, сон, белок и программу дня."}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={() => openAuthModal("login")}
              className="flex-1 py-3.5 px-6 rounded-full bg-[#E7B6B3] text-[#2C1F1A] font-semibold text-sm"
            >
              {isEn ? "Sign In" : "Войти"}
            </button>
            <button
              type="button"
              onClick={async () => {
                const res = await quickLoginDemo("eva@welchi.app");
                if (res.ok) {
                  notify(
                    isEn ? "Signed in as Eva Lindqvist." : "Вы вошли как Ева Линдквист."
                  );
                }
              }}
              className="flex-1 py-3.5 px-6 rounded-full bg-white/10 text-[#FAF7F5] text-sm font-medium"
            >
              {isEn ? "Demo Login (Eva)" : "Демо-вход (Ева)"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const displayUser = localizeUser(user, lang);

  function localizeWelcomeAction(act: CoachAction): CoachAction {
    if (!isEn) return act;
    if (act.targetId === "wk-morning-sculpt") {
      return { ...act, label: "Start Morning Sculpt", detail: "25 min · Pilates · 215 kcal" };
    }
    if (act.targetId === "rec-wild-salmon-tahini") {
      return { ...act, label: "Log Dinner: Wild Salmon", detail: "560 kcal · 42 g protein" };
    }
    if (act.targetId === "wk-desk-decompression") {
      return { ...act, label: "Start Spine Decompression", detail: "20 min · Posture & Relief" };
    }
    return act;
  }

  return (
    <div className="min-h-screen bg-[#F2ECE8] pb-16">
      <section className="bg-[#1D1512] text-[#FAF7F5] border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-[#E7B6B3] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />{" "}
              {isEn ? "PERSONAL AI COACH · VOICE & CHAT" : "ПЕРСОНАЛЬНЫЙ ИИ-КОУЧ · ГОЛОС И ЧАТ"}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-light mt-1.5">
              {isEn ? "Your daily wellness coach" : "Ваш ежедневный велнес-наставник"}
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setVoiceReplyOn((v) => !v);
                notify(
                  !voiceReplyOn
                    ? isEn
                      ? "Spoken AI voice replies enabled."
                      : "Голосовая озвучка ответов включена."
                    : isEn
                      ? "Spoken replies muted."
                      : "Озвучка ответов выключена.",
                  "info"
                );
              }}
              className={`px-4 py-2.5 rounded-full text-xs font-medium inline-flex items-center gap-1.5 border ${
                voiceReplyOn
                  ? "bg-[#E7B6B3] text-[#2C1F1A] border-[#E7B6B3]"
                  : "bg-white/10 text-[#DBC4BB] border-white/15"
              }`}
            >
              {voiceReplyOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span>
                {voiceReplyOn
                  ? isEn
                    ? "Voice On"
                    : "Голос вкл"
                  : isEn
                    ? "Voice Replies"
                    : "Озвучка"}
              </span>
            </button>
            <button
              type="button"
              onClick={async () => {
                await clearCoachHistory(user.id, lang);
                notify(isEn ? "Conversation reset." : "Диалог обновлён.", "info");
              }}
              className="px-4 py-2.5 rounded-full bg-white/10 hover:bg-white/18 text-xs font-medium text-[#DBC4BB] inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" /> {isEn ? "Reset" : "Сбросить"}
            </button>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Live Context Sidebar */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="rounded-3xl bg-[#2C1F1A] text-[#FAF7F5] p-6 space-y-4 shadow-lg">
            <div className="flex items-center justify-between">
              <p className="text-xs uppercase tracking-widest text-[#E7B6B3]">
                {isEn ? "LIVE CONTEXT" : "ЖИВОЙ КОНТЕКСТ"}
              </p>
              <span className="inline-flex items-center gap-1.5 text-[11px] text-[#DBC4BB]">
                <span className="w-2 h-2 rounded-full bg-[#E7B6B3] animate-pulse" /> IndexedDB
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-2xl bg-[#211713] p-3.5 border border-white/8">
                <p className="text-[#DBC4BB]/70">{isEn ? "Wellness Score" : "Индекс дня"}</p>
                <p className="font-display text-xl text-[#E7B6B3] mt-0.5 tabular-nums">
                  {wellnessScore.overall} / 100
                </p>
              </div>
              <div className="rounded-2xl bg-[#211713] p-3.5 border border-white/8">
                <p className="text-[#DBC4BB]/70 flex items-center gap-1">
                  <Flame className="w-3 h-3 text-[#E7B6B3]" /> {isEn ? "Streak" : "Серия"}
                </p>
                <p className="font-display text-xl text-[#FAF7F5] mt-0.5 tabular-nums">
                  {user.streakDays} {isEn ? "d" : "дн."}
                </p>
              </div>
              <div className="rounded-2xl bg-[#211713] p-3.5 border border-white/8">
                <p className="text-[#DBC4BB]/70">{isEn ? "Nutrition" : "Питание"}</p>
                <p className="text-sm font-semibold text-[#FAF7F5] mt-1 tabular-nums">
                  {isEn
                    ? `${caloriesToday} kcal · ${proteinToday}g P`
                    : `${caloriesToday} ккал · ${proteinToday}г Б`}
                </p>
              </div>
              <div className="rounded-2xl bg-[#211713] p-3.5 border border-white/8">
                <p className="text-[#DBC4BB]/70">{isEn ? "Recovery / HRV" : "Ресурс / HRV"}</p>
                <p className="text-sm font-semibold text-[#FAF7F5] mt-1 tabular-nums">
                  {todayCheckin?.recoveryScore ?? 82}% · {user.hrvMs} {isEn ? "ms" : "мс"}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-3xl bg-[#FAF7F5] border border-[#E5D9D1] p-5 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#8D7366] flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5" /> {isEn ? "Quick Prompts" : "Быстрые запросы"}
            </p>
            <div className="flex flex-col gap-2">
              {QUICK_PROMPTS[lang].map((qp) => (
                <button
                  key={qp}
                  type="button"
                  disabled={thinking}
                  onClick={() => handleSend(qp)}
                  className="text-left px-3.5 py-2.5 rounded-2xl bg-[#F2ECE8] hover:bg-[#E7DCD5] text-xs font-medium text-[#2C1F1A] transition-colors disabled:opacity-50"
                >
                  {qp}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Main Chat Area */}
        <section className="lg:col-span-8 rounded-[2rem] bg-[#FAF7F5] border border-[#E5D9D1] shadow-sm flex flex-col h-[560px] sm:h-[670px] overflow-hidden">
          <div ref={scrollListRef} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
            {coachMessages.map((msg) => {
              const isUser = msg.role === "user";
              let renderedContent = msg.content;
              if (msg.id === "cmsg-eva-welcome") {
                renderedContent = isEn
                  ? `Good morning, ${displayUser.firstName}. Your live Wellness Score is ${wellnessScore.overall} out of 100: recovery ${todayCheckin?.recoveryScore ?? 82}%, ${(todayCheckin?.steps ?? 6240).toLocaleString("en-US")} steps, ${caloriesToday} kcal (${proteinToday} g protein), and a ${user.streakDays}-day streak. Voice coaching and HD studio videos are ready below.`
                  : `Доброе утро, ${displayUser.firstName}. Ваш живой Индекс благополучия сейчас ${wellnessScore.overall} из 100: восстановление ${todayCheckin?.recoveryScore ?? 82}%, ${(todayCheckin?.steps ?? 6240).toLocaleString("ru-RU")} шагов, ${caloriesToday} ккал (${proteinToday} г белка) и серия ${user.streakDays} дней. Голосовой режим и видео-тренировки готовы к запуску ниже.`;
              } else if (msg.id === "cmsg-marcus-welcome") {
                renderedContent = isEn
                  ? `Welcome back, ${displayUser.firstName}. Wellness Score ${wellnessScore.overall}/100, ${user.streakDays}-day streak, recovery ${todayCheckin?.recoveryScore ?? 76}%. Ready for a 20-minute spine decompression flow or a high-protein meal recommendation?`
                  : `С возвращением, ${displayUser.firstName}. Индекс ${wellnessScore.overall}/100, серия ${user.streakDays} дней, восстановление ${todayCheckin?.recoveryScore ?? 76}%. Готовы к 20-минутной декомпрессии спины и плеч или подберём белковый обед?`;
              }
              const renderedActions = msg.actions?.map((a) =>
                msg.id === "cmsg-eva-welcome" || msg.id === "cmsg-marcus-welcome"
                  ? localizeWelcomeAction(a)
                  : a
              );

              return (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
                >
                  <div
                    className={`max-w-[90%] sm:max-w-[82%] rounded-3xl px-5 py-3.5 text-sm leading-relaxed ${
                      isUser
                        ? "bg-[#2C1F1A] text-[#FAF7F5] rounded-br-md"
                        : "bg-white border border-[#E7DCD5] text-[#2C1F1A] rounded-bl-md"
                    }`}
                  >
                    {!isUser && (
                      <p className="text-[10px] font-semibold uppercase tracking-widest text-[#8D7366] mb-1.5 flex items-center gap-1">
                        <Sparkles className="w-3 h-3" /> {isEn ? "welchi AI Coach" : "welchi ИИ-Коуч"}
                      </p>
                    )}
                    <p>{renderedContent}</p>
                  </div>

                  {renderedActions && renderedActions.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-2 max-w-[92%]">
                      {renderedActions.map((act) => (
                        <button
                          key={`${msg.id}-${act.type}-${act.targetId}`}
                          type="button"
                          onClick={() => executeAction(act)}
                          className="flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-[#2C1F1A] hover:bg-[#4B362F] text-[#FAF7F5] text-left transition-all shadow-sm"
                        >
                          <span className="w-8 h-8 rounded-xl bg-[#E7B6B3] text-[#2C1F1A] flex items-center justify-center shrink-0">
                            {act.type === "start_workout" && <Play className="w-3.5 h-3.5 fill-current" />}
                            {act.type === "log_recipe" && <Utensils className="w-3.5 h-3.5" />}
                            {act.type === "add_water" && <Droplets className="w-3.5 h-3.5" />}
                            {act.type === "enroll_program" && <Plus className="w-3.5 h-3.5" />}
                            {act.type === "set_focus" && <Check className="w-3.5 h-3.5" />}
                            {act.type === "open_mind" && <Moon className="w-3.5 h-3.5" />}
                          </span>
                          <div>
                            <p className="text-xs font-semibold text-[#FAF7F5]">{act.label}</p>
                            <p className="text-[10px] text-[#DBC4BB]/80">{act.detail}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </motion.div>
              );
            })}

            {thinking && (
              <div className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-white border border-[#E7DCD5] w-fit text-xs text-[#8D7366]">
                <Sparkles className="w-3.5 h-3.5 animate-spin" />
                <span>{isEn ? "Analyzing your live metrics..." : "Анализирую ваши показатели..."}</span>
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend(input);
            }}
            className="p-3.5 sm:p-4 bg-white border-t border-[#E7DCD5] flex items-center gap-2"
          >
            <button
              type="button"
              onClick={handleVoiceInput}
              aria-label={isEn ? "Voice input" : "Голосовой ввод"}
              className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 transition-all ${
                listening
                  ? "bg-rose-500 text-white animate-pulse"
                  : "bg-[#EFE7E1] hover:bg-[#E4D6CD] text-[#2C1F1A]"
              }`}
            >
              {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>

            <label htmlFor="coach-prompt" className="sr-only">
              {isEn ? "Message AI Coach" : "Сообщение ИИ-коучу"}
            </label>
            <input
              id="coach-prompt"
              name="coachPrompt"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                listening
                  ? isEn
                    ? "Listening to your voice..."
                    : "Слушаю ваш голос..."
                  : isEn
                    ? "Ask about workouts, posture, nutrition, or sleep..."
                    : "Спросите про тренировку, осанку, питание или сон..."
              }
              className="flex-1 px-4 py-3 rounded-full bg-[#FAF7F5] border border-[#DBC4BB] text-sm text-[#2C1F1A] placeholder:text-[#8D7366]/65 focus:outline-none focus:border-[#4B362F]"
            />

            <button
              type="submit"
              disabled={!input.trim() || thinking}
              aria-label={isEn ? "Send message" : "Отправить сообщение"}
              className="w-11 h-11 rounded-full bg-[#2C1F1A] hover:bg-[#4B362F] text-[#E7B6B3] flex items-center justify-center shrink-0 disabled:opacity-45"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
