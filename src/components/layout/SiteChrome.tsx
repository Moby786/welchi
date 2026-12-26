"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  LayoutDashboard,
  Dumbbell,
  Salad,
  Sparkles,
  Moon,
  ShoppingBag,
  LogOut,
  LogIn,
  Menu,
  X,
  UserCircle2,
  ArrowRight,
  Users,
  Compass,
  ScanLine,
  Home,
} from "lucide-react";
import { db, logoutUser } from "@/lib/db";
import { UI_COPY } from "@/lib/i18n";
import { localizeUser } from "@/lib/i18n/catalog";
import { useWelchi } from "@/components/providers/WelchiProvider";
import { WelchiMark, WelchiWordmark } from "@/components/brand/WelchiLogo";
import { AuthModal } from "@/components/modals/AuthModal";
import { WorkoutPlayerModal } from "@/components/modals/WorkoutPlayerModal";
import { PostureAnalysisModal } from "@/components/modals/PostureAnalysisModal";
import { DownloadAppModal } from "@/components/modals/DownloadAppModal";
import { CartDrawer } from "@/components/modals/CartDrawer";

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    lang,
    setLang,
    user,
    cartCount,
    openAuthModal,
    openPostureModal,
    openDownloadModal,
    openCartDrawer,
    notify,
  } = useWelchi();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState("");

  const isEn = lang === "en";
  const copy = UI_COPY[lang];
  const displayUser = user ? localizeUser(user, lang) : null;

  const desktopLinks = [
    { href: "/studio", label: copy.nav.studio },
    { href: "/programs", label: copy.nav.programs },
    { href: "/nutrition", label: copy.nav.nutrition },
    { href: "/mind", label: copy.nav.mind },
    { href: "/coach", label: copy.nav.coach },
    { href: "/community", label: copy.nav.community },
    { href: "/about", label: copy.nav.ecosystem },
  ];

  const mobileDock = [
    { href: "/studio", label: isEn ? "Today" : "Сегодня", icon: LayoutDashboard },
    { href: "/programs", label: isEn ? "Train" : "Спорт", icon: Dumbbell },
    { href: "/coach", label: isEn ? "Coach" : "Коуч", icon: Sparkles },
    { href: "/nutrition", label: isEn ? "Food" : "Питание", icon: Salad },
    { href: "/mind", label: isEn ? "Mind" : "Сон", icon: Moon },
  ];

  function handleSelectLang(next: "ru" | "en") {
    if (next === lang) return;
    setLang(next);
    notify(
      next === "en"
        ? "Language switched to English."
        : "Язык интерфейса переключён на русский.",
      "info"
    );
  }

  async function handleLogout() {
    await logoutUser();
    setMobileMenuOpen(false);
    notify(
      isEn
        ? "Signed out. Your local data remains saved in this browser."
        : "Вы вышли из аккаунта. Локальные данные сохранены в браузере.",
      "info"
    );
    if (pathname === "/studio" || pathname === "/profile") {
      router.push("/");
    }
  }

  async function handleNewsletter(e: React.FormEvent) {
    e.preventDefault();
    const clean = newsletterEmail.trim();
    if (!clean.includes("@")) return;
    await db.meta.put({ key: `newsletter:${clean.toLowerCase()}`, value: new Date().toISOString() });
    setNewsletterEmail("");
    notify(
      isEn
        ? "Subscribed to weekly welchi rituals and seasonal recipes."
        : "Вы подписаны на еженедельные ритуалы и рецепты welchi."
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F2ECE8] text-[#2C1F1A]">
      {/* Top Sticky Glass Header */}
      <header className="sticky top-0 z-50 bg-[#17100D]/92 backdrop-blur-md border-b border-[#DBC4BB]/12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-18 flex items-center justify-between gap-3">
          <Link
            href="/"
            className="flex items-center gap-2 group focus:outline-none shrink-0"
            aria-label={isEn ? "welchi home" : "welchi главная"}
          >
            <WelchiWordmark tone="blush" size="md" className="group-hover:opacity-90 transition-opacity" />
          </Link>

          {/* Desktop Navigation */}
          <nav
            className="hidden lg:flex items-center gap-4 xl:gap-5"
            aria-label={isEn ? "Main navigation" : "Основная навигация"}
          >
            {desktopLinks.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative py-1 text-[13px] transition-colors whitespace-nowrap ${
                    active ? "text-[#E7B6B3] font-semibold" : "text-[#FAF7F5]/80 hover:text-[#FAF7F5]"
                  }`}
                >
                  {item.label}
                  {active && (
                    <motion.span
                      layoutId="nav-active-underline"
                      className="absolute left-0 right-0 -bottom-1 h-0.5 rounded-full bg-[#E7B6B3]"
                      transition={{ type: "spring", stiffness: 360, damping: 30 }}
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Desktop Controls */}
          <div className="hidden lg:flex items-center gap-2 shrink-0">
            <div
              role="group"
              aria-label={isEn ? "Language switcher" : "Выбор языка"}
              className="inline-flex items-center p-0.5 rounded-full bg-white/8 border border-white/12"
            >
              {(["ru", "en"] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => handleSelectLang(code)}
                  aria-pressed={lang === code}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold uppercase transition-colors ${
                    lang === code
                      ? "bg-[#E7B6B3] text-[#2C1F1A]"
                      : "text-[#DBC4BB]/75 hover:text-[#FAF7F5]"
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={openPostureModal}
              title={isEn ? "3D AI Posture Analysis" : "ИИ-анализ осанки (3D)"}
              aria-label={isEn ? "Open 3D AI Posture Analysis" : "Запустить ИИ-анализ осанки"}
              className="w-9 h-9 rounded-full bg-white/8 hover:bg-white/15 border border-white/10 flex items-center justify-center text-[#E7B6B3] transition-colors"
            >
              <ScanLine className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={openCartDrawer}
              aria-label={isEn ? "Open shopping bag" : "Открыть корзину"}
              className="relative w-9 h-9 rounded-full bg-white/8 hover:bg-white/15 border border-white/10 flex items-center justify-center text-[#FAF7F5] transition-colors"
            >
              <ShoppingBag className="w-4 h-4" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-4.5 h-4.5 px-1 rounded-full bg-[#E7B6B3] text-[#2C1F1A] text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {cartCount}
                </span>
              )}
            </button>

            {displayUser ? (
              <div className="flex items-center gap-1.5 pl-1 pr-2 py-1 rounded-full bg-white/8 border border-white/12">
                <Link
                  href="/profile"
                  className="flex items-center gap-2 hover:opacity-90 transition-opacity"
                >
                  <span className="w-7 h-7 rounded-full bg-[#E7B6B3] text-[#2C1F1A] text-[11px] font-bold flex items-center justify-center">
                    {displayUser.initials}
                  </span>
                  <span className="text-xs font-medium text-[#FAF7F5] pr-0.5 max-w-[90px] truncate">
                    {displayUser.firstName}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  title={isEn ? "Sign out" : "Выйти"}
                  aria-label={isEn ? "Sign out of account" : "Выйти из аккаунта"}
                  className="w-6 h-6 rounded-full hover:bg-white/15 flex items-center justify-center text-[#DBC4BB] hover:text-white"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => openAuthModal("login")}
                className="px-4 py-2 rounded-full border border-[#DBC4BB]/35 text-xs font-medium text-[#FAF7F5] hover:bg-white/10 flex items-center gap-1.5"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>{copy.nav.signIn}</span>
              </button>
            )}

            <button
              type="button"
              onClick={openDownloadModal}
              className="px-4 py-2 rounded-full bg-[#E7B6B3] hover:bg-[#F1CBC8] text-[#2C1F1A] text-xs font-semibold transition-all shadow-lg shadow-black/20 active:scale-[0.98]"
            >
              {copy.nav.download}
            </button>
          </div>

          {/* Mobile & Tablet Compact Header Controls */}
          <div className="flex lg:hidden items-center gap-1.5">
            <div
              role="group"
              aria-label={isEn ? "Language switcher" : "Выбор языка"}
              className="inline-flex items-center p-0.5 rounded-full bg-white/10 border border-white/12"
            >
              {(["ru", "en"] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => handleSelectLang(code)}
                  aria-pressed={lang === code}
                  className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase transition-colors ${
                    lang === code
                      ? "bg-[#E7B6B3] text-[#2C1F1A]"
                      : "text-[#DBC4BB]/75 hover:text-[#FAF7F5]"
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={openCartDrawer}
              aria-label={isEn ? "Open shopping bag" : "Открыть корзину"}
              className="relative w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-[#FAF7F5]"
            >
              <ShoppingBag className="w-4 h-4" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 rounded-full bg-[#E7B6B3] text-[#2C1F1A] text-[10px] font-bold flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>

            {displayUser ? (
              <Link
                href="/profile"
                aria-label={isEn ? "My Profile" : "Мой профиль"}
                className="w-9 h-9 rounded-full bg-[#E7B6B3] text-[#2C1F1A] text-xs font-bold flex items-center justify-center"
              >
                {displayUser.initials}
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => openAuthModal("login")}
                className="px-3.5 py-2 rounded-full bg-[#E7B6B3] text-[#2C1F1A] text-xs font-semibold"
              >
                {copy.nav.signIn}
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((o) => !o)}
              aria-label={isEn ? "Menu" : "Меню"}
              className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-[#FAF7F5]"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Expandable Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="lg:hidden overflow-hidden bg-[#1D1512] border-t border-white/10"
            >
              <div className="px-4 py-4 space-y-2 max-w-2xl mx-auto">
                {[
                  { href: "/", label: isEn ? "Home" : "Главная страница", icon: Home },
                  {
                    href: "/community",
                    label: isEn ? "Community, Challenges & Live Classes" : "Клуб, челленджи и Live-классы",
                    icon: Users,
                  },
                  {
                    href: "/about",
                    label: isEn ? "Ecosystem: Shop, Retreats, Experts" : "Экосистема: Магазин, Ретриты, Эксперты",
                    icon: Compass,
                  },
                  {
                    href: "/profile",
                    label: isEn ? "Profile, Plans & Health Passport" : "Профиль, тарифы и Паспорт здоровья",
                    icon: UserCircle2,
                  },
                ].map((link) => {
                  const Icon = link.icon;
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center justify-between px-4 py-3 rounded-2xl bg-white/5 text-[#FAF7F5] text-sm"
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="w-4 h-4 text-[#E7B6B3]" />
                        {link.label}
                      </span>
                      <ArrowRight className="w-4 h-4 text-[#DBC4BB]/60" />
                    </Link>
                  );
                })}
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openPostureModal();
                  }}
                  className="w-full flex items-center justify-between px-4 py-3 rounded-2xl bg-[#2C1F1A] border border-[#E7B6B3]/30 text-[#FAF7F5] text-sm"
                >
                  <span className="flex items-center gap-2.5">
                    <ScanLine className="w-4 h-4 text-[#E7B6B3]" />
                    {isEn ? "3D AI Posture & Movement Analysis" : "ИИ-анализ осанки и движения (3D)"}
                  </span>
                  <ArrowRight className="w-4 h-4 text-[#E7B6B3]" />
                </button>
                <div className="grid grid-cols-2 gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      openDownloadModal();
                    }}
                    className="py-3 rounded-full bg-[#E7B6B3] text-[#2C1F1A] text-xs font-semibold"
                  >
                    {isEn ? "Install App" : "Скачать приложение"}
                  </button>
                  {user ? (
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="py-3 rounded-full bg-white/10 text-[#FAF7F5] text-xs font-medium flex items-center justify-center gap-1.5"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      {isEn ? "Sign Out" : "Выйти"}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        openAuthModal("register");
                      }}
                      className="py-3 rounded-full bg-white/10 text-[#FAF7F5] text-xs font-medium"
                    >
                      {isEn ? "Create Account" : "Регистрация"}
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Main Content with smooth page fade/slide */}
      <main className="flex-1 pb-24 lg:pb-0">
        <motion.div
          key={`${pathname}-${lang}`}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, ease: "easeOut" }}
        >
          {children}
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="bg-[#1B1310] text-[#DBC4BB] border-t border-white/10 pb-24 lg:pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/10">
            <div className="md:col-span-5 space-y-4">
              <div className="flex items-center gap-3">
                <WelchiMark variant="dark" size={44} />
                <WelchiWordmark tone="blush" size="md" />
              </div>
              <p className="text-sm text-[#DBC4BB]/80 leading-relaxed max-w-sm">
                {isEn
                  ? "Your personal wellness OS: a fusion of wellbeing and energy in motion. Pilates, stretching, AI nutrition scanning, breathwork, and curated self-care."
                  : "Персональная велнес-система: синтез благополучия и энергии в движении. Пилатес, растяжка, ИИ-сканер питания, дыхание и экосистема заботы о себе."}
              </p>
              <form onSubmit={handleNewsletter} className="flex gap-2 max-w-sm pt-1">
                <label htmlFor="footer-newsletter" className="sr-only">
                  {isEn ? "Email for weekly rituals" : "Электронная почта для рассылки"}
                </label>
                <input
                  id="footer-newsletter"
                  name="newsletterEmail"
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder={isEn ? "Email for weekly rituals" : "Почта для еженедельных ритуалов"}
                  className="flex-1 px-4 py-2.5 rounded-full bg-[#2C1F1A] border border-white/15 text-xs text-[#FAF7F5] placeholder:text-[#DBC4BB]/50 focus:outline-none focus:border-[#E7B6B3]"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-full bg-[#E7B6B3] hover:bg-[#F1CBC8] text-[#2C1F1A] text-xs font-semibold shrink-0"
                >
                  {isEn ? "Subscribe" : "Подписаться"}
                </button>
              </form>
            </div>

            <div className="md:col-span-2 space-y-3">
              <p className="text-xs uppercase tracking-widest text-[#E7B6B3]">
                {isEn ? "Platform" : "Платформа"}
              </p>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link href="/studio" className="hover:text-[#FAF7F5]">
                    {isEn ? "Today (Dashboard)" : "Мой день (Дашборд)"}
                  </Link>
                </li>
                <li>
                  <Link href="/programs" className="hover:text-[#FAF7F5]">
                    {isEn ? "All Programs" : "Все программы"}
                  </Link>
                </li>
                <li>
                  <Link href="/nutrition" className="hover:text-[#FAF7F5]">
                    {isEn ? "AI Nutrition & Scanner" : "ИИ-питание и сканер"}
                  </Link>
                </li>
                <li>
                  <Link href="/mind" className="hover:text-[#FAF7F5]">
                    {isEn ? "Mindfulness & Sleep" : "Осознанность и сон"}
                  </Link>
                </li>
                <li>
                  <Link href="/coach" className="hover:text-[#FAF7F5]">
                    {isEn ? "AI Coach (Voice & Chat)" : "ИИ-Коуч (голос и чат)"}
                  </Link>
                </li>
              </ul>
            </div>

            <div className="md:col-span-2 space-y-3">
              <p className="text-xs uppercase tracking-widest text-[#E7B6B3]">
                {isEn ? "Ecosystem" : "Экосистема"}
              </p>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link href="/community" className="hover:text-[#FAF7F5]">
                    {isEn ? "Community & Live" : "Сообщество и Live"}
                  </Link>
                </li>
                <li>
                  <Link href="/about#shop" className="hover:text-[#FAF7F5]">
                    Welchi Shop
                  </Link>
                </li>
                <li>
                  <Link href="/about#retreats" className="hover:text-[#FAF7F5]">
                    {isEn ? "Retreats (Bali, Dubai)" : "Ретриты (Бали, Дубай)"}
                  </Link>
                </li>
                <li>
                  <Link href="/about#experts" className="hover:text-[#FAF7F5]">
                    {isEn ? "Experts & Concierge" : "Эксперты и консьерж"}
                  </Link>
                </li>
                <li>
                  <Link href="/profile" className="hover:text-[#FAF7F5]">
                    {isEn ? "Passport & Local DB" : "Паспорт и локальная БД"}
                  </Link>
                </li>
              </ul>
            </div>

            <div className="md:col-span-3 space-y-3">
              <p className="text-xs uppercase tracking-widest text-[#E7B6B3]">
                {isEn ? "Local Storage" : "Локальные данные"}
              </p>
              <p className="text-xs text-[#DBC4BB]/75 leading-relaxed">
                {isEn
                  ? "All accounts, sessions, workouts, meal logs, grocery lists, posture scans, and bookings persist locally in your browser IndexedDB."
                  : "Все аккаунты, сессии, тренировки, дневник питания, список покупок, сканы осанки и бронирования сохраняются прямо в IndexedDB вашего браузера."}
              </p>
              <button
                type="button"
                onClick={() => openAuthModal(user ? "register" : "login")}
                className="inline-flex items-center gap-2 text-xs font-medium text-[#E7B6B3] hover:text-[#F1CBC8]"
              >
                <span>
                  {user
                    ? isEn
                      ? "Switch or create profile"
                      : "Сменить или создать профиль"
                    : isEn
                      ? "Sign in or register"
                      : "Войти или зарегистрироваться"}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#DBC4BB]/60">
            <p>
              {isEn
                ? "© 2026 welchi Wellness Platform. All rights reserved."
                : "© 2026 welchi Wellness Platform. Все права защищены."}
            </p>
            <p>
              {isEn
                ? "wel (wellbeing) + chi (energy in motion)"
                : "wel (благополучие) + chi (энергия в движении)"}
            </p>
          </div>
        </div>
      </footer>

      {/* Mobile Native-Style Bottom Dock */}
      <nav
        aria-label={isEn ? "Mobile navigation" : "Мобильная навигация"}
        className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#1B1310]/96 backdrop-blur-lg border-t border-[#DBC4BB]/15 px-1.5 pt-2 pb-safe"
      >
        <div className="grid grid-cols-5 gap-1 max-w-md mx-auto">
          {mobileDock.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative flex flex-col items-center justify-center py-1.5 rounded-2xl transition-colors ${
                  active ? "text-[#2C1F1A]" : "text-[#DBC4BB]/75"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="mobile-dock-pill"
                    className="absolute inset-0 rounded-2xl bg-[#E7B6B3]"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
                <Icon className="relative z-10 w-4 h-4 mb-0.5" />
                <span className="relative z-10 text-[10px] font-medium truncate max-w-full px-0.5">
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Global Interactive Overlays */}
      <AuthModal />
      <WorkoutPlayerModal />
      <PostureAnalysisModal />
      <DownloadAppModal />
      <CartDrawer />
    </div>
  );
}
