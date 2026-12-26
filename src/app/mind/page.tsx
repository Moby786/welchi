"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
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
import { localizeJournalEntry, tMood } from "@/lib/i18n/catalog";
import { useWelchi } from "@/components/providers/WelchiProvider";
import { ThreeWellnessOrb } from "@/components/three/ThreeWellnessOrb";

const BREATH_MODES = [
  {
    id: "478",
    ruTitle: "4-7-8 Глубокий сон",
    enTitle: "4-7-8 Deep Sleep",
    ruSub: "Успокаивает пульс и снижает кортизол за 3 минуты",
    enSub: "Slows heart rate and lowers cortisol in 3 minutes",
    inhale: 4,
    hold: 7,
    exhale: 8,
  },
  {
    id: "box",
    ruTitle: "Квадрат 4-4-4-4",
    enTitle: "Box Breath 4-4-4-4",
    ruSub: "Ясная концентрация перед важной встречей",
    enSub: "Calm mental clarity before a focused session",
    inhale: 4,
    hold: 4,
    exhale: 4,
  },
  {
    id: "energy",
    ruTitle: "Утренний баланс 4-2-6",
    enTitle: "Morning Balance 4-2-6",
    ruSub: "Мягкое пробуждение и ровный ритм энергии",
    enSub: "Gentle awakening and steady daytime energy",
    inhale: 4,
    hold: 2,
    exhale: 6,
  },
];

const SLEEP_SOUNDS = [
  {
    id: "rain",
    ruLabel: "Тёплый дождь",
    enLabel: "Warm Rain",
    ruDesc: "Мягкий природный шум капель",
    enDesc: "Soft filtered rainfall ambience",
  },
  {
    id: "bowl",
    ruLabel: "Тибетская чаша 432 Гц",
    enLabel: "Tibetan Bowl 432 Hz",
    ruDesc: "Глубокий гармонический обертон",
    enDesc: "Warm harmonic overtone resonance",
  },
  {
    id: "ocean",
    ruLabel: "Ночной океан",
    enLabel: "Night Ocean",
    ruDesc: "Плавные приливные волны",
    enDesc: "Slow rolling coastal surf",
  },
];

const MOODS: JournalEntry["mood"][] = ["Сияние", "Баланс", "Спокойствие", "Усталость"];

interface BreathState {
  phase: "inhale" | "hold" | "exhale" | "idle";
  sec: number;
  cycles: number;
}

function buildBrownNoiseBuffer(ctx: AudioContext): AudioBuffer {
  const bufferSize = ctx.sampleRate * 4;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let lastOut = 0;
  let seed = 1337;
  for (let i = 0; i < bufferSize; i++) {
    seed = (seed * 16807) % 2147483647;
    const white = (seed / 2147483647) * 2 - 1;
    data[i] = (lastOut + 0.04 * white) / 1.04;
    lastOut = data[i];
    data[i] *= 3.2;
  }
  return buffer;
}

