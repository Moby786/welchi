"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, Smartphone, Check, Copy, ArrowRight, Download, Star } from "lucide-react";
import { useRouter } from "next/navigation";
import { useWelchi } from "@/components/providers/WelchiProvider";
import { WelchiMark, WelchiWordmark } from "@/components/brand/WelchiLogo";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function DownloadAppModal() {
  const { lang, downloadModalOpen, closeDownloadModal, notify } = useWelchi();
  const isEn = lang === "en";
  const router = useRouter();
  const [platform, setPlatform] = useState<"ios" | "android" | "web">("ios");
  const [copied, setCopied] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  async function handleCopyLink() {
    const url = typeof window !== "undefined" ? window.location.origin : "https://welchi.vercel.app";
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      notify(
        isEn
          ? "welchi link copied. Open it on your phone to install."
          : "Ссылка на welchi скопирована. Откройте её на смартфоне для установки."
      );
      setTimeout(() => setCopied(false), 2400);
    } catch {
      notify(
        isEn
          ? "Copy the link directly from your browser address bar."
          : "Скопируйте адрес из строки браузера.",
        "info"
      );
    }
  }

  async function handleInstallPwa() {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const res = await deferredPrompt.userChoice;
      if (res.outcome === "accepted") {
        notify(
          isEn
            ? "welchi has been added to your home screen."
            : "welchi добавлено на главный экран вашего устройства."
        );
        closeDownloadModal();
      }
      setDeferredPrompt(null);
      return;
    }
    notify(
      isEn
        ? "Follow the quick steps below for your device."
        : "Следуйте короткой инструкции ниже для вашего устройства.",
      "info"
    );
  }

  return (
    <AnimatePresence>
      {downloadModalOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeDownloadModal}
          className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-[#16100D]/75 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg rounded-3xl bg-[#2C1F1A] text-[#FAF7F5] border border-[#DBC4BB]/25 shadow-2xl p-6 sm:p-7"
          >
            <button
              type="button"
              onClick={closeDownloadModal}
              aria-label={isEn ? "Close install dialog" : "Закрыть окно установки"}
              className="absolute top-5 right-5 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-[#DBC4BB]"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-4 mb-5">
              <WelchiMark variant="sand" size={56} />
              <div>
                <div className="flex items-center gap-2">
                  <WelchiWordmark tone="blush" size="md" />
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#4B362F] text-[11px] text-[#E7B6B3]">
                    <Star className="w-3 h-3 fill-[#E7B6B3]" /> 4.9
                  </span>
                </div>
                <p className="text-xs text-[#DBC4BB]/80 mt-1">
                  {isEn
                    ? "Offline-ready web app with local IndexedDB sync"
                    : "Офлайн-веб-приложение с локальной синхронизацией IndexedDB"}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 p-1 rounded-full bg-[#1C1411] mb-5">
              {(
                [
                  ["ios", "iPhone / iOS"],
                  ["android", "Android"],
                  ["web", isEn ? "Desktop" : "Компьютер"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setPlatform(id)}
                  className={`py-2 rounded-full text-xs font-medium transition-colors ${
                    platform === id
                      ? "bg-[#E7B6B3] text-[#2C1F1A]"
                      : "text-[#DBC4BB]/80 hover:text-white"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="rounded-2xl bg-[#1E1512] border border-white/10 p-4 mb-5 space-y-2.5 text-sm text-[#DBC4BB]">
              {platform === "ios" && (
                <>
                  <p className="font-medium text-[#FAF7F5] flex items-center gap-2">
                    <Smartphone className="w-4 h-4 text-[#E7B6B3]" />
                    {isEn ? "Install on iPhone or iPad" : "Установка на iPhone или iPad"}
                  </p>
                  <ol className="list-decimal list-inside space-y-1.5 text-xs sm:text-sm text-[#DBC4BB]/90">
                    <li>{isEn ? "Open welchi in Safari on your iPhone." : "Откройте welchi в браузере Safari на iPhone."}</li>
                    <li>{isEn ? "Tap Share and select Add to Home Screen." : "Нажмите «Поделиться» и выберите «На экран Домой»."}</li>
                    <li>{isEn ? "Launch welchi full-screen like a native app." : "Запускайте welchi на весь экран как нативное приложение."}</li>
                  </ol>
                </>
              )}
              {platform === "android" && (
                <>
                  <p className="font-medium text-[#FAF7F5] flex items-center gap-2">
                    <Smartphone className="w-4 h-4 text-[#E7B6B3]" />
                    {isEn ? "Install on Android Chrome" : "Установка на Android Chrome"}
                  </p>
                  <ol className="list-decimal list-inside space-y-1.5 text-xs sm:text-sm text-[#DBC4BB]/90">
                    <li>{isEn ? "Open welchi in Chrome and tap Install App from the menu." : "Откройте welchi в Chrome и нажмите «Установить приложение» в меню."}</li>
                    <li>{isEn ? "The welchi icon appears on your home screen with all local data." : "Иконка welchi появится на главном экране со всеми вашими данными."}</li>
                    <li>{isEn ? "Launches instantly using browser IndexedDB storage." : "Работает мгновенно благодаря локальной базе IndexedDB."}</li>
                  </ol>
                </>
              )}
              {platform === "web" && (
                <>
                  <p className="font-medium text-[#FAF7F5] flex items-center gap-2">
                    <Download className="w-4 h-4 text-[#E7B6B3]" />
                    {isEn ? "Desktop Web Studio" : "Веб-студия на компьютере"}
                  </p>
                  <p className="text-xs sm:text-sm text-[#DBC4BB]/90 leading-relaxed">
                    {isEn
                      ? "Click the install icon in your Chrome or Edge address bar, or open your Today dashboard directly in this tab."
                      : "Нажмите иконку установки в адресной строке Chrome или Edge, либо откройте персональный дашборд «Сегодня» прямо в этой вкладке."}
                  </p>
                </>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              {deferredPrompt ? (
                <button
                  type="button"
                  onClick={handleInstallPwa}
                  className="flex-1 py-3 px-5 rounded-full bg-[#E7B6B3] hover:bg-[#F1CBC8] text-[#2C1F1A] font-semibold text-sm flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  <span>{isEn ? "Install Now" : "Установить сейчас"}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    closeDownloadModal();
                    router.push("/studio");
                  }}
                  className="flex-1 py-3 px-5 rounded-full bg-[#E7B6B3] hover:bg-[#F1CBC8] text-[#2C1F1A] font-semibold text-sm flex items-center justify-center gap-2"
                >
                  <span>{isEn ? "Open Today Dashboard" : "Открыть «Мой день»"}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}

              <button
                type="button"
                onClick={handleCopyLink}
                className="py-3 px-5 rounded-full bg-[#4B362F] hover:bg-[#5E453D] text-[#FAF7F5] text-sm font-medium flex items-center justify-center gap-2"
              >
                {copied ? <Check className="w-4 h-4 text-[#E7B6B3]" /> : <Copy className="w-4 h-4" />}
                <span>
                  {copied
                    ? isEn
                      ? "Copied"
                      : "Скопировано"
                    : isEn
                      ? "Copy Link"
                      : "Скопировать ссылку"}
                </span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
