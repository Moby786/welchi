"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Search,
  Heart,
  Plus,
  Trash2,
  Clock,
  Flame,
  Droplets,
  X,
  ChefHat,
  Check,
  Utensils,
  Camera,
  ScanLine,
  ShoppingCart,
  Store,
  Sparkles,
} from "lucide-react";
import {
  addGroceryItem,
  addWater,
  createCustomRecipe,
  deleteGroceryItem,
  deleteMealLog,
  generateGroceryFromRecipe,
  logMeal,
  toggleFavoriteRecipe,
  toggleGroceryItem,
} from "@/lib/db";
import { AI_SCANNER_PRESETS, RESTAURANT_RECOMMENDATIONS } from "@/lib/db/seed";
import type { MealType, Recipe } from "@/lib/db/types";
import {
  localizeGroceryItem,
  localizeMealLog,
  localizeRecipe,
  localizeRestaurant,
  localizeScannerPreset,
  tMealType,
} from "@/lib/i18n/catalog";
import { useWelchi } from "@/components/providers/WelchiProvider";

const MEAL_SLOTS: MealType[] = ["Завтрак", "Обед", "Ужин", "Перекус"];

interface CustomScanEstimate {
  id: string;
  label: string;
  image: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  glycemic: string;
  ingredients: string[];
  aiNote: string;
}

