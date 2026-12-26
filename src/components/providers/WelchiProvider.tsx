"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Info, AlertCircle, X } from "lucide-react";
import {
  computeWeeklyProgressPercent,
  computeWellnessScore,
  db,
  ensureSeeded,
} from "@/lib/db";
import { formatLocalDate } from "@/lib/db/seed";
import type { Lang } from "@/lib/i18n";
import type {
  AtelierItem,
  AtelierOrder,
  BookingRecord,
  CartItem,
  ChallengeItem,
  CoachMessage,
  CommunityPost,
  DailyCheckin,
  Enrollment,
  GroceryItem,
  JournalEntry,
  MealLog,
  PostureScan,
  Program,
  Recipe,
  ScheduleItem,
  SessionRecord,
  UserProfile,
  Workout,
  WorkoutLog,
} from "@/lib/db/types";

interface ToastItem {
  id: string;
  message: string;
  tone: "success" | "info" | "error";
}

interface WelchiContextValue {
  isReady: boolean;
  lang: Lang;
  setLang: (lang: Lang) => void;
  session: SessionRecord | null;
  user: UserProfile | null;
  programs: Program[];
  workouts: Workout[];
  recipes: Recipe[];
  atelierItems: AtelierItem[];
  enrollments: Enrollment[];
  workoutLogs: WorkoutLog[];
  todayMeals: MealLog[];
  allMealLogs: MealLog[];
  groceryItems: GroceryItem[];
  todayCheckin: DailyCheckin | undefined;
  scheduleItems: ScheduleItem[];
  journalEntries: JournalEntry[];
  postureScans: PostureScan[];
  communityPosts: CommunityPost[];
  challenges: ChallengeItem[];
  bookings: BookingRecord[];
  coachMessages: CoachMessage[];
  cartItems: CartItem[];
  cartCount: number;
  orders: AtelierOrder[];
  weeklyProgressPct: number;
  wellnessScore: ReturnType<typeof computeWellnessScore>;
  authModalOpen: boolean;
  authModalMode: "login" | "register";
  activeWorkoutId: string | null;
  postureModalOpen: boolean;
  downloadModalOpen: boolean;
  cartDrawerOpen: boolean;
  openAuthModal: (mode?: "login" | "register") => void;
  closeAuthModal: () => void;
  openWorkoutPlayer: (workoutId: string) => void;
  closeWorkoutPlayer: () => void;
  openPostureModal: () => void;
  closePostureModal: () => void;
  openDownloadModal: () => void;
  closeDownloadModal: () => void;
  openCartDrawer: () => void;
  closeCartDrawer: () => void;
  notify: (message: string, tone?: "success" | "info" | "error") => void;
}

const WelchiContext = createContext<WelchiContextValue | null>(null);

