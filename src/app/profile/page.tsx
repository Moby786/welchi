"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Save,
  LogOut,
  Database,
  Download,
  RotateCcw,
  ShoppingBag,
  UserPlus,
  CheckCircle2,
  Users,
  Crown,
  Calendar,
  ScanLine,
  Trash2,
} from "lucide-react";
import {
  cancelBooking,
  exportDatabaseJson,
  getDbStats,
  logoutUser,
  quickLoginDemo,
  resetDemoDatabase,
  setMembershipTier,
  updateUserProfile,
} from "@/lib/db";
import type { ExperienceLevel, MembershipTier, UserProfile } from "@/lib/db/types";
import { useWelchi } from "@/components/providers/WelchiProvider";

const TIER_LABELS: Record<MembershipTier, string> = {
  free: "Welchi Free ($0)",
  plus: "Welchi Plus ($14.99 / мес)",
  elite: "Welchi Elite ($49.99 / мес)",
};

function ProfileEditorForm({ user }: { user: UserProfile }) {
  const { notify } = useWelchi();
  const [name, setName] = useState(user.name);
  const [goal, setGoal] = useState(user.goal);
  const [level, setLevel] = useState<ExperienceLevel>(user.level);
  const [calTarget, setCalTarget] = useState(String(user.dailyCalorieTarget));
  const [proTarget, setProTarget] = useState(String(user.dailyProteinTarget));
  const [carbTarget, setCarbTarget] = useState(String(user.dailyCarbsTarget));
  const [fatTarget, setFatTarget] = useState(String(user.dailyFatTarget));
  const [waterTarget, setWaterTarget] = useState(String(user.dailyWaterTargetMl));
  const [stepsTarget, setStepsTarget] = useState(String(user.dailyStepsTarget));
  const [saving, setSaving] = useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await updateUserProfile(user.id, {
        name: name.trim() || user.name,
        goal: goal.trim() || user.goal,
        level,
        dailyCalorieTarget: Math.max(1000, Number(calTarget) || 1950),
        dailyProteinTarget: Math.max(40, Number(proTarget) || 115),
        dailyCarbsTarget: Math.max(50, Number(carbTarget) || 210),
        dailyFatTarget: Math.max(25, Number(fatTarget) || 65),
        dailyWaterTargetMl: Math.max(1000, Number(waterTarget) || 2250),
        dailyStepsTarget: Math.max(2000, Number(stepsTarget) || 8500),
      });
      notify("Настройки Паспорта здоровья сохранены в IndexedDB.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSave}
      className="rounded-3xl bg-[#FAF7F5] border border-[#E5D9D1] p-6 space-y-5"
    >
      <h2 className="font-display text-2xl text-[#2C1F1A]">Цели и нормы дня</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="prof-name"
            className="block text-xs font-semibold uppercase tracking-wider text-[#8D7366] mb-1.5"
          >
            Имя
          </label>
          <input
            id="prof-name"
            name="name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-2.5 rounded-2xl bg-white border border-[#DBC4BB] text-sm text-[#2C1F1A]"
          />
        </div>
        <div>
          <label
            htmlFor="prof-level"
            className="block text-xs font-semibold uppercase tracking-wider text-[#8D7366] mb-1.5"
          >
            Уровень подготовки
          </label>
          <select
            id="prof-level"
            name="level"
            value={level}
            onChange={(e) => setLevel(e.target.value as ExperienceLevel)}
            className="w-full px-4 py-2.5 rounded-2xl bg-white border border-[#DBC4BB] text-sm text-[#2C1F1A]"
          >
            <option value="Начинающий">Начинающий</option>
            <option value="Средний">Средний</option>
            <option value="Любой уровень">Любой уровень</option>
          </select>
        </div>
      </div>

      <div>
        <label
          htmlFor="prof-goal"
          className="block text-xs font-semibold uppercase tracking-wider text-[#8D7366] mb-1.5"
        >
          Персональная велнес-цель
        </label>
        <input
          id="prof-goal"
          name="goal"
          type="text"
          value={goal}
          onChange={(e) => setGoal(e.target.value)}
          className="w-full px-4 py-2.5 rounded-2xl bg-white border border-[#DBC4BB] text-sm text-[#2C1F1A]"
        />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {[
          ["cal", "Калории / день", calTarget, setCalTarget],
          ["pro", "Белки (г)", proTarget, setProTarget],
          ["carb", "Углеводы (г)", carbTarget, setCarbTarget],
          ["fat", "Жиры (г)", fatTarget, setFatTarget],
          ["water", "Вода (мл)", waterTarget, setWaterTarget],
          ["steps", "Шаги / день", stepsTarget, setStepsTarget],
        ].map(([fieldKey, label, val, setter]) => (
          <div key={fieldKey as string}>
            <label
              htmlFor={`prof-target-${fieldKey as string}`}
              className="block text-[11px] font-semibold uppercase tracking-wider text-[#8D7366] mb-1"
            >
              {label as string}
            </label>
            <input
              id={`prof-target-${fieldKey as string}`}
              name={`target_${fieldKey as string}`}
              type="number"
              value={val as string}
              onChange={(e) =>
                (setter as React.Dispatch<React.SetStateAction<string>>)(e.target.value)
              }
              className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#DBC4BB] text-sm tabular-nums text-[#2C1F1A]"
            />
          </div>
        ))}
      </div>

      <button
        type="submit"
        disabled={saving}
        className="px-6 py-3 rounded-full bg-[#2C1F1A] hover:bg-[#4B362F] text-[#FAF7F5] text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-60"
      >
        <Save className="w-4 h-4 text-[#E7B6B3]" />
        <span>{saving ? "Сохраняем..." : "Сохранить настройки"}</span>
      </button>
    </form>
  );
}