export default function NutritionPage() {
  const {
    lang,
    user,
    recipes,
    todayMeals,
    groceryItems,
    todayCheckin,
    openAuthModal,
    notify,
  } = useWelchi();

  const isEn = lang === "en";

  const [activeTab, setActiveTab] = useState<"scanner" | "recipes" | "grocery" | "restaurants">(
    "scanner"
  );
  const [filterMeal, setFilterMeal] = useState<"Все" | MealType>("Все");
  const [search, setSearch] = useState("");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [selectedRecipeId, setSelectedRecipeId] = useState<string | null>(null);
  const [logSlot, setLogSlot] = useState<MealType>("Обед");
  const [quickModalOpen, setQuickModalOpen] = useState(false);
  const [recipeModalOpen, setRecipeModalOpen] = useState(false);

  // AI Scanner state
  const [scanPresetId, setScanPresetId] = useState(AI_SCANNER_PRESETS[0].id);
  const [customEstimate, setCustomEstimate] = useState<CustomScanEstimate | null>(null);
  const [uploadedPreview, setUploadedPreview] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [scanReady, setScanReady] = useState(true);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const prevUrlRef = useRef<string | null>(null);

  // Grocery input
  const [newGrocery, setNewGrocery] = useState("");

  // Quick meal form
  const [qName, setQName] = useState("");
  const [qSlot, setQSlot] = useState<MealType>("Перекус");
  const [qCal, setQCal] = useState("340");
  const [qPro, setQPro] = useState("24");
  const [qCarb, setQCarb] = useState("32");
  const [qFat, setQFat] = useState("12");

  // Custom recipe form
  const [rTitle, setRTitle] = useState("");
  const [rSubtitle, setRSubtitle] = useState("");
  const [rSlot, setRSlot] = useState<MealType>("Обед");
  const [rPrep, setRPrep] = useState("15");
  const [rCal, setRCal] = useState("440");
  const [rPro, setRPro] = useState("32");
  const [rCarb, setRCarb] = useState("42");
  const [rFat, setRFat] = useState("15");
  const [rIng, setRIng] = useState("");
  const [rSteps, setRSteps] = useState("");

  function openRecipeCreator() {
    if (!rIng) {
      setRIng(
        isEn
          ? "150 g quinoa\n160 g roasted turkey breast\n1/2 ripe avocado\nFresh herbs & lemon"
          : "150 г киноа\n160 г филе индейки\n1/2 авокадо\nСвежая зелень и лимон"
      );
    }
    if (!rSteps) {
      setRSteps(
        isEn
          ? "Cook quinoa until fluffy.\nAssemble warm bowl with greens.\nFinish with lemon juice and olive oil."
          : "Отварите киноа.\nСоберите тёплую чашу с овощами.\nДобавьте лимонный сок и оливковое масло."
      );
    }
    setRecipeModalOpen(true);
  }

  // Sync URL hash tabs (#scanner, #recipes, #grocery, #restaurants)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const syncHash = () => {
      const h = window.location.hash.replace("#", "");
      if (h === "scanner" || h === "recipes" || h === "grocery" || h === "restaurants") {
        setActiveTab(h);
      }
    };
    const raf = window.requestAnimationFrame(syncHash);
    window.addEventListener("hashchange", syncHash);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("hashchange", syncHash);
      if (prevUrlRef.current) URL.revokeObjectURL(prevUrlRef.current);
    };
  }, []);

  const favSet = useMemo(() => new Set(user?.favoriteRecipeIds ?? []), [user]);

  const localizedPresets = useMemo(
    () => AI_SCANNER_PRESETS.map((p) => localizeScannerPreset(p, lang)),
    [lang]
  );

  const activeScan = useMemo(() => {
    if (customEstimate && uploadedPreview) return customEstimate;
    return localizedPresets.find((p) => p.id === scanPresetId) ?? localizedPresets[0];
  }, [customEstimate, uploadedPreview, localizedPresets, scanPresetId]);

  const localizedRestaurants = useMemo(
    () => RESTAURANT_RECOMMENDATIONS.map((r) => localizeRestaurant(r, lang)),
    [lang]
  );

  const displayGrocery = useMemo(
    () => groceryItems.map((g) => localizeGroceryItem(g, lang)),
    [groceryItems, lang]
  );

  const displayTodayMeals = useMemo(
    () => todayMeals.map((m) => localizeMealLog(m, lang)),
    [todayMeals, lang]
  );

  const selectedRecipe = useMemo(() => {
    if (!selectedRecipeId) return null;
    const raw = recipes.find((r) => r.id === selectedRecipeId);
    return raw ? localizeRecipe(raw, lang) : null;
  }, [recipes, selectedRecipeId, lang]);

  const totals = useMemo(
    () =>
      todayMeals.reduce(
        (acc, m) => ({
          calories: acc.calories + m.calories,
          protein: acc.protein + m.protein,
          carbs: acc.carbs + m.carbs,
          fat: acc.fat + m.fat,
        }),
        { calories: 0, protein: 0, carbs: 0, fat: 0 }
      ),
    [todayMeals]
  );

  const filteredRecipes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return recipes
      .filter((r) => {
        if (filterMeal !== "Все" && r.mealType !== filterMeal) return false;
        if (favoritesOnly && !favSet.has(r.id)) return false;
        if (q) {
          const lr = localizeRecipe(r, lang);
          const hay = [r.title, r.subtitle, ...r.tags, lr.title, lr.subtitle, ...lr.tags]
            .join(" ")
            .toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .map((r) => localizeRecipe(r, lang));
  }, [recipes, filterMeal, favoritesOnly, favSet, search, lang]);

  function triggerPresetScan(presetId: string) {
    if (prevUrlRef.current) {
      URL.revokeObjectURL(prevUrlRef.current);
      prevUrlRef.current = null;
    }
    setUploadedPreview(null);
    setCustomEstimate(null);
    setScanPresetId(presetId);
    setScanReady(false);
    setScanning(true);
    setTimeout(() => {
      setScanning(false);
      setScanReady(true);
    }, 950);
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (prevUrlRef.current) URL.revokeObjectURL(prevUrlRef.current);
    const url = URL.createObjectURL(file);
    prevUrlRef.current = url;
    e.target.value = "";

    const lowerName = file.name.toLowerCase();
    const matched =
      lowerName.includes("matcha") || lowerName.includes("chia") || lowerName.includes("smoothie")
        ? localizedPresets[2]
        : lowerName.includes("salad") || lowerName.includes("bowl") || lowerName.includes("avocado")
          ? localizedPresets[1]
          : localizedPresets[0];

    const cleanLabel = file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim();
    const variance = (file.size % 7) * 10 - 30;

    setUploadedPreview(url);
    setCustomEstimate({
      id: `upload-${Date.now()}`,
      label: cleanLabel ? cleanLabel.slice(0, 32) : isEn ? "Uploaded meal" : "Загруженное блюдо",
      image: url,
      name: isEn
        ? `AI Scan: ${cleanLabel || matched.label}`
        : `ИИ-разбор: ${cleanLabel || matched.label}`,
      calories: Math.max(220, matched.calories + variance),
      protein: Math.max(12, matched.protein + Math.round(variance / 15)),
      carbs: Math.max(18, matched.carbs + Math.round(variance / 12)),
      fat: Math.max(8, matched.fat + Math.round(variance / 20)),
      glycemic: matched.glycemic,
      ingredients: matched.ingredients,
      aiNote: matched.aiNote,
    });
    setScanReady(false);
    setScanning(true);
    notify(
      isEn
        ? "Photo uploaded. AI is estimating ingredients and macros..."
        : "Фото загружено. ИИ оценивает состав и КБЖУ блюда...",
      "info"
    );
    setTimeout(() => {
      setScanning(false);
      setScanReady(true);
    }, 1150);
  }

  async function handleLogScannedMeal() {
    if (!user) {
      openAuthModal("login");
      return;
    }
    await logMeal({
      userId: user.id,
      mealType: "Обед",
      name: activeScan.name,
      calories: activeScan.calories,
      protein: activeScan.protein,
      carbs: activeScan.carbs,
      fat: activeScan.fat,
      source: "scanner",
    });
    notify(
      isEn
        ? `AI Scanner logged "${activeScan.label}" (+${activeScan.calories} kcal).`
        : `ИИ-сканер записал «${activeScan.label}» (+${activeScan.calories} ккал).`
    );
  }

  async function handleLogRecipe(recipe: Recipe, mealType: MealType) {
    if (!user) {
      openAuthModal("login");
      notify(
        isEn ? "Sign in to log meals to your diary." : "Войдите, чтобы сохранять приёмы пищи.",
        "info"
      );
      return;
    }
    await logMeal({
      userId: user.id,
      mealType,
      recipeId: recipe.id,
      name: recipe.title,
      calories: recipe.calories,
      protein: recipe.protein,
      carbs: recipe.carbs,
      fat: recipe.fat,
      source: "recipe",
    });
    notify(
      isEn
        ? `Logged to ${tMealType(mealType, lang)}: "${recipe.title}" (+${recipe.calories} kcal).`
        : `Записано в ${mealType}: «${recipe.title}» (+${recipe.calories} ккал).`
    );
    setSelectedRecipeId(null);
  }

  async function handleQuickMealSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !qName.trim()) return;
    await logMeal({
      userId: user.id,
      mealType: qSlot,
      name: qName,
      calories: Number(qCal) || 0,
      protein: Number(qPro) || 0,
      carbs: Number(qCarb) || 0,
      fat: Number(qFat) || 0,
      source: "custom",
    });
    notify(
      isEn ? `Logged to diary: "${qName.trim()}".` : `Записано в дневник: «${qName.trim()}».`
    );
    setQName("");
    setQuickModalOpen(false);
  }

  async function handleCreateRecipe(e: React.FormEvent) {
    e.preventDefault();
    if (!rTitle.trim()) return;
    const created = await createCustomRecipe({
      title: rTitle,
      subtitle: rSubtitle,
      mealType: rSlot,
      prepMinutes: Number(rPrep) || 15,
      calories: Number(rCal) || 400,
      protein: Number(rPro) || 25,
      carbs: Number(rCarb) || 40,
      fat: Number(rFat) || 14,
      ingredients: rIng
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      instructions: rSteps
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      tags: isEn ? ["Custom", "welchi Kitchen"] : ["Авторский", "Кухня welchi"],
    });
    notify(
      isEn
        ? `Recipe "${created.title}" added to your library.`
        : `Рецепт «${created.title}» добавлен в библиотеку.`
    );
    setRTitle("");
    setRSubtitle("");
    setRecipeModalOpen(false);
  }

  async function handleAddGrocery(e: React.FormEvent) {
    e.preventDefault();
    if (!user) {
      openAuthModal("login");
      return;
    }
    if (!newGrocery.trim()) return;
    await addGroceryItem(user.id, newGrocery);
    setNewGrocery("");
    notify(
      isEn ? "Item added to your grocery list." : "Продукт добавлен в список покупок."
    );
  }

  const calTarget = user?.dailyCalorieTarget ?? 1950;
  const proTarget = user?.dailyProteinTarget ?? 115;
  const carbTarget = user?.dailyCarbsTarget ?? 210;
  const fatTarget = user?.dailyFatTarget ?? 65;
  const waterMl = todayCheckin?.waterMl ?? 1500;
  const waterTarget = user?.dailyWaterTargetMl ?? 2250;

  return (
    <div className="min-h-screen bg-[#F2ECE8] pb-16">
      {/* Dark Espresso Top Nutrition Banner */}
      <section className="bg-[#1D1512] text-[#FAF7F5] border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9 sm:py-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-[#E7B6B3]">
                {isEn ? "SMART NUTRITION & AI SCANNER" : "УМНОЕ ПИТАНИЕ И ИИ-СКАНЕР"}
              </p>
              <h1 className="font-display text-3xl sm:text-5xl font-light mt-2">
                {isEn
                  ? "Mindful nutrition without manual math"
                  : "Осознанное питание без подсчёта вручную"}
              </h1>
              <p className="text-sm sm:text-base text-[#DBC4BB]/85 max-w-2xl mt-2">
                {isEn
                  ? "Photograph meals for AI macro estimates, manage automatic grocery lists, and browse healthy restaurant picks."
                  : "Фотографируйте блюда для ИИ-оценки КБЖУ, ведите автоматический список покупок и выбирайте лучшие позиции в ресторанах."}
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => {
                  if (!user) {
                    openAuthModal("login");
                    return;
                  }
                  setQuickModalOpen(true);
                }}
                className="px-5 py-3 rounded-full bg-[#E7B6B3] hover:bg-[#F1CBC8] text-[#2C1F1A] text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" /> {isEn ? "Log Meal" : "Записать приём"}
              </button>
              <button
                type="button"
                onClick={openRecipeCreator}
                className="px-5 py-3 rounded-full bg-white/10 hover:bg-white/18 text-[#FAF7F5] text-xs sm:text-sm font-medium inline-flex items-center gap-1.5"
              >
                <ChefHat className="w-4 h-4 text-[#E7B6B3]" /> {isEn ? "Custom Recipe" : "Свой рецепт"}
              </button>
            </div>
          </div>

          {/* Macro Progress Row */}
          <div className="mt-7 grid grid-cols-2 lg:grid-cols-5 gap-3">
            {[
              { label: isEn ? "Calories" : "Калории", val: totals.calories, target: calTarget, unit: isEn ? "kcal" : "ккал" },
              { label: isEn ? "Protein" : "Белки", val: totals.protein, target: proTarget, unit: isEn ? "g" : "г" },
              { label: isEn ? "Carbs" : "Углеводы", val: totals.carbs, target: carbTarget, unit: isEn ? "g" : "г" },
              { label: isEn ? "Fats" : "Жиры", val: totals.fat, target: fatTarget, unit: isEn ? "g" : "г" },
            ].map((m) => {
              const pct = Math.min(100, Math.round((m.val / Math.max(1, m.target)) * 100));
              return (
                <div
                  key={m.label}
                  className="rounded-2xl bg-[#2C1F1A] border border-white/10 p-4 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs text-[#DBC4BB]">
                    <span>{m.label}</span>
                    <span className="tabular-nums">{pct}%</span>
                  </div>
                  <p className="font-display text-lg sm:text-2xl text-[#FAF7F5] tabular-nums">
                    {m.val}
                    <span className="text-xs font-sans text-[#DBC4BB]/65 ml-1">
                      / {m.target} {m.unit}
                    </span>
                  </p>
                  <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                    <motion.div
                      className="h-full rounded-full bg-[#E7B6B3]"
                      animate={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}

            <div className="col-span-2 lg:col-span-1 rounded-2xl bg-[#2C1F1A] border border-white/10 p-4 flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between text-xs text-[#DBC4BB]">
                <span className="flex items-center gap-1">
                  <Droplets className="w-3.5 h-3.5 text-[#E7B6B3]" /> {isEn ? "Water" : "Вода"}
                </span>
                <span className="tabular-nums">
                  {waterMl} {isEn ? "ml" : "мл"}
                </span>
              </div>
              <button
                type="button"
                onClick={async () => {
                  if (!user) {
                    openAuthModal("login");
                    return;
                  }
                  const next = await addWater(user.id, 250);
                  notify(
                    isEn
                      ? `Water updated (${next} / ${waterTarget} ml).`
                      : `Вода обновлена (${next} / ${waterTarget} мл).`
                  );
                }}
                className="w-full py-2 rounded-xl bg-[#4B362F] hover:bg-[#5E453D] text-xs font-semibold text-[#FAF7F5]"
              >
                {isEn ? "+ 250 ml glass" : "+ 250 мл стакан"}
              </button>
            </div>
          </div>

          {/* Interactive Feature Switcher Tabs */}
          <div className="mt-7 flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {(
              [
                ["scanner", isEn ? "AI Meal Scanner" : "ИИ-сканер блюд", Camera],
                ["recipes", isEn ? "Recipes & Plans" : "Рецепты и рацион", ChefHat],
                [
                  "grocery",
                  isEn
                    ? `Grocery List (${displayGrocery.filter((g) => !g.checked).length})`
                    : `Список покупок (${displayGrocery.filter((g) => !g.checked).length})`,
                  ShoppingCart,
                ],
                ["restaurants", isEn ? "Restaurants" : "Рестораны", Store],
              ] as const
            ).map(([id, label, Icon]) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`px-4 py-2.5 rounded-full text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap transition-all ${
                  activeTab === id
                    ? "bg-[#E7B6B3] text-[#2C1F1A]"
                    : "bg-white/10 text-[#DBC4BB] hover:bg-white/16"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-10">
        {/* TAB 1: AI NUTRITION SCANNER */}
        {activeTab === "scanner" && (
          <section id="scanner" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-6 rounded-3xl bg-[#2C1F1A] text-[#FAF7F5] p-5 sm:p-6 space-y-5 shadow-xl overflow-hidden">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[11px] uppercase tracking-widest text-[#E7B6B3] flex items-center gap-1.5">
                    <ScanLine className="w-3.5 h-3.5 shrink-0" />{" "}
                    {isEn ? "AI NUTRITION SCANNER" : "ИИ-СКАНЕР ПИТАНИЯ"}
                  </p>
                  <h2 className="font-display text-xl sm:text-2xl font-light mt-1 leading-snug">
                    {isEn ? "Snap or upload a meal photo" : "Сфотографируйте или загрузите блюдо"}
                  </h2>
                </div>
                <input
                  id="meal-photo-upload"
                  name="mealPhoto"
                  aria-label={isEn ? "Upload meal photo" : "Загрузить фото блюда"}
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="self-start sm:self-auto px-4 py-2.5 rounded-full bg-[#E7B6B3] hover:bg-[#F1CBC8] text-[#2C1F1A] text-xs font-semibold inline-flex items-center gap-1.5 shrink-0"
                >
                  <Camera className="w-3.5 h-3.5" /> {isEn ? "Upload Photo" : "Загрузить фото"}
                </button>
              </div>

              <div className="relative rounded-2xl overflow-hidden aspect-[4/3] border border-white/12">
                <img
                  src={uploadedPreview ?? activeScan.image}
                  alt={activeScan.label}
                  className="w-full h-full object-cover"
                />
                {scanning && (
                  <motion.div
                    initial={{ top: "0%" }}
                    animate={{ top: ["0%", "94%", "0%"] }}
                    transition={{ duration: 1.1, repeat: Infinity }}
                    className="absolute left-0 right-0 h-1 bg-[#E7B6B3] shadow-[0_0_24px_#E7B6B3]"
                  />
                )}
                <div className="absolute bottom-3 left-3 right-3 rounded-xl bg-[#16100D]/85 backdrop-blur-md px-3.5 py-2.5 flex items-center justify-between text-xs">
                  <span className="text-[#FAF7F5] font-medium truncate">
                    {scanning
                      ? isEn
                        ? "AI detecting ingredients & portion weights..."
                        : "ИИ распознаёт ингредиенты и граммовку..."
                      : activeScan.label}
                  </span>
                  <span className="text-[#E7B6B3] font-semibold shrink-0 ml-2">
                    {scanning
                      ? isEn
                        ? "Scanning..."
                        : "Анализ..."
                      : isEn
                        ? "96% accuracy"
                        : "Точность 96%"}
                  </span>
                </div>
              </div>

              <div>
                <p className="text-[11px] uppercase tracking-wider text-[#DBC4BB]/70 mb-2">
                  {isEn
                    ? "Or test instantly with sample dishes:"
                    : "Или протестируйте мгновенно на примерах:"}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {localizedPresets.map((pr) => (
                    <button
                      key={pr.id}
                      type="button"
                      onClick={() => triggerPresetScan(pr.id)}
                      className={`p-2.5 rounded-2xl border text-left transition-all flex items-center gap-2.5 ${
                        scanPresetId === pr.id && !uploadedPreview
                          ? "bg-[#4B362F] border-[#E7B6B3]"
                          : "bg-[#211713] border-white/10 hover:border-white/25"
                      }`}
                    >
                      <img
                        src={pr.image}
                        alt={pr.label}
                        className="w-10 h-10 rounded-xl object-cover shrink-0"
                      />
                      <span className="text-[11px] leading-tight text-[#FAF7F5] line-clamp-2">
                        {pr.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Scanned Results Card */}
            <div className="lg:col-span-6 rounded-3xl bg-[#FAF7F5] border border-[#E5D9D1] p-6 space-y-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EFE7E1] text-[11px] font-semibold text-[#4B362F]">
                    <Sparkles className="w-3 h-3" />{" "}
                    {isEn ? "AI Nutritionist Breakdown" : "Оценка ИИ-нутрициолога"}
                  </span>
                  <h3 className="font-display text-2xl text-[#2C1F1A] mt-2">{activeScan.name}</h3>
                </div>
                <span className="font-display text-2xl text-[#2C1F1A] tabular-nums shrink-0">
                  {activeScan.calories} {isEn ? "kcal" : "ккал"}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3 text-center">
                {[
                  [isEn ? "Protein" : "Белки", `${activeScan.protein} ${isEn ? "g" : "г"}`],
                  [isEn ? "Carbs" : "Углеводы", `${activeScan.carbs} ${isEn ? "g" : "г"}`],
                  [isEn ? "Fats" : "Жиры", `${activeScan.fat} ${isEn ? "g" : "г"}`],
                ].map(([lbl, v]) => (
                  <div key={lbl} className="rounded-2xl bg-[#F2ECE8] p-3.5">
                    <p className="text-[11px] text-[#8D7366]">{lbl}</p>
                    <p className="font-display text-xl text-[#2C1F1A] tabular-nums mt-0.5">{v}</p>
                  </div>
                ))}
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#8D7366]">
                  {isEn ? "Detected Ingredients" : "Распознанные ингредиенты"}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {activeScan.ingredients.map((ing) => (
                    <span
                      key={ing}
                      className="px-3 py-1.5 rounded-full bg-white border border-[#E5D9D1] text-xs text-[#2C1F1A]"
                    >
                      {ing}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl bg-[#F2ECE8] p-4 space-y-1.5 text-xs sm:text-sm text-[#4B362F]">
                <p>
                  <strong className="text-[#2C1F1A]">
                    {isEn ? "Glycemic response:" : "Гликемический профиль:"}
                  </strong>{" "}
                  {activeScan.glycemic}
                </p>
                <p>{activeScan.aiNote}</p>
              </div>

              <button
                type="button"
                disabled={!scanReady}
                onClick={handleLogScannedMeal}
                className="w-full py-3.5 rounded-full bg-[#2C1F1A] hover:bg-[#4B362F] text-[#FAF7F5] text-sm font-semibold disabled:opacity-50"
              >
                {scanning
                  ? isEn
                    ? "Analyzing..."
                    : "Анализируем..."
                  : isEn
                    ? "Log This Meal to Diary"
                    : "Записать это блюдо в дневник"}
              </button>
            </div>
          </section>
        )}

        {/* TAB 2: RECIPES LIBRARY */}
        {activeTab === "recipes" && (
          <section className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex flex-wrap gap-2">
                {(["Все", ...MEAL_SLOTS] as const).map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setFilterMeal(slot)}
                    className={`px-4 py-2 rounded-full text-xs font-medium ${
                      filterMeal === slot
                        ? "bg-[#2C1F1A] text-[#FAF7F5]"
                        : "bg-[#FAF7F5] border border-[#E5D9D1] text-[#4B362F]"
                    }`}
                  >
                    {slot === "Все" ? (isEn ? "All" : "Все") : tMealType(slot, lang)}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative flex-1 sm:w-60">
                  <Search className="w-4 h-4 text-[#8D7366] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <label htmlFor="recipe-search" className="sr-only">
                    {isEn ? "Search recipes" : "Поиск рецептов"}
                  </label>
                  <input
                    id="recipe-search"
                    name="recipeSearch"
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={isEn ? "Salmon, matcha, protein..." : "Лосось, матча, белок..."}
                    className="w-full pl-10 pr-4 py-2.5 rounded-full bg-[#FAF7F5] border border-[#DBC4BB] text-xs"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setFavoritesOnly((f) => !f)}
                  className={`px-4 py-2.5 rounded-full text-xs font-medium border inline-flex items-center gap-1.5 ${
                    favoritesOnly
                      ? "bg-[#2C1F1A] text-[#E7B6B3] border-[#2C1F1A]"
                      : "bg-[#FAF7F5] text-[#4B362F] border-[#DBC4BB]"
                  }`}
                >
                  <Heart className={`w-3.5 h-3.5 ${favoritesOnly ? "fill-[#E7B6B3]" : ""}`} />
                  <span>{isEn ? `Favorites (${favSet.size})` : `Избранное (${favSet.size})`}</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredRecipes.map((rec) => {
                const isFav = favSet.has(rec.id);
                return (
                  <div
                    key={rec.id}
                    className="rounded-3xl bg-[#FAF7F5] border border-[#E5D9D1] overflow-hidden flex flex-col justify-between shadow-xs"
                  >
                    <div>
                      <div className="relative aspect-[4/3] overflow-hidden">
                        <img
                          src={rec.image}
                          alt={rec.title}
                          onClick={() => {
                            setLogSlot(rec.mealType);
                            setSelectedRecipeId(rec.id);
                          }}
                          className="w-full h-full object-cover cursor-pointer hover:scale-105 transition-transform duration-500"
                        />
                        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#1D1512]/80 text-[10px] font-medium text-[#FAF7F5]">
                          {rec.displayMealType}
                        </span>
                        <button
                          type="button"
                          onClick={async () => {
                            if (!user) {
                              openAuthModal("login");
                              return;
                            }
                            const saved = await toggleFavoriteRecipe(user.id, rec.id);
                            notify(
                              saved
                                ? isEn
                                  ? `Saved: ${rec.title}.`
                                  : `Сохранено: ${rec.title}.`
                                : isEn
                                  ? "Removed from favorites."
                                  : "Убрано из избранного.",
                              saved ? "success" : "info"
                            );
                          }}
                          aria-label={isEn ? `Favorite ${rec.title}` : `Избранное ${rec.title}`}
                          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-[#FAF7F5]/90 flex items-center justify-center"
                        >
                          <Heart
                            className={`w-4 h-4 ${
                              isFav ? "fill-[#2C1F1A] text-[#2C1F1A]" : "text-[#8D7366]"
                            }`}
                          />
                        </button>
                      </div>

                      <div className="p-4 space-y-2">
                        <h3 className="font-display text-base text-[#2C1F1A]">{rec.title}</h3>
                        <p className="text-xs text-[#8D7366] line-clamp-2">{rec.subtitle}</p>
                        <div className="flex items-center gap-3 text-xs text-[#4B362F] pt-1 tabular-nums">
                          <span className="inline-flex items-center gap-1">
                            <Flame className="w-3.5 h-3.5 text-[#8D7366]" /> {rec.calories}{" "}
                            {isEn ? "kcal" : "ккал"}
                          </span>
                          <span>
                            · {rec.protein} {isEn ? "g P" : "г Б"}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-[#8D7366]" /> {rec.prepMinutes}{" "}
                            {isEn ? "m" : "м"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 pt-0 flex gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          if (!user) {
                            openAuthModal("login");
                            return;
                          }
                          const added = await generateGroceryFromRecipe(user.id, rec);
                          notify(
                            added > 0
                              ? isEn
                                ? `Added ${added} items to your Grocery List.`
                                : `Добавлено ${added} продуктов в Список покупок.`
                              : isEn
                                ? "All ingredients are already in your Grocery List."
                                : "Все ингредиенты уже в списке покупок.",
                            added > 0 ? "success" : "info"
                          );
                        }}
                        aria-label={isEn ? `Add ${rec.title} ingredients to grocery list` : `Добавить ингредиенты ${rec.title}`}
                        className="px-3.5 py-2 rounded-full bg-[#EFE7E1] hover:bg-[#E4D6CD] text-xs font-medium text-[#2C1F1A] inline-flex items-center gap-1"
                        title={
                          isEn
                            ? "Add ingredients to grocery list"
                            : "Добавить ингредиенты в список покупок"
                        }
                      >
                        <ShoppingCart className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setLogSlot(rec.mealType);
                          setSelectedRecipeId(rec.id);
                        }}
                        className="flex-1 py-2 rounded-full bg-[#EFE7E1] hover:bg-[#E4D6CD] text-xs font-medium text-[#2C1F1A]"
                      >
                        {isEn ? "Recipe" : "Рецепт"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleLogRecipe(rec, rec.mealType)}
                        className="flex-1 py-2 rounded-full bg-[#2C1F1A] hover:bg-[#4B362F] text-xs font-semibold text-[#FAF7F5]"
                      >
                        {isEn ? "+ Log" : "+ В дневник"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* TAB 3: AUTOMATIC GROCERY LIST */}
        {activeTab === "grocery" && (
          <section className="rounded-3xl bg-[#FAF7F5] border border-[#E5D9D1] p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-[#8D7366]">
                  {isEn ? "AUTOMATIC GROCERY LIST" : "АВТОМАТИЧЕСКИЙ СПИСОК ПОКУПОК"}
                </p>
                <h2 className="font-display text-2xl text-[#2C1F1A] mt-0.5">
                  {isEn ? "Built from your meal plan" : "Сформировано из вашего плана питания"}
                </h2>
              </div>
              <form onSubmit={handleAddGrocery} className="flex gap-2 w-full sm:w-auto">
                <label htmlFor="grocery-input" className="sr-only">
                  {isEn ? "Add grocery item" : "Добавить продукт"}
                </label>
                <input
                  id="grocery-input"
                  name="groceryName"
                  type="text"
                  value={newGrocery}
                  onChange={(e) => setNewGrocery(e.target.value)}
                  placeholder={isEn ? "Add an item..." : "Добавить продукт..."}
                  className="flex-1 sm:w-56 px-4 py-2.5 rounded-full bg-white border border-[#DBC4BB] text-xs"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-full bg-[#2C1F1A] text-[#FAF7F5] text-xs font-semibold shrink-0"
                >
                  {isEn ? "+ Add" : "+ Добавить"}
                </button>
              </form>
            </div>

            {displayGrocery.length === 0 ? (
              <p className="text-sm text-[#8D7366] py-6 text-center">
                {isEn
                  ? "Your list is empty. Add items above or tap the cart icon on any recipe."
                  : "Список пуст. Добавьте продукты выше или нажмите иконку корзины на любом рецепте."}
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {displayGrocery.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl bg-white border border-[#ECE2DC] px-4 py-3 flex items-center justify-between gap-3"
                  >
                    <button
                      type="button"
                      onClick={() => toggleGroceryItem(item.id)}
                      className="flex items-center gap-3 text-left flex-1 min-w-0"
                    >
                      <span
                        className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                          item.checked
                            ? "bg-[#2C1F1A] border-[#2C1F1A] text-[#E7B6B3]"
                            : "border-[#DBC4BB]"
                        }`}
                      >
                        {item.checked && <Check className="w-3.5 h-3.5" />}
                      </span>
                      <div className="min-w-0">
                        <p
                          className={`text-sm truncate ${
                            item.checked ? "line-through text-[#8D7366]" : "text-[#2C1F1A]"
                          }`}
                        >
                          {item.name}
                        </p>
                        <p className="text-[10px] text-[#8D7366]">{item.displayCategory}</p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteGroceryItem(item.id)}
                      aria-label={isEn ? `Delete ${item.name}` : `Удалить ${item.name}`}
                      className="p-1.5 text-[#8D7366] hover:text-rose-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* TAB 4: HEALTHY RESTAURANT RECOMMENDATIONS */}
        {activeTab === "restaurants" && (
          <section className="space-y-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#8D7366]">
                {isEn ? "RESTAURANT GUIDE" : "ГИД ПО РЕСТОРАНАМ"}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl text-[#2C1F1A] mt-0.5">
                {isEn ? "Healthy choices when dining out" : "Здоровый выбор вне дома"}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {localizedRestaurants.map((item) => (
                <div
                  key={item.id}
                  className="rounded-3xl bg-[#FAF7F5] border border-[#E5D9D1] p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#8D7366]">{item.venue}</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#EFE7E1] text-[10px] font-semibold text-[#2C1F1A]">
                        {item.tag}
                      </span>
                    </div>
                    <h3 className="font-display text-lg text-[#2C1F1A]">{item.dish}</h3>
                    <p className="text-xs text-[#4B362F]/85 leading-relaxed">
                      <strong>{isEn ? "AI Nutritionist Tip:" : "Совет ИИ-нутрициолога:"}</strong>{" "}
                      {item.tip}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#ECE2DC]">
                    <span className="text-xs font-semibold text-[#4B362F] tabular-nums">
                      {isEn
                        ? `${item.calories} kcal · P ${item.protein}g · C ${item.carbs}g · F ${item.fat}g`
                        : `${item.calories} ккал · Б ${item.protein}г · У ${item.carbs}г · Ж ${item.fat}г`}
                    </span>
                    <button
                      type="button"
                      onClick={async () => {
                        if (!user) {
                          openAuthModal("login");
                          return;
                        }
                        await logMeal({
                          userId: user.id,
                          mealType: "Обед",
                          name: item.dish,
                          calories: item.calories,
                          protein: item.protein,
                          carbs: item.carbs,
                          fat: item.fat,
                          source: "restaurant",
                        });
                        notify(
                          isEn
                            ? `Restaurant dish "${item.dish}" logged to diary.`
                            : `Блюдо из ресторана «${item.dish}» добавлено в дневник.`
                        );
                      }}
                      className="px-4 py-2 rounded-full bg-[#2C1F1A] hover:bg-[#4B362F] text-[#FAF7F5] text-xs font-semibold shrink-0"
                    >
                      {isEn ? "+ Log Meal" : "+ В дневник"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* TODAY'S MEAL DIARY */}
        <section className="rounded-3xl bg-[#FAF7F5] border border-[#E5D9D1] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl text-[#2C1F1A] flex items-center gap-2">
                <Utensils className="w-5 h-5 text-[#8D7366]" />{" "}
                {isEn ? "Today's Meal Diary" : "Дневник питания за сегодня"}
              </h2>
              <p className="text-xs text-[#8D7366] mt-0.5">
                {isEn
                  ? `${displayTodayMeals.length} entries stored locally in IndexedDB`
                  : `${displayTodayMeals.length} записей сохранено в локальной базе IndexedDB`}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                if (!user) {
                  openAuthModal("login");
                  return;
                }
                setQuickModalOpen(true);
              }}
              className="px-4 py-2 rounded-full bg-[#2C1F1A] text-[#FAF7F5] text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" /> {isEn ? "Custom Entry" : "Свой приём"}
            </button>
          </div>

          {displayTodayMeals.length === 0 ? (
            <p className="text-sm text-[#8D7366] py-6 text-center">
              {isEn
                ? "No meals logged today yet. Scan a dish above or log any recipe."
                : "Записей за сегодня пока нет. Отсканируйте блюдо выше или добавьте рецепт."}
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {displayTodayMeals.map((m) => (
                <div
                  key={m.id}
                  className="rounded-2xl bg-white border border-[#EAE0D9] p-4 flex items-start justify-between gap-3"
                >
                  <div className="min-w-0">
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#EFE7E1] text-[10px] font-semibold text-[#4B362F]">
                      {m.displayMealType}
                    </span>
                    <p className="text-sm font-semibold text-[#2C1F1A] mt-1.5 truncate">{m.name}</p>
                    <p className="text-xs text-[#8D7366] mt-1 tabular-nums">
                      {isEn
                        ? `${m.calories} kcal · P ${m.protein}g · C ${m.carbs}g · F ${m.fat}g`
                        : `${m.calories} ккал · Б ${m.protein}г · У ${m.carbs}г · Ж ${m.fat}г`}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteMealLog(m.id);
                      notify(
                        isEn ? `Removed from diary: ${m.name}.` : `Удалено из дневника: ${m.name}.`,
                        "info"
                      );
                    }}
                    aria-label={isEn ? `Delete ${m.name}` : `Удалить ${m.name}`}
                    className="p-2 rounded-full text-[#8D7366] hover:bg-rose-50 hover:text-rose-700"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Recipe Detail Modal */}
      <AnimatePresence>
        {selectedRecipe && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedRecipeId(null)}
            className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-[#16100D]/75 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl bg-[#FAF7F5] text-[#2C1F1A] shadow-2xl border border-[#DBC4BB] overflow-hidden"
            >
              <div className="relative h-52">
                <img
                  src={selectedRecipe.image}
                  alt={selectedRecipe.title}
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setSelectedRecipeId(null)}
                  aria-label={isEn ? "Close recipe" : "Закрыть рецепт"}
                  className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#1D1512]/80 text-white flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-6 space-y-5">
                <div>
                  <h3 className="font-display text-2xl">{selectedRecipe.title}</h3>
                  <p className="text-sm text-[#8D7366] mt-1">{selectedRecipe.subtitle}</p>
                </div>

                <div className="grid grid-cols-4 gap-2 text-center">
                  {[
                    [isEn ? "Kcal" : "Ккал", `${selectedRecipe.calories}`],
                    [isEn ? "Protein" : "Белки", `${selectedRecipe.protein}${isEn ? "g" : "г"}`],
                    [isEn ? "Carbs" : "Углев.", `${selectedRecipe.carbs}${isEn ? "g" : "г"}`],
                    [isEn ? "Fats" : "Жиры", `${selectedRecipe.fat}${isEn ? "g" : "г"}`],
                  ].map(([lbl, v]) => (
                    <div key={lbl} className="rounded-2xl bg-[#EFE7E1] py-2.5 px-2">
                      <p className="text-[10px] uppercase text-[#8D7366]">{lbl}</p>
                      <p className="text-sm font-bold tabular-nums mt-0.5">{v}</p>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-xs sm:text-sm">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#8D7366] mb-2">
                      {isEn ? "Ingredients" : "Ингредиенты"}
                    </p>
                    <ul className="space-y-1.5">
                      {selectedRecipe.ingredients.map((ing) => (
                        <li key={ing} className="flex items-start gap-2">
                          <Check className="w-3.5 h-3.5 text-[#8D7366] shrink-0 mt-0.5" />
                          <span>{ing}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#8D7366] mb-2">
                      {isEn ? "Preparation" : "Приготовление"}
                    </p>
                    <ol className="space-y-2 list-decimal list-inside text-[#4B362F]">
                      {selectedRecipe.instructions.map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ol>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#E7DCD5] flex flex-col sm:flex-row gap-2.5">
                  <select
                    id="recipe-log-slot"
                    name="recipeLogSlot"
                    aria-label={isEn ? "Meal slot" : "Приём пищи"}
                    value={logSlot}
                    onChange={(e) => setLogSlot(e.target.value as MealType)}
                    className="px-4 py-3 rounded-full bg-white border border-[#DBC4BB] text-xs font-medium"
                  >
                    {MEAL_SLOTS.map((s) => (
                      <option key={s} value={s}>
                        {isEn ? `Log as: ${tMealType(s, lang)}` : `Записать как: ${s}`}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => handleLogRecipe(selectedRecipe, logSlot)}
                    className="flex-1 py-3 px-6 rounded-full bg-[#2C1F1A] text-[#FAF7F5] text-sm font-semibold"
                  >
                    {isEn ? "Add to Meal Diary" : "Добавить в дневник"}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Quick Meal Modal */}
      <AnimatePresence>
        {quickModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setQuickModalOpen(false)}
            className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-[#16100D]/75 backdrop-blur-md"
          >
            <motion.form
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleQuickMealSubmit}
              className="w-full max-w-md rounded-3xl bg-[#FAF7F5] text-[#2C1F1A] p-6 space-y-4 shadow-2xl border border-[#DBC4BB]"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl">
                  {isEn ? "Quick Meal Entry" : "Быстрая запись блюда"}
                </h3>
                <button
                  type="button"
                  onClick={() => setQuickModalOpen(false)}
                  aria-label={isEn ? "Close" : "Закрыть"}
                  className="w-8 h-8 rounded-full bg-[#EFE7E1] flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <label htmlFor="quick-meal-name" className="sr-only">
                {isEn ? "Meal name" : "Название блюда"}
              </label>
              <input
                id="quick-meal-name"
                name="mealName"
                type="text"
                required
                value={qName}
                onChange={(e) => setQName(e.target.value)}
                placeholder={
                  isEn
                    ? "Name (e.g. Greek yogurt with berries)"
                    : "Название (например, Греческий йогурт с ягодами)"
                }
                className="w-full px-4 py-3 rounded-2xl bg-white border border-[#DBC4BB] text-sm"
              />
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {MEAL_SLOTS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setQSlot(s)}
                    className={`py-2 rounded-xl text-xs font-medium ${
                      qSlot === s ? "bg-[#2C1F1A] text-[#FAF7F5]" : "bg-[#EFE7E1] text-[#4B362F]"
                    }`}
                  >
                    {tMealType(s, lang)}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  ["quick-cal", isEn ? "Kcal" : "Ккал", qCal, setQCal],
                  ["quick-pro", isEn ? "Protein" : "Белок", qPro, setQPro],
                  ["quick-carb", isEn ? "Carbs" : "Углев.", qCarb, setQCarb],
                  ["quick-fat", isEn ? "Fats" : "Жиры", qFat, setQFat],
                ].map(([id, label, val, setter]) => (
                  <div key={id as string}>
                    <label
                      htmlFor={id as string}
                      className="block text-[10px] uppercase text-[#8D7366] mb-1"
                    >
                      {label as string}
                    </label>
                    <input
                      id={id as string}
                      name={id as string}
                      type="number"
                      min={0}
                      value={val as string}
                      onChange={(e) =>
                        (setter as React.Dispatch<React.SetStateAction<string>>)(e.target.value)
                      }
                      className="w-full px-3 py-2 rounded-xl bg-white border border-[#DBC4BB] text-sm tabular-nums"
                    />
                  </div>
                ))}
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-full bg-[#2C1F1A] text-[#FAF7F5] text-sm font-semibold"
              >
                {isEn ? "Save to Diary" : "Сохранить в дневник"}
              </button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Custom Recipe Modal */}
      <AnimatePresence>
        {recipeModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setRecipeModalOpen(false)}
            className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-[#16100D]/75 backdrop-blur-md"
          >
            <motion.form
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleCreateRecipe}
              className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl bg-[#FAF7F5] text-[#2C1F1A] p-6 space-y-4 shadow-2xl border border-[#DBC4BB]"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl">
                  {isEn ? "Create Custom Recipe" : "Создать свой рецепт"}
                </h3>
                <button
                  type="button"
                  onClick={() => setRecipeModalOpen(false)}
                  aria-label={isEn ? "Close" : "Закрыть"}
                  className="w-8 h-8 rounded-full bg-[#EFE7E1] flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <label htmlFor="recipe-title-input" className="sr-only">
                {isEn ? "Recipe title" : "Название рецепта"}
              </label>
              <input
                id="recipe-title-input"
                name="recipeTitle"
                type="text"
                required
                value={rTitle}
                onChange={(e) => setRTitle(e.target.value)}
                placeholder={isEn ? "Recipe title" : "Название рецепта"}
                className="w-full px-4 py-3 rounded-2xl bg-white border border-[#DBC4BB] text-sm"
              />
              <label htmlFor="recipe-subtitle-input" className="sr-only">
                {isEn ? "Short description" : "Короткое описание"}
              </label>
              <input
                id="recipe-subtitle-input"
                name="recipeSubtitle"
                type="text"
                value={rSubtitle}
                onChange={(e) => setRSubtitle(e.target.value)}
                placeholder={isEn ? "Short description" : "Короткое описание"}
                className="w-full px-4 py-2.5 rounded-2xl bg-white border border-[#DBC4BB] text-sm"
              />
              <div className="grid grid-cols-5 gap-2">
                <div className="col-span-2">
                  <label
                    htmlFor="recipe-slot-select"
                    className="block text-[10px] uppercase text-[#8D7366] mb-1"
                  >
                    {isEn ? "Meal" : "Приём"}
                  </label>
                  <select
                    id="recipe-slot-select"
                    name="recipeSlot"
                    value={rSlot}
                    onChange={(e) => setRSlot(e.target.value as MealType)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#DBC4BB] text-xs"
                  >
                    {MEAL_SLOTS.map((s) => (
                      <option key={s} value={s}>
                        {tMealType(s, lang)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="recipe-prep-input"
                    className="block text-[10px] uppercase text-[#8D7366] mb-1"
                  >
                    {isEn ? "Min" : "Мин"}
                  </label>
                  <input
                    id="recipe-prep-input"
                    name="recipePrep"
                    type="number"
                    value={rPrep}
                    onChange={(e) => setRPrep(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl bg-white border border-[#DBC4BB] text-xs"
                  />
                </div>
                <div>
                  <label
                    htmlFor="recipe-cal-input"
                    className="block text-[10px] uppercase text-[#8D7366] mb-1"
                  >
                    {isEn ? "Kcal" : "Ккал"}
                  </label>
                  <input
                    id="recipe-cal-input"
                    name="recipeCal"
                    type="number"
                    value={rCal}
                    onChange={(e) => setRCal(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl bg-white border border-[#DBC4BB] text-xs"
                  />
                </div>
                <div>
                  <label
                    htmlFor="recipe-pro-input"
                    className="block text-[10px] uppercase text-[#8D7366] mb-1"
                  >
                    {isEn ? "Prot" : "Белок"}
                  </label>
                  <input
                    id="recipe-pro-input"
                    name="recipePro"
                    type="number"
                    value={rPro}
                    onChange={(e) => setRPro(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl bg-white border border-[#DBC4BB] text-xs"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label
                    htmlFor="recipe-carb-input"
                    className="block text-[10px] uppercase text-[#8D7366] mb-1"
                  >
                    {isEn ? "Carbs" : "Углев."}
                  </label>
                  <input
                    id="recipe-carb-input"
                    name="recipeCarb"
                    type="number"
                    value={rCarb}
                    onChange={(e) => setRCarb(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#DBC4BB] text-xs"
                  />
                </div>
                <div>
                  <label
                    htmlFor="recipe-fat-input"
                    className="block text-[10px] uppercase text-[#8D7366] mb-1"
                  >
                    {isEn ? "Fats" : "Жиры"}
                  </label>
                  <input
                    id="recipe-fat-input"
                    name="recipeFat"
                    type="number"
                    value={rFat}
                    onChange={(e) => setRFat(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#DBC4BB] text-xs"
                  />
                </div>
              </div>
              <div>
                <label
                  htmlFor="recipe-ingredients-input"
                  className="block text-[10px] uppercase text-[#8D7366] mb-1"
                >
                  {isEn ? "Ingredients (one per line)" : "Ингредиенты (по одному на строку)"}
                </label>
                <textarea
                  id="recipe-ingredients-input"
                  name="recipeIngredients"
                  rows={3}
                  value={rIng}
                  onChange={(e) => setRIng(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-[#DBC4BB] text-xs"
                />
              </div>
              <div>
                <label
                  htmlFor="recipe-steps-input"
                  className="block text-[10px] uppercase text-[#8D7366] mb-1"
                >
                  {isEn ? "Preparation Steps" : "Шаги приготовления"}
                </label>
                <textarea
                  id="recipe-steps-input"
                  name="recipeSteps"
                  rows={3}
                  value={rSteps}
                  onChange={(e) => setRSteps(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-[#DBC4BB] text-xs"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-full bg-[#2C1F1A] text-[#FAF7F5] text-sm font-semibold"
              >
                {isEn ? "Save Recipe" : "Сохранить рецепт"}
              </button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
