"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Wind,
  Play,
  Pause,
  Volume2,
  VolumeX,
  BookOpen,
  Moon,
  Sparkles,
  Trash2,
  Plus,
} from "lucide-react";
import { addJournalEntry, deleteJournalEntry, upsertTodayCheckin } from "@/lib/db";
import type { JournalEntry } from "@/lib/db/types";
import { useWelchi } from "@/components/providers/WelchiProvider";
import { ThreeWellnessOrb } from "@/components/three/ThreeWellnessOrb";

const BREATH_MODES = [
  {
    id: "478",
    title: "4-7-8 Глубокий сон",
    subtitle: "Успокаивает пульс и снижает кортизол за 3 минуты",
    inhale: 4,
    hold: 7,
    exhale: 8,
  },
  {
    id: "box",
    title: "Квадрат 4-4-4-4",
    subtitle: "Ясная концентрация перед важной встречей",
    inhale: 4,
    hold: 4,
    exhale: 4,
  },
  {
    id: "energy",
    title: "Утренний баланс 4-2-6",
    subtitle: "Мягкое пробуждение и ровный ритм энергии",
    inhale: 4,
    hold: 2,
    exhale: 6,
  },
];

const SLEEP_SOUNDS = [
  { id: "rain", label: "Тёплый дождь", freq: 196, desc: "Мягкий природный шум" },
  { id: "bowl", label: "Тибетская чаша 432 Гц", freq: 216, desc: "Глубокий обертон" },
  { id: "ocean", label: "Ночной океан", freq: 144, desc: "Плавные низкие волны" },
];

const MOODS: JournalEntry["mood"][] = ["Сияние", "Баланс", "Спокойствие", "Усталость"];