export default function ProfilePage() {
  const router = useRouter();
  const {
    isReady,
    user,
    orders,
    bookings,
    postureScans,
    wellnessScore,
    openAuthModal,
    openPostureModal,
    notify,
  } = useWelchi();

  const [dbStats, setDbStats] = useState<Record<string, number> | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (!isReady) return;
    getDbStats().then(setDbStats).catch(() => {});
  }, [isReady, user, orders.length, bookings.length, postureScans.length]);

  async function handleExport() {
    const json = await exportDatabaseJson();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `welchi-passport-db-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify("Резервная копия WelchiDB (JSON) загружена.");
  }

  async function handleResetDb() {
    await resetDemoDatabase();
    setConfirmReset(false);
    const fresh = await getDbStats();
    setDbStats(fresh);
    notify("Демо-база сброшена к исходным данным. Активен профиль Евы.");
  }

  if (!isReady) {
    return (
      <div className="min-h-[70vh] bg-[#F2ECE8] flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-[#2C1F1A] border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F2ECE8] pb-16">
      {/* Personal Wellness Passport Banner */}
      <section className="bg-[#1D1512] text-[#FAF7F5] border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <span className="w-15 h-15 rounded-full bg-[#E7B6B3] text-[#2C1F1A] font-display text-xl font-bold flex items-center justify-center shrink-0">
              {user ? user.avatarInitials : "W"}
            </span>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#E7B6B3]">
                ПЕРСОНАЛЬНЫЙ ПАСПОРТ ЗДОРОВЬЯ
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-light mt-0.5">
                {user ? user.name : "Гостевой режим"}
              </h1>
              <p className="text-xs text-[#DBC4BB]/80 mt-0.5">
                {user
                  ? `${user.email} · ${TIER_LABELS[user.tier]} · Индекс ${wellnessScore.overall}/100`
                  : "Войдите или создайте профиль в локальной базе IndexedDB"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => openAuthModal("register")}
              className="px-4 py-2.5 rounded-full bg-white/10 hover:bg-white/18 text-xs font-medium inline-flex items-center gap-1.5"
            >
              <UserPlus className="w-3.5 h-3.5 text-[#E7B6B3]" /> Новый профиль
            </button>
            {user ? (
              <button
                type="button"
                onClick={async () => {
                  await logoutUser();
                  notify("Вы вышли из аккаунта.", "info");
                  router.push("/");
                }}
                className="px-4 py-2.5 rounded-full bg-[#4B362F] hover:bg-[#5E453D] text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" /> Выйти
              </button>
            ) : (
              <button
                type="button"
                onClick={() => openAuthModal("login")}
                className="px-5 py-2.5 rounded-full bg-[#E7B6B3] text-[#2C1F1A] text-xs font-semibold"
              >
                Войти
              </button>
            )}
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-6">
          {/* Membership Tier Switcher */}
          {user && (
            <div className="rounded-3xl bg-[#FAF7F5] border border-[#E5D9D1] p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl text-[#2C1F1A] flex items-center gap-2">
                  <Crown className="w-5 h-5 text-[#8D7366]" /> Тариф подписки
                </h2>
                <span className="text-xs font-semibold text-[#8D7366]">
                  {TIER_LABELS[user.tier]}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(["free", "plus", "elite"] as MembershipTier[]).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={async () => {
                      await setMembershipTier(user.id, t);
                      notify(`Тариф переключён на ${TIER_LABELS[t]}.`);
                    }}
                    className={`py-2.5 px-3 rounded-2xl text-xs font-semibold border transition-colors ${
                      user.tier === t
                        ? "bg-[#2C1F1A] text-[#E7B6B3] border-[#2C1F1A]"
                        : "bg-white text-[#4B362F] border-[#E5D9D1]"
                    }`}
                  >
                    {t === "free" ? "Free ($0)" : t === "plus" ? "Plus ($14.99)" : "Elite ($49.99)"}
                  </button>
                ))}
              </div>
            </div>
          )}

          {user ? (
            <ProfileEditorForm key={user.id} user={user} />
          ) : (
            <div className="rounded-3xl bg-[#FAF7F5] border border-[#E5D9D1] p-8 text-center space-y-4">
              <p className="font-display text-2xl text-[#2C1F1A]">Войдите для доступа к Паспорту</p>
              <button
                type="button"
                onClick={() => openAuthModal("login")}
                className="px-6 py-3 rounded-full bg-[#2C1F1A] text-[#FAF7F5] text-sm font-semibold"
              >
                Открыть вход
              </button>
            </div>
          )}

          {/* Posture Scan Passport History */}
          <div className="rounded-3xl bg-[#FAF7F5] border border-[#E5D9D1] p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-xl text-[#2C1F1A] flex items-center gap-2">
                <ScanLine className="w-5 h-5 text-[#8D7366]" /> ИИ-сканы осанки
              </h2>
              <button
                type="button"
                onClick={openPostureModal}
                className="px-3.5 py-1.5 rounded-full bg-[#2C1F1A] text-[#E7B6B3] text-xs font-semibold"
              >
                + Новый 3D-скан
              </button>
            </div>

            {postureScans.length === 0 ? (
              <p className="text-sm text-[#8D7366]">Сканов пока нет. Пройдите быстрый 3D-анализ осанки.</p>
            ) : (
              <div className="space-y-3">
                {postureScans.map((sc) => (
                  <div
                    key={sc.id}
                    className="rounded-2xl bg-white border border-[#EAE0D9] p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-[#2C1F1A]">{sc.exercise}</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#E7B6B3]/45 text-xs font-bold text-[#2C1F1A] tabular-nums">
                        {sc.overallScore}%
                      </span>
                    </div>
                    <p className="text-xs text-[#8D7366] tabular-nums">
                      Ось {sc.spineScore}% · Симметрия {sc.symmetryScore}% · Баланс {sc.balanceScore}%
                    </p>
                    <p className="text-xs text-[#4B362F]">{sc.feedback}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Bookings (Retreats, Studios, Experts, Live Classes) */}
          <div className="rounded-3xl bg-[#FAF7F5] border border-[#E5D9D1] p-6 space-y-4">
            <h2 className="font-display text-xl text-[#2C1F1A] flex items-center gap-2">
              <Calendar className="w-5 h-5 text-[#8D7366]" /> Бронирования (Ретриты, Студии, Эксперты)
            </h2>
            {bookings.length === 0 ? (
              <p className="text-sm text-[#8D7366]">
                Бронирований пока нет. Выберите ретрит, студию или эксперта в разделе Экосистема.
              </p>
            ) : (
              <div className="space-y-2.5">
                {bookings.map((bk) => (
                  <div
                    key={bk.id}
                    className="rounded-2xl bg-white border border-[#EAE0D9] p-4 flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#2C1F1A]">{bk.title}</p>
                      <p className="text-xs text-[#8D7366] mt-0.5">
                        {bk.dateLabel} · {bk.priceLabel}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await cancelBooking(bk.id);
                        notify("Бронирование отменено.", "info");
                      }}
                      aria-label="Отменить бронирование"
                      className="p-1.5 text-[#8D7366] hover:text-rose-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Shop Orders */}
          <div className="rounded-3xl bg-[#FAF7F5] border border-[#E5D9D1] p-6 space-y-4">
            <h2 className="font-display text-xl text-[#2C1F1A] flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-[#8D7366]" /> Заказы Welchi Shop
            </h2>
            {orders.length === 0 ? (
              <p className="text-sm text-[#8D7366]">Покупок в магазине пока нет.</p>
            ) : (
              <div className="space-y-3">
                {orders.map((ord) => (
                  <div
                    key={ord.id}
                    className="rounded-2xl bg-white border border-[#EAE0D9] p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#2C1F1A]">{ord.id}</span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#E7B6B3]/35 text-[#2C1F1A] font-semibold">
                        <CheckCircle2 className="w-3 h-3" /> {ord.status}
                      </span>
                    </div>
                    <p className="text-xs text-[#8D7366]">
                      {ord.items.map((i) => `${i.quantity}x ${i.name}`).join(", ")}
                    </p>
                    <div className="flex justify-between text-xs text-[#4B362F] pt-1 border-t border-[#F2ECE8]">
                      <span>{ord.shippingAddress}</span>
                      <span className="font-bold tabular-nums">${ord.total}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Quick Switcher + Local IndexedDB Inspector */}
        <aside className="lg:col-span-5 space-y-6">
          <div className="rounded-3xl bg-[#FAF7F5] border border-[#E5D9D1] p-6 space-y-4">
            <h2 className="font-display text-xl text-[#2C1F1A] flex items-center gap-2">
              <Users className="w-5 h-5 text-[#8D7366]" /> Быстрая смена профиля
            </h2>
            <p className="text-xs text-[#8D7366]">
              Мгновенная проверка многопользовательской базы IndexedDB (пароль:{" "}
              <code className="px-1.5 py-0.5 rounded bg-[#EFE7E1] text-[#2C1F1A]">welchi123</code>).
            </p>
            <div className="space-y-2.5">
              {(
                [
                  {
                    email: "eva@welchi.app" as const,
                    initials: "ЕЛ",
                    name: "Ева Линдквист",
                    meta:
                      user?.email === "eva@welchi.app"
                        ? `Индекс ${wellnessScore.overall} · ${TIER_LABELS[user.tier]} · ${user.streakDays} дн.`
                        : "Демо-профиль · Пилатес и гибкость",
                  },
                  {
                    email: "marcus@welchi.app" as const,
                    initials: "МВ",
                    name: "Марк Волков",
                    meta:
                      user?.email === "marcus@welchi.app"
                        ? `Индекс ${wellnessScore.overall} · ${TIER_LABELS[user.tier]} · ${user.streakDays} дн.`
                        : "Демо-профиль · Осанка и сила",
                  },
                ]
              ).map((acc) => {
                const active = user?.email === acc.email;
                return (
                  <button
                    key={acc.email}
                    type="button"
                    onClick={async () => {
                      const res = await quickLoginDemo(acc.email);
                      if (res.ok) notify(`Активен профиль: ${res.user.name}.`);
                    }}
                    className={`w-full flex items-center justify-between gap-3 p-3.5 rounded-2xl border text-left transition-colors ${
                      active
                        ? "bg-[#2C1F1A] text-[#FAF7F5] border-[#2C1F1A]"
                        : "bg-white hover:bg-[#F2ECE8] text-[#2C1F1A] border-[#E5D9D1]"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-9 h-9 rounded-full bg-[#E7B6B3] text-[#2C1F1A] text-xs font-bold flex items-center justify-center shrink-0">
                        {acc.initials}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold truncate">{acc.name}</p>
                        <p
                          className={`text-[11px] truncate ${
                            active ? "text-[#DBC4BB]/80" : "text-[#8D7366]"
                          }`}
                        >
                          {acc.meta}
                        </p>
                      </div>
                    </div>
                    <span className="text-[11px] font-semibold shrink-0">
                      {active ? "Активен" : "Выбрать"}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-3xl bg-[#2C1F1A] text-[#FAF7F5] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl flex items-center gap-2">
                <Database className="w-5 h-5 text-[#E7B6B3]" /> Локальная БД браузера
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-[#4B362F] text-[10px] text-[#E7B6B3]">
                WelchiDB v2
              </span>
            </div>
            <p className="text-xs text-[#DBC4BB]/80 leading-relaxed">
              Живые счётчики таблиц в IndexedDB. Все изменения переживают перезагрузку страницы.
            </p>

            {dbStats && (
              <div className="grid grid-cols-2 gap-2 text-xs">
                {Object.entries(dbStats).map(([table, count]) => (
                  <div
                    key={table}
                    className="rounded-xl bg-[#211713] border border-white/8 px-3 py-2 flex items-center justify-between"
                  >
                    <span className="text-[#DBC4BB]/80 truncate pr-1">{table}</span>
                    <span className="font-semibold text-[#E7B6B3] tabular-nums">{count}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="pt-2 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={handleExport}
                className="w-full py-2.5 px-4 rounded-full bg-[#E7B6B3] hover:bg-[#F1CBC8] text-[#2C1F1A] text-xs font-semibold inline-flex items-center justify-center gap-2"
              >
                <Download className="w-3.5 h-3.5" /> Экспорт базы (JSON)
              </button>

              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="w-full py-2.5 px-4 rounded-full bg-white/10 hover:bg-white/18 text-[#DBC4BB] text-xs font-medium inline-flex items-center justify-center gap-2"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Сбросить демо-данные
                </button>
              ) : (
                <div className="rounded-2xl bg-[#1C1411] border border-rose-300/30 p-3 space-y-2.5 text-center">
                  <p className="text-xs text-[#FAF7F5]">
                    Вернуть все локальные таблицы к исходному демо-состоянию?
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="py-2 rounded-full bg-white/10 text-xs text-[#DBC4BB]"
                    >
                      Отмена
                    </button>
                    <button
                      type="button"
                      onClick={handleResetDb}
                      className="py-2 rounded-full bg-rose-400 text-[#17100D] text-xs font-bold"
                    >
                      Сбросить
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