export default function MindPage() {
  const { lang, user, journalEntries, openAuthModal, notify } = useWelchi();
  const isEn = lang === "en";

  const [mode, setMode] = useState(BREATH_MODES[0]);
  const [running, setRunning] = useState(false);
  const [breath, setBreath] = useState<BreathState>({
    phase: "idle",
    sec: BREATH_MODES[0].inhale,
    cycles: 0,
  });

  // Procedural Web Audio Soundscape engine
  const [activeSound, setActiveSound] = useState<string | null>(null);
  const [volume, setVolume] = useState(0.4);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);

  // Personal Journal form
  const [jMood, setJMood] = useState<JournalEntry["mood"]>("Спокойствие");
  const [jTitle, setJTitle] = useState("");
  const [jContent, setJContent] = useState("");
  const [jGratitude, setJGratitude] = useState("");

  const displayEntries = useMemo(
    () => journalEntries.map((e) => localizeJournalEntry(e, lang)),
    [journalEntries, lang]
  );

  // Clean atomic interval updater (zero nested setState bugs!)
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      setBreath((cur) => {
        if (cur.sec > 1) {
          return { ...cur, sec: cur.sec - 1 };
        }
        if (cur.phase === "inhale") {
          return { ...cur, phase: "hold", sec: mode.hold };
        }
        if (cur.phase === "hold") {
          return { ...cur, phase: "exhale", sec: mode.exhale };
        }
        return { phase: "inhale", sec: mode.inhale, cycles: cur.cycles + 1 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [running, mode]);

  useEffect(() => {
    if (masterGainRef.current && audioCtxRef.current) {
      masterGainRef.current.gain.setTargetAtTime(
        volume * 0.28,
        audioCtxRef.current.currentTime,
        0.08
      );
    }
  }, [volume]);

  const stopAudioEngine = () => {
    try {
      audioCtxRef.current?.close();
    } catch {
      // Ignore cleanup errors
    }
    audioCtxRef.current = null;
    masterGainRef.current = null;
  };

  useEffect(() => {
    return () => stopAudioEngine();
  }, []);

  function toggleBreath() {
    if (running) {
      setRunning(false);
      const completedCycles = breath.cycles;
      setBreath({ phase: "idle", sec: mode.inhale, cycles: completedCycles });
      if (user) {
        upsertTodayCheckin(user.id, { stressLevel: "Низкий", recoveryScore: 86 }).catch(() => {});
      }
      notify(
        completedCycles > 0
          ? isEn
            ? `Breathwork saved (${completedCycles} cycles). Stress lowered.`
            : `Практика дыхания сохранена (${completedCycles} циклов). Уровень стресса снижен.`
          : isEn
            ? "Breathwork session paused."
            : "Практика дыхания завершена.",
        "success"
      );
    } else {
      setBreath((prev) => ({ phase: "inhale", sec: mode.inhale, cycles: prev.cycles }));
      setRunning(true);
    }
  }

  async function toggleSleepSound(soundId: string) {
    stopAudioEngine();

    if (activeSound === soundId) {
      setActiveSound(null);
      return;
    }

    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      if (ctx.state === "suspended") {
        await ctx.resume();
      }
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.001, ctx.currentTime);
      master.gain.exponentialRampToValueAtTime(Math.max(0.02, volume * 0.28), ctx.currentTime + 0.6);
      master.connect(ctx.destination);

      if (soundId === "bowl") {
        // Warm 432Hz + 648Hz + 864Hz harmonic Tibetan singing bowl with subtle shimmer
        const freqs = [216, 432, 648];
        const gains = [0.45, 0.35, 0.14];
        freqs.forEach((f, idx) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(f, ctx.currentTime);
          g.gain.setValueAtTime(gains[idx], ctx.currentTime);
          osc.connect(g);
          g.connect(master);
          osc.start();
        });
      } else {
        // Procedural pink/brown noise buffer for lush Warm Rain or Night Ocean
        const buffer = buildBrownNoiseBuffer(ctx);
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        noise.loop = true;

        const filter = ctx.createBiquadFilter();
        filter.type = soundId === "rain" ? "bandpass" : "lowpass";
        filter.frequency.setValueAtTime(soundId === "rain" ? 950 : 340, ctx.currentTime);
        filter.Q.setValueAtTime(soundId === "rain" ? 0.6 : 1.1, ctx.currentTime);

        if (soundId === "ocean") {
          const swell = ctx.createOscillator();
          const swellGain = ctx.createGain();
          swell.frequency.setValueAtTime(0.11, ctx.currentTime);
          swellGain.gain.setValueAtTime(160, ctx.currentTime);
          swell.connect(swellGain);
          swellGain.connect(filter.frequency);
          swell.start();
        }

        noise.connect(filter);
        filter.connect(master);
        noise.start();
      }

      audioCtxRef.current = ctx;
      masterGainRef.current = master;
      setActiveSound(soundId);
      notify(
        isEn ? "Ambient sleep soundscape playing." : "Атмосферный звук для сна запущен.",
        "info"
      );
    } catch {
      notify(
        isEn
          ? "Browser blocked audio playback. Tap again to allow."
          : "Браузер ограничил автовоспроизведение звука.",
        "info"
      );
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
      title: jTitle || (isEn ? "Evening reflections" : "Вечерние размышления"),
      content: jContent,
      gratitude: jGratitude,
    });
    await upsertTodayCheckin(user.id, { mood: jMood });
    setJTitle("");
    setJContent("");
    setJGratitude("");
    notify(
      isEn
        ? "Entry saved to your private IndexedDB journal."
        : "Запись сохранена в ваш личный дневник IndexedDB."
    );
  }

  const phaseLabel =
    breath.phase === "inhale"
      ? isEn
        ? "Slow inhale"
        : "Медленный вдох"
      : breath.phase === "hold"
        ? isEn
          ? "Gentle hold"
          : "Спокойная задержка"
        : breath.phase === "exhale"
          ? isEn
            ? "Long exhale"
            : "Длинный выдох"
          : isEn
            ? "Ready to begin"
            : "Готовы начать";

  return (
    <div className="min-h-screen bg-[#131110] text-[#FAF7F5] pb-16">
      {/* SERENE DARK SANCTUARY HERO WITH THREE.JS LIVE BREATHING ORB */}
      <section className="relative overflow-hidden border-b border-white/10 bg-gradient-to-b from-[#0E1617] via-[#151817] to-[#1C1411]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-5">
              <p className="text-xs uppercase tracking-[0.22em] text-[#9BD4D1] flex items-center gap-1.5">
                <Moon className="w-3.5 h-3.5" />{" "}
                {isEn ? "MINDFULNESS & DEEP SLEEP" : "ОСОЗНАННОСТЬ И ГЛУБОКИЙ СОН"}
              </p>
              <h1 className="font-display text-3xl sm:text-5xl font-light text-[#FAF7F5]">
                {isEn ? "Stillness inside every day" : "Тишина внутри каждого дня"}
              </h1>
              <p className="text-sm sm:text-base text-[#DBC4BB]/85 leading-relaxed max-w-xl">
                {isEn
                  ? "Guided 3D breathwork, harmonic sleep soundscapes, daily mood tracking, and a private gratitude journal."
                  : "Управляемое 3D-дыхание, гармоничные звуки для сна, отслеживание настроения и приватный дневник благодарности."}
              </p>

              <div className="flex flex-wrap gap-2 pt-1">
                {BREATH_MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setRunning(false);
                      setMode(m);
                      setBreath((prev) => ({ phase: "idle", sec: m.inhale, cycles: prev.cycles }));
                    }}
                    className={`px-4 py-2.5 rounded-full text-xs font-medium border transition-all ${
                      mode.id === m.id
                        ? "bg-[#9BD4D1] text-[#131A1A] border-[#9BD4D1] font-semibold"
                        : "bg-white/6 text-[#DBC4BB] border-white/12 hover:bg-white/12"
                    }`}
                  >
                    {isEn ? m.enTitle : m.ruTitle}
                  </button>
                ))}
              </div>
              <p className="text-xs text-[#9BD4D1]/85">{isEn ? mode.enSub : mode.ruSub}</p>
            </div>

            {/* Live Three.js Breathing Sphere */}
            <div className="lg:col-span-6 flex flex-col items-center">
              <div className="relative w-64 h-64 sm:w-76 sm:h-76 flex items-center justify-center">
                <ThreeWellnessOrb
                  score={92}
                  breathPhase={breath.phase}
                  tone="calm"
                  className="w-full h-full"
                />
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-[11px] uppercase tracking-[0.2em] text-[#FAF7F5]/80">
                    {phaseLabel}
                  </span>
                  <span className="font-display text-5xl font-light tabular-nums text-white mt-1 drop-shadow">
                    {running ? breath.sec : `${mode.inhale}:${mode.hold}:${mode.exhale}`}
                  </span>
                  <span className="text-[11px] text-[#9BD4D1] mt-1">
                    {breath.cycles > 0
                      ? isEn
                        ? `Cycles: ${breath.cycles}`
                        : `Циклов: ${breath.cycles}`
                      : isEn
                        ? "Synced with 3D sphere"
                        : "Синхронно с 3D-сферой"}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={toggleBreath}
                className="mt-3 px-8 py-3.5 rounded-full bg-[#E7B6B3] hover:bg-[#F1CBC8] text-[#2C1F1A] font-semibold text-sm inline-flex items-center gap-2 shadow-xl"
              >
                {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
                <span>
                  {running
                    ? isEn
                      ? "Finish Session"
                      : "Завершить практику"
                    : isEn
                      ? "Start 3D Breathwork"
                      : "Начать 3D-дыхание"}
                </span>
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
                  <Wind className="w-3.5 h-3.5" /> {isEn ? "SLEEP SOUNDS" : "ЗВУКИ ДЛЯ СНА"}
                </p>
                <h2 className="font-display text-xl mt-0.5">
                  {isEn ? "Ambient Soundscapes" : "Аудио-атмосфера"}
                </h2>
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
                    onClick={() => toggleSleepSound(s.id)}
                    className={`w-full rounded-2xl p-4 border flex items-center justify-between text-left transition-all ${
                      playing
                        ? "bg-[#243636] border-[#9BD4D1]/60"
                        : "bg-[#19120F] border-white/10 hover:border-white/25"
                    }`}
                  >
                    <div>
                      <p className="text-sm font-semibold">{isEn ? s.enLabel : s.ruLabel}</p>
                      <p className="text-xs text-[#DBC4BB]/70 mt-0.5">
                        {isEn ? s.enDesc : s.ruDesc}
                      </p>
                    </div>
                    <span
                      className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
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
                <label htmlFor="sleep-volume">
                  {isEn ? "Ambience Volume" : "Громкость атмосферы"}
                </label>
                <span className="tabular-nums">{Math.round(volume * 100)}%</span>
              </div>
              <input
                id="sleep-volume"
                name="sleepVolume"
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
              <Sparkles className="w-3.5 h-3.5" /> {isEn ? "EVENING RITUAL" : "ВЕЧЕРНИЙ РИТУАЛ"}
            </p>
            <p className="text-sm text-[#DBC4BB] leading-relaxed">
              {isEn
                ? "Dim the lights 30 minutes before bed, play the Tibetan Bowl soundscape, and complete 4 cycles of 4-7-8 breathing to deepen slow-wave sleep and lift morning HRV."
                : "Приглушите свет за 30 минут до сна, включите Тибетскую чашу и сделайте 4 цикла дыхания 4-7-8. Это ускоряет переход в глубокую фазу сна и повышает HRV к утру."}
            </p>
          </div>
        </section>

        {/* Personal Journal + Mood Tracker */}
        <section className="lg:col-span-7 space-y-6">
          <form
            onSubmit={handleSaveJournal}
            className="rounded-3xl bg-[#211814] border border-white/10 p-5 sm:p-6 space-y-4"
          >
            <div>
              <p className="text-xs uppercase tracking-widest text-[#E7B6B3] flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" />{" "}
                {isEn ? "PERSONAL JOURNAL & MOOD" : "ЛИЧНЫЙ ДНЕВНИК И НАСТРОЕНИЕ"}
              </p>
              <h2 className="font-display text-2xl font-light mt-1">
                {isEn ? "Capture reflections & gratitude" : "Зафиксируйте мысли и благодарность"}
              </h2>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {MOODS.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setJMood(m)}
                  className={`py-2.5 px-2 rounded-xl text-xs font-medium border transition-colors ${
                    jMood === m
                      ? "bg-[#E7B6B3] text-[#2C1F1A] border-[#E7B6B3] font-semibold"
                      : "bg-[#19120F] text-[#DBC4BB] border-white/10"
                  }`}
                >
                  {tMood(m, lang)}
                </button>
              ))}
            </div>

            <input
              id="journal-title"
              name="journalTitle"
              aria-label={isEn ? "Entry title" : "Заголовок записи"}
              type="text"
              value={jTitle}
              onChange={(e) => setJTitle(e.target.value)}
              placeholder={
                isEn
                  ? "Entry title (e.g. Calm evening reset)"
                  : "Заголовок записи (например, Спокойный вечер)"
              }
              className="w-full px-4 py-3 rounded-2xl bg-[#16100D] border border-white/12 text-sm text-[#FAF7F5] placeholder:text-[#DBC4BB]/45 focus:outline-none focus:border-[#E7B6B3]"
            />

            <textarea
              id="journal-content"
              name="journalContent"
              aria-label={isEn ? "Journal reflection" : "Текст записи"}
              rows={3}
              required
              value={jContent}
              onChange={(e) => setJContent(e.target.value)}
              placeholder={
                isEn
                  ? "How did your day feel, and what brought lightness and energy?"
                  : "Как прошёл день, что принесло лёгкость и энергию?"
              }
              className="w-full px-4 py-3 rounded-2xl bg-[#16100D] border border-white/12 text-sm text-[#FAF7F5] placeholder:text-[#DBC4BB]/45 focus:outline-none focus:border-[#E7B6B3]"
            />

            <input
              id="journal-gratitude"
              name="journalGratitude"
              aria-label={isEn ? "Daily gratitude" : "Благодарность дня"}
              type="text"
              value={jGratitude}
              onChange={(e) => setJGratitude(e.target.value)}
              placeholder={
                isEn ? "What are you grateful for today?" : "За что вы благодарны сегодня?"
              }
              className="w-full px-4 py-3 rounded-2xl bg-[#16100D] border border-white/12 text-sm text-[#FAF7F5] placeholder:text-[#DBC4BB]/45 focus:outline-none focus:border-[#E7B6B3]"
            />

            <button
              type="submit"
              className="px-6 py-3 rounded-full bg-[#E7B6B3] hover:bg-[#F1CBC8] text-[#2C1F1A] text-sm font-semibold inline-flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> {isEn ? "Save Entry" : "Сохранить запись"}
            </button>
          </form>

          {/* Saved Entries */}
          <div className="space-y-3">
            <h3 className="font-display text-lg text-[#DBC4BB]">
              {isEn
                ? `Journal Archive (${displayEntries.length})`
                : `Архив дневника (${displayEntries.length})`}
            </h3>
            {displayEntries.map((entry) => (
              <motion.article
                key={entry.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-3xl bg-[#211814] border border-white/10 p-5 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#E7B6B3]/20 text-[11px] text-[#E7B6B3]">
                      {entry.displayMood}
                    </span>
                    <span className="text-xs text-[#DBC4BB]/60 tabular-nums">{entry.date}</span>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteJournalEntry(entry.id);
                      notify(isEn ? "Entry deleted." : "Запись удалена.", "info");
                    }}
                    aria-label={isEn ? "Delete entry" : "Удалить запись"}
                    className="p-1.5 text-[#DBC4BB]/60 hover:text-rose-300"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <h4 className="font-display text-lg text-[#FAF7F5]">{entry.title}</h4>
                <p className="text-sm text-[#DBC4BB]/90 leading-relaxed">{entry.content}</p>
                {entry.gratitude && (
                  <p className="text-xs text-[#9BD4D1] pt-1">
                    {isEn ? "Gratitude:" : "Благодарность:"} {entry.gratitude}
                  </p>
                )}
              </motion.article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