export default function MindPage() {
  const { user, journalEntries, openAuthModal, notify } = useWelchi();

  const [mode, setMode] = useState(BREATH_MODES[0]);
  const [running, setRunning] = useState(false);
  const [phase, setPhase] = useState<"inhale" | "hold" | "exhale" | "idle">("idle");
  const [phaseSec, setPhaseSec] = useState(mode.inhale);
  const [cyclesDone, setCyclesDone] = useState(0);

  // Ambient Web Audio Soundscape engine
  const [activeSound, setActiveSound] = useState<string | null>(null);
  const [volume, setVolume] = useState(0.35);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);

  // Personal Journal form
  const [jMood, setJMood] = useState<JournalEntry["mood"]>("Спокойствие");
  const [jTitle, setJTitle] = useState("");
  const [jContent, setJContent] = useState("");
  const [jGratitude, setJGratitude] = useState("");

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      setPhaseSec((prev) => {
        if (prev > 1) return prev - 1;
        setPhase((cur) => {
          if (cur === "inhale") {
            setPhaseSec(mode.hold);
            return "hold";
          }
          if (cur === "hold") {
            setPhaseSec(mode.exhale);
            return "exhale";
          }
          setCyclesDone((c) => c + 1);
          setPhaseSec(mode.inhale);
          return "inhale";
        });
        return 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [running, mode]);

  useEffect(() => {
    if (gainRef.current) {
      gainRef.current.gain.value = volume * 0.14;
    }
  }, [volume]);

  useEffect(() => {
    return () => {
      try {
        oscRef.current?.stop();
        audioCtxRef.current?.close();
      } catch {
        // Ignore cleanup errors
      }
    };
  }, []);

  function toggleBreath() {
    if (running) {
      setRunning(false);
      setPhase("idle");
      if (cyclesDone > 0 && user) {
        upsertTodayCheckin(user.id, { stressLevel: "Низкий", recoveryScore: 86 }).catch(() => {});
        notify(`Практика дыхания сохранена (${cyclesDone} циклов). Уровень стресса снижен.`);
      }
    } else {
      setPhase("inhale");
      setPhaseSec(mode.inhale);
      setRunning(true);
    }
  }

  function toggleSleepSound(soundId: string, freq: number) {
    try {
      oscRef.current?.stop();
      audioCtxRef.current?.close();
    } catch {
      // Ignore
    }
    oscRef.current = null;
    audioCtxRef.current = null;

    if (activeSound === soundId) {
      setActiveSound(null);
      return;
    }

    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = soundId === "bowl" ? "sine" : "triangle";
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(volume * 0.14, ctx.currentTime);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      audioCtxRef.current = ctx;
      oscRef.current = osc;
      gainRef.current = gain;
      setActiveSound(soundId);
      notify("Атмосферный звук для сна запущен.", "info");
    } catch {
      notify("Браузер ограничил автовоспроизведение звука.", "info");
    }
  }

  async function handleSaveJournal(e: React.FormEvent) {
    e.preventDefault();
    if (!user) {
      openAuthModal("login");
      return;
    }
    if (!jContent.trim()) return;
    await addJournalEntry({
      userId: user.id,
      mood: jMood,
      title: jTitle || "Вечерние размышления",
      content: jContent,
      gratitude: jGratitude,
    });
    await upsertTodayCheckin(user.id, { mood: jMood });
    setJTitle("");
    setJContent("");
    setJGratitude("");
    notify("Запись сохранена в ваш личный дневник IndexedDB.");
  }

  const phaseLabel =
    phase === "inhale"
      ? "Медленный вдох"
      : phase === "hold"
        ? "Спокойная задержка"
        : phase === "exhale"
          ? "Длинный выдох"
          : "Готовы начать";

  return (
    <div className="min-h-screen bg-[#131110] text-[#FAF7F5] pb-16">
      {/* SERENE DARK SANCTUARY HERO WITH THREE.JS LIVE BREATHING ORB */}
      <section className="relative overflow-hidden border-b border-white/10 bg-gradient-to-b from-[#0E1617] via-[#151817] to-[#1C1411]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-5">
              <p className="text-xs uppercase tracking-[0.22em] text-[#9BD4D1] flex items-center gap-1.5">
                <Moon className="w-3.5 h-3.5" /> ОСОЗНАННОСТЬ И ГЛУБОКИЙ СОН
              </p>
              <h1 className="font-display text-3xl sm:text-5xl font-light text-[#FAF7F5]">
                Тишина внутри каждого дня
              </h1>
              <p className="text-sm sm:text-base text-[#DBC4BB]/85 leading-relaxed max-w-xl">
                Управляемое 3D-дыхание, гармоничные звуки для сна, отслеживание настроения и
                приватный дневник благодарности.
              </p>

              <div className="flex flex-wrap gap-2 pt-1">
                {BREATH_MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setRunning(false);
                      setPhase("idle");
                      setMode(m);
                      setPhaseSec(m.inhale);
                    }}
                    className={`px-4 py-2.5 rounded-full text-xs font-medium border transition-all ${
                      mode.id === m.id
                        ? "bg-[#9BD4D1] text-[#131A1A] border-[#9BD4D1] font-semibold"
                        : "bg-white/6 text-[#DBC4BB] border-white/12 hover:bg-white/12"
                    }`}
                  >
                    {m.title}
                  </button>
                ))}
              </div>
              <p className="text-xs text-[#9BD4D1]/85">{mode.subtitle}</p>
            </div>

            {/* Live Three.js Breathing Sphere */}
            <div className="lg:col-span-6 flex flex-col items-center">
              <div className="relative w-64 h-64 sm:w-76 sm:h-76 flex items-center justify-center">
                <ThreeWellnessOrb
                  score={92}
                  breathPhase={phase}
                  tone="calm"
                  className="w-full h-full"
                />
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-[11px] uppercase tracking-[0.2em] text-[#FAF7F5]/80">
                    {phaseLabel}
                  </span>
                  <span className="font-display text-5xl font-light tabular-nums text-white mt-1 drop-shadow">
                    {running ? phaseSec : `${mode.inhale}:${mode.hold}:${mode.exhale}`}
                  </span>
                  <span className="text-[11px] text-[#9BD4D1] mt-1">
                    {cyclesDone > 0 ? `Циклов: ${cyclesDone}` : "Синхронно с 3D-сферой"}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={toggleBreath}
                className="mt-3 px-8 py-3.5 rounded-full bg-[#E7B6B3] hover:bg-[#F1CBC8] text-[#2C1F1A] font-semibold text-sm inline-flex items-center gap-2 shadow-xl"
              >
                {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
                <span>{running ? "Завершить практику" : "Начать 3D-дыхание"}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sleep Sounds & Evening Rituals */}
        <section className="lg:col-span-5 space-y-5">
          <div className="rounded-3xl bg-[#211814] border border-white/10 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-widest text-[#E7B6B3] flex items-center gap-1.5">
                  <Wind className="w-3.5 h-3.5" /> ЗВУКИ ДЛЯ СНА
                </p>
                <h2 className="font-display text-xl mt-0.5">Аудио-атмосфера</h2>
              </div>
              {activeSound ? (
                <Volume2 className="w-4 h-4 text-[#9BD4D1]" />
              ) : (
                <VolumeX className="w-4 h-4 text-[#DBC4BB]/50" />
              )}
            </div>

            <div className="space-y-2.5">
              {SLEEP_SOUNDS.map((s) => {
                const playing = activeSound === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => toggleSleepSound(s.id, s.freq)}
                    className={`w-full rounded-2xl p-4 border flex items-center justify-between text-left transition-all ${
                      playing
                        ? "bg-[#243636] border-[#9BD4D1]/60"
                        : "bg-[#19120F] border-white/10 hover:border-white/25"
                    }`}
                  >
                    <div>
                      <p className="text-sm font-semibold">{s.label}</p>
                      <p className="text-xs text-[#DBC4BB]/70 mt-0.5">{s.desc}</p>
                    </div>
                    <span
                      className={`w-9 h-9 rounded-full flex items-center justify-center ${
                        playing ? "bg-[#9BD4D1] text-[#131A1A]" : "bg-white/10 text-[#FAF7F5]"
                      }`}
                    >
                      {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="pt-2">
              <div className="flex justify-between text-xs text-[#DBC4BB]/75 mb-1.5">
                <label htmlFor="sleep-volume">Громкость атмосферы</label>
                <span className="tabular-nums">{Math.round(volume * 100)}%</span>
              </div>
              <input
                id="sleep-volume"
                type="range"
                min={0.05}
                max={1}
                step={0.05}
                value={volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                className="w-full accent-[#E7B6B3]"
              />
            </div>
          </div>

          <div className="rounded-3xl bg-[#211814] border border-white/10 p-6 space-y-3">
            <p className="text-xs uppercase tracking-widest text-[#E7B6B3] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> ВЕЧЕРНИЙ РИТУАЛ
            </p>
            <p className="text-sm text-[#DBC4BB] leading-relaxed">
              Приглушите свет за 30 минут до сна, включите Тибетскую чашу и сделайте 4 цикла
              дыхания 4-7-8. Это ускоряет переход в глубокую фазу сна и повышает HRV к утру.
            </p>
          </div>
        </section>

        {/* Personal Journal + Mood Tracker */}
        <section className="lg:col-span-7 space-y-6">
          <form
            onSubmit={handleSaveJournal}
            className="rounded-3xl bg-[#211814] border border-white/10 p-6 space-y-4"
          >
            <div>
              <p className="text-xs uppercase tracking-widest text-[#E7B6B3] flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" /> ЛИЧНЫЙ ДНЕВНИК И НАСТРОЕНИЕ
              </p>
              <h2 className="font-display text-2xl font-light mt-1">
                Зафиксируйте мысли и благодарность
              </h2>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {MOODS.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setJMood(m)}
                  className={`py-2 rounded-xl text-xs font-medium border transition-colors ${
                    jMood === m
                      ? "bg-[#E7B6B3] text-[#2C1F1A] border-[#E7B6B3] font-semibold"
                      : "bg-[#19120F] text-[#DBC4BB] border-white/10"
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>

            <input
              id="journal-title"
              name="journalTitle"
              aria-label="Заголовок записи"
              type="text"
              value={jTitle}
              onChange={(e) => setJTitle(e.target.value)}
              placeholder="Заголовок записи (например, Спокойный вечер)"
              className="w-full px-4 py-3 rounded-2xl bg-[#16100D] border border-white/12 text-sm text-[#FAF7F5] placeholder:text-[#DBC4BB]/45 focus:outline-none focus:border-[#E7B6B3]"
            />

            <textarea
              id="journal-content"
              name="journalContent"
              aria-label="Текст записи"
              rows={3}
              required
              value={jContent}
              onChange={(e) => setJContent(e.target.value)}
              placeholder="Как прошёл день, что принесло лёгкость и энергию?"
              className="w-full px-4 py-3 rounded-2xl bg-[#16100D] border border-white/12 text-sm text-[#FAF7F5] placeholder:text-[#DBC4BB]/45 focus:outline-none focus:border-[#E7B6B3]"
            />

            <input
              id="journal-gratitude"
              name="journalGratitude"
              aria-label="Благодарность дня"
              type="text"
              value={jGratitude}
              onChange={(e) => setJGratitude(e.target.value)}
              placeholder="За что вы благодарны сегодня?"
              className="w-full px-4 py-3 rounded-2xl bg-[#16100D] border border-white/12 text-sm text-[#FAF7F5] placeholder:text-[#DBC4BB]/45 focus:outline-none focus:border-[#E7B6B3]"
            />

            <button
              type="submit"
              className="px-6 py-3 rounded-full bg-[#E7B6B3] hover:bg-[#F1CBC8] text-[#2C1F1A] text-sm font-semibold inline-flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> Сохранить запись
            </button>
          </form>

          {/* Saved Entries */}
          <div className="space-y-3">
            <h3 className="font-display text-lg text-[#DBC4BB]">
              Архив дневника ({journalEntries.length})
            </h3>
            {journalEntries.map((entry) => (
              <motion.article
                key={entry.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-3xl bg-[#211814] border border-white/10 p-5 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#E7B6B3]/20 text-[11px] text-[#E7B6B3]">
                      {entry.mood}
                    </span>
                    <span className="text-xs text-[#DBC4BB]/60 tabular-nums">{entry.date}</span>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteJournalEntry(entry.id);
                      notify("Запись удалена.", "info");
                    }}
                    aria-label="Удалить запись"
                    className="p-1.5 text-[#DBC4BB]/60 hover:text-rose-300"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <h4 className="font-display text-lg text-[#FAF7F5]">{entry.title}</h4>
                <p className="text-sm text-[#DBC4BB]/90 leading-relaxed">{entry.content}</p>
                {entry.gratitude && (
                  <p className="text-xs text-[#9BD4D1] pt-1">Благодарность: {entry.gratitude}</p>
                )}
              </motion.article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