export function WelchiProvider({ children }: { children: React.ReactNode }) {
  const [isReady, setIsReady] = useState(false);
  const [today, setToday] = useState("");
  const [lang, setLangState] = useState<Lang>("ru");
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<"login" | "register">("login");
  const [activeWorkoutId, setActiveWorkoutId] = useState<string | null>(null);
  const [postureModalOpen, setPostureModalOpen] = useState(false);
  const [downloadModalOpen, setDownloadModalOpen] = useState(false);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    let active = true;
    ensureSeeded()
      .then(async () => {
        const savedLang = await db.meta.get("ui_lang");
        if (active) {
          if (savedLang?.value === "en" || savedLang?.value === "ru") {
            setLangState(savedLang.value);
          }
          setToday(formatLocalDate());
          setIsReady(true);
        }
      })
      .catch((err) => {
        console.error("Failed to seed WelchiDB:", err);
        if (active) {
          setToday(formatLocalDate());
          setIsReady(true);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = lang;
      document.documentElement.setAttribute("translate", "no");
      document.documentElement.classList.add("notranslate");
      document.title =
        lang === "en"
          ? "welchi | Personal Wellness Platform"
          : "welchi | Персональная платформа благополучия";
    }
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    if (typeof document !== "undefined") {
      document.documentElement.lang = next;
      document.documentElement.setAttribute("translate", "no");
      document.documentElement.classList.add("notranslate");
    }
    db.meta.put({ key: "ui_lang", value: next }).catch(() => {});
  }, []);

  const notify = useCallback((message: string, tone: "success" | "info" | "error" = "success") => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const liveData = useLiveQuery(async () => {
    if (!isReady || !today) return null;
    const [session, programs, workouts, recipes, atelierItems, communityPosts, challenges] =
      await Promise.all([
        db.sessions.get("current"),
        db.programs.toArray(),
        db.workouts.toArray(),
        db.recipes.toArray(),
        db.atelierItems.toArray(),
        db.communityPosts.orderBy("createdAt").reverse().toArray(),
        db.challenges.toArray(),
      ]);

    const user = session ? (await db.users.get(session.userId)) ?? null : null;

    if (!user) {
      return {
        session: null,
        user: null,
        programs,
        workouts,
        recipes,
        atelierItems,
        communityPosts,
        challenges,
        enrollments: [] as Enrollment[],
        workoutLogs: [] as WorkoutLog[],
        allMealLogs: [] as MealLog[],
        todayMeals: [] as MealLog[],
        groceryItems: [] as GroceryItem[],
        todayCheckin: undefined as DailyCheckin | undefined,
        scheduleItems: [] as ScheduleItem[],
        journalEntries: [] as JournalEntry[],
        postureScans: [] as PostureScan[],
        bookings: [] as BookingRecord[],
        coachMessages: [] as CoachMessage[],
        cartItems: [] as CartItem[],
        orders: [] as AtelierOrder[],
      };
    }

    const [
      enrollments,
      workoutLogs,
      allMealLogs,
      groceryItems,
      todayCheckin,
      scheduleItems,
      journalEntries,
      postureScans,
      bookings,
      coachMessages,
      cartItems,
      orders,
    ] = await Promise.all([
      db.enrollments.where("userId").equals(user.id).toArray(),
      db.workoutLogs.where("userId").equals(user.id).reverse().sortBy("completedAt"),
      db.mealLogs.where("userId").equals(user.id).reverse().sortBy("loggedAt"),
      db.groceryItems.where("userId").equals(user.id).toArray(),
      db.dailyCheckins.get(`chk-${user.id}-${today}`),
      db.scheduleItems.where("userId").equals(user.id).sortBy("time"),
      db.journalEntries.where("userId").equals(user.id).reverse().sortBy("createdAt"),
      db.postureScans.where("userId").equals(user.id).reverse().sortBy("createdAt"),
      db.bookings.where("userId").equals(user.id).reverse().sortBy("createdAt"),
      db.coachMessages.where("userId").equals(user.id).sortBy("createdAt"),
      db.cartItems.where("userId").equals(user.id).toArray(),
      db.atelierOrders.where("userId").equals(user.id).reverse().sortBy("createdAt"),
    ]);

    const todayMeals = allMealLogs.filter((m) => m.date === today);

    return {
      session: session ?? null,
      user,
      programs,
      workouts,
      recipes,
      atelierItems,
      communityPosts,
      challenges,
      enrollments,
      workoutLogs,
      allMealLogs,
      todayMeals,
      groceryItems,
      todayCheckin,
      scheduleItems,
      journalEntries,
      postureScans,
      bookings,
      coachMessages,
      cartItems,
      orders,
    };
  }, [isReady, today]);

  const openAuthModal = useCallback((mode: "login" | "register" = "login") => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => setAuthModalOpen(false), []);
  const openWorkoutPlayer = useCallback((workoutId: string) => setActiveWorkoutId(workoutId), []);
  const closeWorkoutPlayer = useCallback(() => setActiveWorkoutId(null), []);
  const openPostureModal = useCallback(() => setPostureModalOpen(true), []);
  const closePostureModal = useCallback(() => setPostureModalOpen(false), []);
  const openDownloadModal = useCallback(() => setDownloadModalOpen(true), []);
  const closeDownloadModal = useCallback(() => setDownloadModalOpen(false), []);
  const openCartDrawer = useCallback(() => setCartDrawerOpen(true), []);
  const closeCartDrawer = useCallback(() => setCartDrawerOpen(false), []);

  const value = useMemo<WelchiContextValue>(() => {
    const user = liveData?.user ?? null;
    const workoutLogs = liveData?.workoutLogs ?? [];
    const todayMeals = liveData?.todayMeals ?? [];
    const todayCheckin = liveData?.todayCheckin;
    const cartItems = liveData?.cartItems ?? [];

    const weeklyProgressPct = user
      ? computeWeeklyProgressPercent(workoutLogs, user.weeklyWorkoutTarget)
      : 72;

    const wellnessScore = computeWellnessScore({
      user,
      checkin: todayCheckin,
      todayMeals,
      workoutLogs,
    });

    return {
      isReady: isReady && liveData !== undefined,
      lang,
      setLang,
      session: liveData?.session ?? null,
      user,
      programs: liveData?.programs ?? [],
      workouts: liveData?.workouts ?? [],
      recipes: liveData?.recipes ?? [],
      atelierItems: liveData?.atelierItems ?? [],
      enrollments: liveData?.enrollments ?? [],
      workoutLogs,
      todayMeals,
      allMealLogs: liveData?.allMealLogs ?? [],
      groceryItems: liveData?.groceryItems ?? [],
      todayCheckin,
      scheduleItems: liveData?.scheduleItems ?? [],
      journalEntries: liveData?.journalEntries ?? [],
      postureScans: liveData?.postureScans ?? [],
      communityPosts: liveData?.communityPosts ?? [],
      challenges: liveData?.challenges ?? [],
      bookings: liveData?.bookings ?? [],
      coachMessages: liveData?.coachMessages ?? [],
      cartItems,
      cartCount: cartItems.reduce((sum, c) => sum + c.quantity, 0),
      orders: liveData?.orders ?? [],
      weeklyProgressPct,
      wellnessScore,
      authModalOpen,
      authModalMode,
      activeWorkoutId,
      postureModalOpen,
      downloadModalOpen,
      cartDrawerOpen,
      openAuthModal,
      closeAuthModal,
      openWorkoutPlayer,
      closeWorkoutPlayer,
      openPostureModal,
      closePostureModal,
      openDownloadModal,
      closeDownloadModal,
      openCartDrawer,
      closeCartDrawer,
      notify,
    };
  }, [
    isReady,
    lang,
    setLang,
    liveData,
    authModalOpen,
    authModalMode,
    activeWorkoutId,
    postureModalOpen,
    downloadModalOpen,
    cartDrawerOpen,
    openAuthModal,
    closeAuthModal,
    openWorkoutPlayer,
    closeWorkoutPlayer,
    openPostureModal,
    closePostureModal,
    openDownloadModal,
    closeDownloadModal,
    openCartDrawer,
    closeCartDrawer,
    notify,
  ]);

  return (
    <WelchiContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        className="fixed top-20 right-4 z-[95] flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2rem)] pointer-events-none"
      >
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: -12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.95 }}
              transition={{ duration: 0.22 }}
              className="pointer-events-auto flex items-center gap-3 rounded-2xl bg-[#2C1F1A]/95 text-[#FAF7F5] px-4 py-3 shadow-2xl border border-[#DBC4BB]/25 backdrop-blur-md"
            >
              {toast.tone === "success" && (
                <CheckCircle2 className="w-4 h-4 text-[#E7B6B3] shrink-0" />
              )}
              {toast.tone === "info" && <Info className="w-4 h-4 text-[#DBC4BB] shrink-0" />}
              {toast.tone === "error" && <AlertCircle className="w-4 h-4 text-rose-300 shrink-0" />}
              <span className="text-sm leading-snug flex-1">{toast.message}</span>
              <button
                type="button"
                onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
                className="p-1 text-[#DBC4BB]/70 hover:text-white transition-colors"
                aria-label={lang === "en" ? "Dismiss notification" : "Закрыть уведомление"}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </WelchiContext.Provider>
  );
}

export function useWelchi() {
  const ctx = useContext(WelchiContext);
  if (!ctx) throw new Error("useWelchi must be used inside WelchiProvider");
  return ctx;
}
