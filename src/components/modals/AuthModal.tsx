"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, ArrowRight, Lock, Mail, User, Sparkles, Check } from "lucide-react";
import { loginUser, quickLoginDemo, registerUser } from "@/lib/db";
import type { ExperienceLevel } from "@/lib/db/types";
import { localizeUser, tLevel } from "@/lib/i18n/catalog";
import { useWelchi } from "@/components/providers/WelchiProvider";
import { WelchiMark, WelchiWordmark } from "@/components/brand/WelchiLogo";

const GOAL_OPTIONS = {
  ru: [
    "Гибкость, рельефный тонус и спокойная энергия",
    "Красивая осанка и снятие напряжения со спины",
    "Глубокий сон, дыхание и снижение стресса",
    "Осознанное питание и баланс микронутриентов",
  ],
  en: [
    "Flexibility, sculpted tone, and calm steady energy",
    "Healthy posture and back or neck tension relief",
    "Deep sleep, breathwork, and stress reduction",
    "Mindful nutrition and balanced daily macros",
  ],
};

function AuthModalContent({ initialMode }: { initialMode: "login" | "register" }) {
  const { lang, closeAuthModal, notify } = useWelchi();
  const isEn = lang === "en";
  const goals = GOAL_OPTIONS[lang];

  const [mode, setMode] = useState<"login" | "register">(initialMode);
  const [email, setEmail] = useState(initialMode === "login" ? "eva@welchi.app" : "");
  const [password, setPassword] = useState(initialMode === "login" ? "welchi123" : "");
  const [name, setName] = useState("");
  const [goal, setGoal] = useState(goals[0]);
  const [level, setLevel] = useState<ExperienceLevel>("Любой уровень");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      if (mode === "login") {
        const res = await loginUser(email, password, lang);
        if (!res.ok) {
          setError(res.error);
          return;
        }
        const u = localizeUser(res.user, lang);
        notify(
          isEn
            ? `Welcome back, ${u.firstName}. Local database synced.`
            : `С возвращением, ${u.firstName}. Локальная база синхронизирована.`
        );
        closeAuthModal();
      } else {
        const res = await registerUser({ name, email, password, goal, level, lang });
        if (!res.ok) {
          setError(res.error);
          return;
        }
        const u = localizeUser(res.user, lang);
        notify(
          isEn
            ? `Account created in your browser DB. Welcome, ${u.firstName}.`
            : `Аккаунт создан в браузерной БД. Добро пожаловать, ${u.firstName}.`
        );
        closeAuthModal();
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleQuickDemo(demoEmail: "eva@welchi.app" | "marcus@welchi.app") {
    setBusy(true);
    setError(null);
    try {
      const res = await quickLoginDemo(demoEmail);
      if (res.ok) {
        const u = localizeUser(res.user, lang);
        notify(
          isEn
            ? `Signed in as ${u.name} (IndexedDB session active).`
            : `Вы вошли как ${u.name} (сессия IndexedDB активна).`
        );
        closeAuthModal();
      } else {
        setError(res.error);
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 12, scale: 0.96 }}
      transition={{ type: "spring", stiffness: 320, damping: 28 }}
      onClick={(e) => e.stopPropagation()}
      className="relative w-full max-w-md max-h-[92vh] overflow-y-auto rounded-3xl bg-[#FAF7F5] text-[#2C1F1A] shadow-2xl border border-[#DBC4BB]/60 p-6 sm:p-7"
    >
      <button
        type="button"
        onClick={closeAuthModal}
        aria-label={isEn ? "Close sign in dialog" : "Закрыть окно входа"}
        className="absolute top-5 right-5 w-9 h-9 rounded-full bg-[#EFE7E1] hover:bg-[#E4D6CD] flex items-center justify-center text-[#4B362F] transition-colors"
      >
        <X className="w-4 h-4" />
      </button>

      <div className="flex items-center gap-3 mb-5">
        <WelchiMark variant="dark" size={44} />
        <div>
          <WelchiWordmark tone="dark" size="sm" />
          <p className="text-xs text-[#8D7366] mt-0.5">
            {isEn ? "Local browser IndexedDB storage" : "Локальная база данных браузера IndexedDB"}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 p-1 rounded-full bg-[#EDE4DD] mb-6">
        {(["login", "register"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => {
              setMode(tab);
              setError(null);
              if (tab === "register") {
                setEmail("");
                setPassword("");
              } else {
                setEmail("eva@welchi.app");
                setPassword("welchi123");
              }
            }}
            className={`relative py-2.5 text-sm font-medium rounded-full transition-colors ${
              mode === tab ? "text-[#FAF7F5]" : "text-[#4B362F] hover:text-[#2C1F1A]"
            }`}
          >
            {mode === tab && (
              <motion.span
                layoutId="auth-tab-pill"
                className="absolute inset-0 rounded-full bg-[#2C1F1A]"
                transition={{ type: "spring", stiffness: 380, damping: 30 }}
              />
            )}
            <span className="relative z-10">
              {tab === "login" ? (isEn ? "Sign In" : "Вход") : isEn ? "Register" : "Регистрация"}
            </span>
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {mode === "register" && (
          <div>
            <label
              htmlFor="auth-name"
              className="block text-xs font-semibold uppercase tracking-wider text-[#8D7366] mb-1.5"
            >
              {isEn ? "Your Name" : "Ваше имя"}
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-[#8D7366] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="auth-name"
                name="name"
                type="text"
                autoComplete="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={isEn ? "e.g. Alina Smirnova" : "Например, Алина Смирнова"}
                className="w-full pl-10 pr-4 py-3 rounded-2xl bg-white border border-[#DBC4BB] text-sm text-[#2C1F1A] placeholder:text-[#8D7366]/60 focus:outline-none focus:border-[#4B362F]"
              />
            </div>
          </div>
        )}

        <div>
          <label
            htmlFor="auth-email"
            className="block text-xs font-semibold uppercase tracking-wider text-[#8D7366] mb-1.5"
          >
            {isEn ? "Email Address" : "Электронная почта"}
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-[#8D7366] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="auth-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@welchi.app"
              className="w-full pl-10 pr-4 py-3 rounded-2xl bg-white border border-[#DBC4BB] text-sm text-[#2C1F1A] placeholder:text-[#8D7366]/60 focus:outline-none focus:border-[#4B362F]"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="auth-password"
            className="block text-xs font-semibold uppercase tracking-wider text-[#8D7366] mb-1.5"
          >
            {isEn ? "Password" : "Пароль"}
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-[#8D7366] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="auth-password"
              name="password"
              type="password"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={isEn ? "Minimum 6 characters" : "Минимум 6 символов"}
              className="w-full pl-10 pr-4 py-3 rounded-2xl bg-white border border-[#DBC4BB] text-sm text-[#2C1F1A] placeholder:text-[#8D7366]/60 focus:outline-none focus:border-[#4B362F]"
            />
          </div>
        </div>

        {mode === "register" && (
          <>
            <div>
              <label
                htmlFor="auth-goal"
                className="block text-xs font-semibold uppercase tracking-wider text-[#8D7366] mb-1.5"
              >
                {isEn ? "Primary Goal" : "Главная цель"}
              </label>
              <select
                id="auth-goal"
                name="goal"
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                className="w-full px-3.5 py-3 rounded-2xl bg-white border border-[#DBC4BB] text-sm text-[#2C1F1A] focus:outline-none focus:border-[#4B362F]"
              >
                {goals.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="block text-xs font-semibold uppercase tracking-wider text-[#8D7366] mb-1.5">
                {isEn ? "Experience Level" : "Уровень подготовки"}
              </span>
              <div className="grid grid-cols-3 gap-2">
                {(["Начинающий", "Средний", "Любой уровень"] as ExperienceLevel[]).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setLevel(lvl)}
                    className={`py-2 px-2 rounded-xl text-xs font-medium border transition-all ${
                      level === lvl
                        ? "bg-[#2C1F1A] text-[#FAF7F5] border-[#2C1F1A]"
                        : "bg-white text-[#4B362F] border-[#DBC4BB] hover:border-[#8D7366]"
                    }`}
                  >
                    {tLevel(lvl, lang)}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {error && (
          <div className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs text-rose-800">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={busy}
          className="w-full py-3.5 px-5 rounded-full bg-[#2C1F1A] hover:bg-[#4B362F] text-[#FAF7F5] font-medium text-sm flex items-center justify-center gap-2 transition-all disabled:opacity-60 shadow-lg shadow-[#2C1F1A]/15"
        >
          <span>
            {busy
              ? isEn
                ? "Signing in..."
                : "Входим..."
              : mode === "login"
                ? isEn
                  ? "Sign in to welchi"
                  : "Войти в welchi"
                : isEn
                  ? "Create Local Account"
                  : "Создать локальный аккаунт"}
          </span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>

      <div className="mt-6 pt-5 border-t border-[#E6D9D1]">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#8D7366] mb-3">
          <Sparkles className="w-3.5 h-3.5 text-[#8D7366]" />
          <span>
            {isEn ? "Ready demo profiles (password: welchi123)" : "Готовые демо-профили (пароль: welchi123)"}
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            disabled={busy}
            onClick={() => handleQuickDemo("eva@welchi.app")}
            className="flex items-center gap-2.5 p-2.5 rounded-2xl bg-white hover:bg-[#F2ECE8] border border-[#DBC4BB] text-left transition-colors"
          >
            <span className="w-9 h-9 rounded-full bg-[#2C1F1A] text-[#E7B6B3] flex items-center justify-center text-xs font-semibold shrink-0">
              {isEn ? "EL" : "ЕЛ"}
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#2C1F1A] truncate">
                {isEn ? "Eva Lindqvist" : "Ева Линдквист"}
              </p>
              <p className="text-[11px] text-[#8D7366] truncate">
                {isEn ? "Score 86 · Plus" : "Индекс 86 · Plus"}
              </p>
            </div>
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={() => handleQuickDemo("marcus@welchi.app")}
            className="flex items-center gap-2.5 p-2.5 rounded-2xl bg-white hover:bg-[#F2ECE8] border border-[#DBC4BB] text-left transition-colors"
          >
            <span className="w-9 h-9 rounded-full bg-[#4B362F] text-[#DBC4BB] flex items-center justify-center text-xs font-semibold shrink-0">
              {isEn ? "MV" : "МВ"}
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#2C1F1A] truncate">
                {isEn ? "Marcus Volkov" : "Марк Волков"}
              </p>
              <p className="text-[11px] text-[#8D7366] truncate">
                {isEn ? "Posture · Free" : "Осанка · Free"}
              </p>
            </div>
          </button>
        </div>
        <p className="mt-3 text-[11px] text-[#8D7366] flex items-center gap-1.5">
          <Check className="w-3.5 h-3.5 text-[#8D7366] shrink-0" />
          <span>
            {isEn
              ? "Passwords are SHA-256 hashed and stored locally in your browser."
              : "Пароли хэшируются через SHA-256 и хранятся в вашем браузере."}
          </span>
        </p>
      </div>
    </motion.div>
  );
}

export function AuthModal() {
  const { authModalOpen, authModalMode, closeAuthModal } = useWelchi();

  return (
    <AnimatePresence>
      {authModalOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-[#16100D]/75 backdrop-blur-md"
          onClick={closeAuthModal}
        >
          <AuthModalContent key={authModalMode} initialMode={authModalMode} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
