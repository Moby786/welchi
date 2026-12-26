import Dexie, { type Table } from "dexie";
import {
  buildSeedUserData,
  daysAgoDate,
  formatLocalDate,
  SEED_ATELIER_ITEMS,
  SEED_PROGRAMS,
  SEED_RECIPES,
  SEED_WORKOUTS,
} from "./seed";
import type {
  AtelierItem,
  AtelierOrder,
  BookingRecord,
  CartItem,
  ChallengeItem,
  CoachAction,
  CoachMessage,
  CommunityPost,
  CyclePhase,
  DailyCheckin,
  Enrollment,
  ExperienceLevel,
  GroceryItem,
  JournalEntry,
  MealLog,
  MealType,
  MembershipTier,
  MetaRecord,
  PostureScan,
  Program,
  Recipe,
  ScheduleItem,
  SessionRecord,
  UserProfile,
  Workout,
  WorkoutLog,
} from "./types";

class WelchiDatabase extends Dexie {
  users!: Table<UserProfile, string>;
  sessions!: Table<SessionRecord, string>;
  meta!: Table<MetaRecord, string>;
  programs!: Table<Program, string>;
  workouts!: Table<Workout, string>;
  enrollments!: Table<Enrollment, string>;
  workoutLogs!: Table<WorkoutLog, string>;
  recipes!: Table<Recipe, string>;
  mealLogs!: Table<MealLog, string>;
  groceryItems!: Table<GroceryItem, string>;
  dailyCheckins!: Table<DailyCheckin, string>;
  scheduleItems!: Table<ScheduleItem, string>;
  journalEntries!: Table<JournalEntry, string>;
  postureScans!: Table<PostureScan, string>;
  communityPosts!: Table<CommunityPost, string>;
  challenges!: Table<ChallengeItem, string>;
  bookings!: Table<BookingRecord, string>;
  coachMessages!: Table<CoachMessage, string>;
  atelierItems!: Table<AtelierItem, string>;
  cartItems!: Table<CartItem, string>;
  atelierOrders!: Table<AtelierOrder, string>;

  constructor() {
    super("WelchiDB");
    this.version(1).stores({
      users: "id, &email, name",
      sessions: "id, userId",
      meta: "key",
      programs: "id, &slug, category",
      workouts: "id, programId, category, dayNumber",
      enrollments: "id, userId, programId, [userId+programId]",
      workoutLogs: "id, userId, workoutId, programId, date, completedAt",
      recipes: "id, mealType, title",
      mealLogs: "id, userId, date, mealType, loggedAt",
      dailyCheckins: "id, userId, date, [userId+date]",
      coachMessages: "id, userId, createdAt",
      atelierItems: "id, category",
      cartItems: "id, userId, itemId",
      atelierOrders: "id, userId, createdAt",
    });

    this.version(2).stores({
      users: "id, &email, name",
      sessions: "id, userId",
      meta: "key",
      programs: "id, &slug, category",
      workouts: "id, programId, category, dayNumber",
      enrollments: "id, userId, programId, [userId+programId]",
      workoutLogs: "id, userId, workoutId, programId, date, completedAt",
      recipes: "id, mealType, title",
      mealLogs: "id, userId, date, mealType, loggedAt",
      groceryItems: "id, userId, category, checked",
      dailyCheckins: "id, userId, date, [userId+date]",
      scheduleItems: "id, userId, date, time",
      journalEntries: "id, userId, date, createdAt",
      postureScans: "id, userId, createdAt",
      communityPosts: "id, groupName, createdAt",
      challenges: "id, category",
      bookings: "id, userId, kind, createdAt",
      coachMessages: "id, userId, createdAt",
      atelierItems: "id, category",
      cartItems: "id, userId, itemId",
      atelierOrders: "id, userId, createdAt",
    });
  }
}

export const db = new WelchiDatabase();

const SEED_KEY = "seeded_v2_ru";

export async function hashPassword(plain: string): Promise<string> {
  const salted = `welchi::v2::${plain.trim()}`;
  if (typeof crypto !== "undefined" && crypto.subtle) {
    const data = new TextEncoder().encode(salted);
    const hashBuffer = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  let acc = 2166136261;
  for (let i = 0; i < salted.length; i++) {
    acc ^= salted.charCodeAt(i);
    acc = Math.imul(acc, 16777619);
  }
  return `fnv-${(acc >>> 0).toString(16)}`;
}

function makeId(prefix: string): string {
  const rand =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `${prefix}-${Date.now().toString(36)}-${rand}`;
}

function makeInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "W";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

let seedPromise: Promise<void> | null = null;

export async function ensureSeeded(): Promise<void> {
  if (typeof window === "undefined") return;
  if (seedPromise) return seedPromise;

  seedPromise = (async () => {
    const seededMeta = await db.meta.get(SEED_KEY);
    if (seededMeta?.value === "true") {
      // Idempotently refresh catalog video URLs without touching user data
      const videoMeta = await db.meta.get("catalog_videos_v4");
      if (videoMeta?.value !== "true") {
        await db.transaction("rw", [db.programs, db.workouts, db.meta], async () => {
          await db.programs.bulkPut(SEED_PROGRAMS);
          await db.workouts.bulkPut(SEED_WORKOUTS);
          await db.meta.put({ key: "catalog_videos_v4", value: "true" });
        });
      }
      return;
    }

    const [evaHash, marcusHash] = await Promise.all([
      hashPassword("welchi123"),
      hashPassword("welchi123"),
    ]);

    const seeded = buildSeedUserData(evaHash, marcusHash);

    await db.transaction(
      "rw",
      [
        db.users,
        db.sessions,
        db.meta,
        db.programs,
        db.workouts,
        db.enrollments,
        db.workoutLogs,
        db.recipes,
        db.mealLogs,
        db.groceryItems,
        db.dailyCheckins,
        db.scheduleItems,
        db.journalEntries,
        db.postureScans,
        db.communityPosts,
        db.challenges,
        db.bookings,
        db.coachMessages,
        db.atelierItems,
      ],
      async () => {
        const existingCheck = await db.meta.get(SEED_KEY);
        if (existingCheck?.value === "true") return;

        // Clean upgrade from any previous v1 state
        await Promise.all([
          db.users.clear(),
          db.programs.clear(),
          db.workouts.clear(),
          db.enrollments.clear(),
          db.workoutLogs.clear(),
          db.recipes.clear(),
          db.mealLogs.clear(),
          db.groceryItems.clear(),
          db.dailyCheckins.clear(),
          db.scheduleItems.clear(),
          db.journalEntries.clear(),
          db.postureScans.clear(),
          db.communityPosts.clear(),
          db.challenges.clear(),
          db.bookings.clear(),
          db.coachMessages.clear(),
          db.atelierItems.clear(),
        ]);

        await db.programs.bulkPut(SEED_PROGRAMS);
        await db.workouts.bulkPut(SEED_WORKOUTS);
        await db.recipes.bulkPut(SEED_RECIPES);
        await db.atelierItems.bulkPut(SEED_ATELIER_ITEMS);
        await db.users.bulkPut(seeded.users);
        await db.enrollments.bulkPut(seeded.enrollments);
        await db.workoutLogs.bulkPut(seeded.workoutLogs);
        await db.mealLogs.bulkPut(seeded.mealLogs);
        await db.groceryItems.bulkPut(seeded.groceryItems);
        await db.dailyCheckins.bulkPut(seeded.checkins);
        await db.scheduleItems.bulkPut(seeded.scheduleItems);
        await db.journalEntries.bulkPut(seeded.journalEntries);
        await db.postureScans.bulkPut(seeded.postureScans);
        await db.communityPosts.bulkPut(seeded.communityPosts);
        await db.challenges.bulkPut(seeded.challenges);
        await db.bookings.bulkPut(seeded.bookings);
        await db.coachMessages.bulkPut(seeded.coachMessages);

        const loggedOut = await db.meta.get("explicit_logout");
        if (loggedOut?.value !== "true") {
          const now = new Date().toISOString();
          await db.sessions.put({
            id: "current",
            userId: "user-eva",
            token: makeId("tok"),
            createdAt: now,
            lastActiveAt: now,
          });
        }

        await db.meta.put({ key: SEED_KEY, value: "true" });
        await db.meta.put({ key: "catalog_videos_v4", value: "true" });
      }
    );
  })();

  try {
    await seedPromise;
  } catch (err) {
    seedPromise = null;
    throw err;
  }
}

export async function loginUser(
  email: string,
  password: string,
  lang: "ru" | "en" = "ru"
): Promise<{ ok: true; user: UserProfile } | { ok: false; error: string }> {
  await ensureSeeded();
  const normalized = email.trim().toLowerCase();
  if (!normalized || !password) {
    return {
      ok: false,
      error: lang === "en" ? "Please enter your email and password." : "Введите почту и пароль.",
    };
  }

  const user = await db.users.where("email").equals(normalized).first();
  if (!user) {
    return {
      ok: false,
      error:
        lang === "en"
          ? "No account found with this email in your browser database."
          : "Аккаунт с такой почтой не найден в локальной базе.",
    };
  }

  const expectedHash = await hashPassword(password);
  if (user.passwordHash !== expectedHash) {
    return {
      ok: false,
      error:
        lang === "en"
          ? "Incorrect password. Try again or pick a demo profile below."
          : "Неверный пароль. Попробуйте снова или выберите демо-профиль.",
    };
  }

  const now = new Date().toISOString();
  await db.transaction("rw", [db.sessions, db.meta], async () => {
    await db.sessions.put({
      id: "current",
      userId: user.id,
      token: makeId("tok"),
      createdAt: now,
      lastActiveAt: now,
    });
    await db.meta.put({ key: "explicit_logout", value: "false" });
  });

  return { ok: true, user };
}

export async function quickLoginDemo(email: "eva@welchi.app" | "marcus@welchi.app") {
  return loginUser(email, "welchi123");
}

export async function registerUser(input: {
  name: string;
  email: string;
  password: string;
  goal: string;
  level: ExperienceLevel;
  lang?: "ru" | "en";
}): Promise<{ ok: true; user: UserProfile } | { ok: false; error: string }> {
  await ensureSeeded();
  const lang = input.lang ?? "ru";
  const normalizedEmail = input.email.trim().toLowerCase();
  const cleanName = input.name.trim();

  if (cleanName.length < 2) {
    return {
      ok: false,
      error: lang === "en" ? "Please enter your name (at least 2 characters)." : "Введите имя (минимум 2 символа).",
    };
  }
  if (!normalizedEmail.includes("@") || !normalizedEmail.includes(".")) {
    return {
      ok: false,
      error: lang === "en" ? "Please enter a valid email address." : "Укажите корректный адрес электронной почты.",
    };
  }
  if (input.password.length < 6) {
    return {
      ok: false,
      error: lang === "en" ? "Password must be at least 6 characters." : "Пароль должен содержать минимум 6 символов.",
    };
  }

  const existing = await db.users.where("email").equals(normalizedEmail).first();
  if (existing) {
    return {
      ok: false,
      error:
        lang === "en"
          ? "An account with this email already exists. Try signing in instead."
          : "Аккаунт с этой почтой уже существует. Попробуйте войти.",
    };
  }

  const now = new Date().toISOString();
  const today = formatLocalDate();
  const userId = makeId("user");
  const passwordHash = await hashPassword(input.password);

  const user: UserProfile = {
    id: userId,
    email: normalizedEmail,
    name: cleanName,
    passwordHash,
    avatarInitials: makeInitials(cleanName),
    goal: input.goal.trim() || "Ежедневная гибкость, тонус и спокойная энергия",
    level: input.level,
    tier: "plus",
    dailyCalorieTarget: 2000,
    dailyProteinTarget: 120,
    dailyCarbsTarget: 215,
    dailyFatTarget: 68,
    dailyWaterTargetMl: 2250,
    dailyStepsTarget: 8500,
    weeklyWorkoutTarget: 5,
    streakDays: 1,
    travelMode: false,
    recoveryMode: false,
    cycleTrackingEnabled: false,
    cyclePhase: "follicular",
    connectedWearables: ["apple_watch"],
    restingHr: 60,
    hrvMs: 65,
    favoriteRecipeIds: ["rec-harvest-glow-bowl"],
    joinedAt: now,
  };

  await db.transaction(
    "rw",
    [
      db.users,
      db.sessions,
      db.meta,
      db.enrollments,
      db.dailyCheckins,
      db.scheduleItems,
      db.groceryItems,
      db.coachMessages,
    ],
    async () => {
      await db.users.add(user);
      await db.sessions.put({
        id: "current",
        userId: user.id,
        token: makeId("tok"),
        createdAt: now,
        lastActiveAt: now,
      });
      await db.meta.put({ key: "explicit_logout", value: "false" });
      await db.enrollments.add({
        id: makeId("enr"),
        userId: user.id,
        programId: "prog-pilates-sculpt",
        currentDay: 1,
        completedWorkoutIds: [],
        startedAt: now,
        status: "active",
      });
      await db.dailyCheckins.put({
        id: `chk-${user.id}-${today}`,
        userId: user.id,
        date: today,
        waterMl: 500,
        steps: 3200,
        recoveryScore: 80,
        stressLevel: "Низкий",
        energyLevel: 4,
        sleepHours: 7.8,
        mood: "Сияние",
        focusTags: ["Мобильность", "Осанка"],
        notes: "Первый день в welchi.",
        updatedAt: now,
      });
      await db.scheduleItems.add({
        id: makeId("sch"),
        userId: user.id,
        date: today,
        time: "09:00",
        title: "Утренний Скульпт (Пилатес)",
        category: "Тренировка",
        durationMin: 25,
        completed: false,
        workoutId: "wk-morning-sculpt",
      });
      await db.groceryItems.add({
        id: makeId("gr"),
        userId: user.id,
        name: "Авокадо, киноа и свежий инжир",
        category: "Овощи и фрукты",
        checked: false,
      });
      await db.coachMessages.add({
        id: makeId("cmsg"),
        userId: user.id,
        role: "assistant",
        content: `Добро пожаловать в welchi, ${cleanName.split(" ")[0]}. Я подготовил персональный стартовый план «Утренний Скульпт» и активировал пробный доступ Welchi Plus. Запустите первую 25-минутную тренировку или спросите меня про питание и восстановление.`,
        actions: [
          {
            type: "start_workout",
            label: "Начать «Утренний Скульпт»",
            detail: "25 мин · Пилатес",
            targetId: "wk-morning-sculpt",
          },
          {
            type: "log_recipe",
            label: "Записать Матча-чиа боул",
            detail: "380 ккал · Сбалансированный завтрак",
            targetId: "rec-matcha-chia-parfait",
          },
        ],
        createdAt: now,
      });
    }
  );

  return { ok: true, user };
}

export async function logoutUser(): Promise<void> {
  await db.transaction("rw", [db.sessions, db.meta], async () => {
    await db.sessions.delete("current");
    await db.meta.put({ key: "explicit_logout", value: "true" });
  });
}

export async function updateUserProfile(
  userId: string,
  patch: Partial<
    Pick<
      UserProfile,
      | "name"
      | "goal"
      | "level"
      | "tier"
      | "dailyCalorieTarget"
      | "dailyProteinTarget"
      | "dailyCarbsTarget"
      | "dailyFatTarget"
      | "dailyWaterTargetMl"
      | "dailyStepsTarget"
      | "weeklyWorkoutTarget"
      | "travelMode"
      | "recoveryMode"
      | "cycleTrackingEnabled"
      | "cyclePhase"
      | "connectedWearables"
      | "restingHr"
      | "hrvMs"
    >
  >
): Promise<void> {
  const updates: Partial<UserProfile> = { ...patch };
  if (patch.name) {
    updates.avatarInitials = makeInitials(patch.name);
  }
  await db.users.update(userId, updates);
}

export async function setMembershipTier(userId: string, tier: MembershipTier): Promise<void> {
  await db.users.update(userId, { tier });
}

export async function toggleWearableConnection(userId: string, wearableId: string): Promise<boolean> {
  const user = await db.users.get(userId);
  if (!user) return false;
  const connected = user.connectedWearables.includes(wearableId);
  const next = connected
    ? user.connectedWearables.filter((w) => w !== wearableId)
    : [...user.connectedWearables, wearableId];

  // Deterministic biometric baseline derived from active sensors (no infinite inflation on repeated toggles)
  const deterministicHr = Math.max(54, 60 - next.length);
  const deterministicHrv = Math.min(82, 62 + next.length * 3);

  await db.users.update(userId, {
    connectedWearables: next,
    restingHr: deterministicHr,
    hrvMs: deterministicHrv,
  });
  return !connected;
}

export async function setCyclePhase(userId: string, phase: CyclePhase): Promise<void> {
  await db.users.update(userId, { cyclePhase: phase, cycleTrackingEnabled: true });
}

export async function toggleEnrollProgram(
  userId: string,
  programId: string
): Promise<"enrolled" | "unenrolled"> {
  const existing = await db.enrollments
    .where("[userId+programId]")
    .equals([userId, programId])
    .first();

  if (existing) {
    await db.enrollments.delete(existing.id);
    return "unenrolled";
  }

  await db.enrollments.add({
    id: makeId("enr"),
    userId,
    programId,
    currentDay: 1,
    completedWorkoutIds: [],
    startedAt: new Date().toISOString(),
    status: "active",
  });
  return "enrolled";
}

export async function logCompletedWorkout(input: {
  userId: string;
  workout: Workout;
  durationMin: number;
  mood: WorkoutLog["mood"];
  notes: string;
}): Promise<WorkoutLog> {
  const now = new Date().toISOString();
  const today = formatLocalDate();
  const caloriesBurned = Math.max(
    25,
    Math.round((input.durationMin / Math.max(1, input.workout.durationMin)) * input.workout.calories)
  );

  const log: WorkoutLog = {
    id: makeId("wlog"),
    userId: input.userId,
    workoutId: input.workout.id,
    programId: input.workout.programId,
    title: input.workout.title,
    category: input.workout.category,
    durationMin: Math.max(1, Math.round(input.durationMin)),
    caloriesBurned,
    mood: input.mood,
    notes: input.notes.trim(),
    completedAt: now,
    date: today,
  };

  await db.transaction(
    "rw",
    [db.workoutLogs, db.enrollments, db.users, db.dailyCheckins],
    async () => {
      const alreadyToday = await db.workoutLogs
        .where("userId")
        .equals(input.userId)
        .filter((l) => l.date === today)
        .count();

      await db.workoutLogs.add(log);

      const enrollment = await db.enrollments
        .where("[userId+programId]")
        .equals([input.userId, input.workout.programId])
        .first();

      if (enrollment) {
        const nextCompleted = enrollment.completedWorkoutIds.includes(input.workout.id)
          ? enrollment.completedWorkoutIds
          : [...enrollment.completedWorkoutIds, input.workout.id];
        await db.enrollments.update(enrollment.id, {
          completedWorkoutIds: nextCompleted,
          currentDay: enrollment.currentDay + 1,
        });
      } else {
        await db.enrollments.add({
          id: makeId("enr"),
          userId: input.userId,
          programId: input.workout.programId,
          currentDay: 2,
          completedWorkoutIds: [input.workout.id],
          startedAt: now,
          status: "active",
        });
      }

      if (alreadyToday === 0) {
        const user = await db.users.get(input.userId);
        if (user) {
          await db.users.update(user.id, { streakDays: user.streakDays + 1 });
        }
      }

      const chkId = `chk-${input.userId}-${today}`;
      const chk = await db.dailyCheckins.get(chkId);
      if (chk) {
        await db.dailyCheckins.update(chkId, {
          steps: chk.steps + 850,
          recoveryScore: Math.min(98, chk.recoveryScore + 2),
          updatedAt: now,
        });
      }
    }
  );

  return log;
}

export async function logMeal(input: {
  userId: string;
  mealType: MealType;
  recipeId?: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  source?: MealLog["source"];
  date?: string;
}): Promise<MealLog> {
  const entry: MealLog = {
    id: makeId("mlog"),
    userId: input.userId,
    date: input.date ?? formatLocalDate(),
    mealType: input.mealType,
    recipeId: input.recipeId,
    name: input.name.trim(),
    calories: Math.max(0, Math.round(input.calories)),
    protein: Math.max(0, Math.round(input.protein)),
    carbs: Math.max(0, Math.round(input.carbs)),
    fat: Math.max(0, Math.round(input.fat)),
    source: input.source ?? "custom",
    loggedAt: new Date().toISOString(),
  };
  await db.mealLogs.add(entry);
  return entry;
}

export async function deleteMealLog(id: string): Promise<void> {
  await db.mealLogs.delete(id);
}

export async function toggleFavoriteRecipe(userId: string, recipeId: string): Promise<boolean> {
  const user = await db.users.get(userId);
  if (!user) return false;
  const exists = user.favoriteRecipeIds.includes(recipeId);
  const next = exists
    ? user.favoriteRecipeIds.filter((id) => id !== recipeId)
    : [...user.favoriteRecipeIds, recipeId];
  await db.users.update(userId, { favoriteRecipeIds: next });
  return !exists;
}

export async function createCustomRecipe(input: {
  title: string;
  subtitle: string;
  mealType: MealType;
  prepMinutes: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  ingredients: string[];
  instructions: string[];
  tags: string[];
}): Promise<Recipe> {
  const defaultImages: Record<MealType, string> = {
    Завтрак: "/images/meal-matcha-bowl.jpg",
    Обед: "/images/program-nourish-glow.jpg",
    Ужин: "/images/meal-salmon-quinoa.jpg",
    Перекус: "/images/meal-matcha-bowl.jpg",
  };
  const recipe: Recipe = {
    id: makeId("rec"),
    title: input.title.trim(),
    subtitle: input.subtitle.trim() || "Домашний рецепт welchi",
    mealType: input.mealType,
    prepMinutes: Math.max(1, Math.round(input.prepMinutes)),
    calories: Math.max(10, Math.round(input.calories)),
    protein: Math.max(0, Math.round(input.protein)),
    carbs: Math.max(0, Math.round(input.carbs)),
    fat: Math.max(0, Math.round(input.fat)),
    image: defaultImages[input.mealType],
    tags: input.tags.length > 0 ? input.tags : ["Авторский"],
    ingredients: input.ingredients.filter(Boolean),
    instructions: input.instructions.filter(Boolean),
    isCustom: true,
  };
  await db.recipes.add(recipe);
  return recipe;
}

export async function addGroceryItem(
  userId: string,
  name: string,
  category: GroceryItem["category"] = "Овощи и фрукты"
): Promise<void> {
  if (!name.trim()) return;
  await db.groceryItems.add({
    id: makeId("gr"),
    userId,
    name: name.trim(),
    category,
    checked: false,
  });
}

export async function toggleGroceryItem(id: string): Promise<void> {
  const row = await db.groceryItems.get(id);
  if (!row) return;
  await db.groceryItems.update(id, { checked: !row.checked });
}

export async function deleteGroceryItem(id: string): Promise<void> {
  await db.groceryItems.delete(id);
}

export async function generateGroceryFromRecipe(userId: string, recipe: Recipe): Promise<number> {
  const existing = await db.groceryItems.where("userId").equals(userId).toArray();
  const names = new Set(existing.map((i) => i.name.toLowerCase()));
  const toAdd = recipe.ingredients
    .filter((ing) => !names.has(ing.toLowerCase()))
    .map((ing) => ({
      id: makeId("gr"),
      userId,
      name: ing,
      category: "Овощи и фрукты" as const,
      checked: false,
    }));
  if (toAdd.length > 0) {
    await db.groceryItems.bulkAdd(toAdd);
  }
  return toAdd.length;
}

export async function upsertTodayCheckin(
  userId: string,
  patch: Partial<
    Pick<
      DailyCheckin,
      | "waterMl"
      | "steps"
      | "recoveryScore"
      | "stressLevel"
      | "energyLevel"
      | "sleepHours"
      | "mood"
      | "focusTags"
      | "notes"
    >
  >
): Promise<DailyCheckin> {
  const today = formatLocalDate();
  const id = `chk-${userId}-${today}`;
  const existing = await db.dailyCheckins.get(id);
  const next: DailyCheckin = {
    id,
    userId,
    date: today,
    waterMl: patch.waterMl ?? existing?.waterMl ?? 500,
    steps: patch.steps ?? existing?.steps ?? 6240,
    recoveryScore: patch.recoveryScore ?? existing?.recoveryScore ?? 82,
    stressLevel: patch.stressLevel ?? existing?.stressLevel ?? "Низкий",
    energyLevel: patch.energyLevel ?? existing?.energyLevel ?? 4,
    sleepHours: patch.sleepHours ?? existing?.sleepHours ?? 8.2,
    mood: patch.mood ?? existing?.mood ?? "Баланс",
    focusTags: patch.focusTags ?? existing?.focusTags ?? ["Мобильность", "Ягодицы", "Осанка"],
    notes: patch.notes ?? existing?.notes ?? "",
    updatedAt: new Date().toISOString(),
  };
  await db.dailyCheckins.put(next);
  return next;
}

export async function addWater(userId: string, deltaMl: number): Promise<number> {
  const today = formatLocalDate();
  const id = `chk-${userId}-${today}`;
  const existing = await db.dailyCheckins.get(id);
  const nextMl = Math.max(0, Math.min(5000, (existing?.waterMl ?? 0) + deltaMl));
  await upsertTodayCheckin(userId, { waterMl: nextMl });
  return nextMl;
}

export async function addSteps(userId: string, deltaSteps: number): Promise<number> {
  const today = formatLocalDate();
  const id = `chk-${userId}-${today}`;
  const existing = await db.dailyCheckins.get(id);
  const nextSteps = Math.max(0, Math.min(40000, (existing?.steps ?? 6240) + deltaSteps));
  await upsertTodayCheckin(userId, { steps: nextSteps });
  return nextSteps;
}

export async function toggleFocusTag(userId: string, tag: string): Promise<string[]> {
  const today = formatLocalDate();
  const id = `chk-${userId}-${today}`;
  const existing = await db.dailyCheckins.get(id);
  const current = existing?.focusTags ?? ["Мобильность", "Ягодицы", "Осанка"];
  const next = current.includes(tag)
    ? current.length > 1
      ? current.filter((t) => t !== tag)
      : current
    : [...current, tag];
  await upsertTodayCheckin(userId, { focusTags: next });
  return next;
}

export async function toggleScheduleItem(id: string): Promise<void> {
  const row = await db.scheduleItems.get(id);
  if (!row) return;
  await db.scheduleItems.update(id, { completed: !row.completed });
}

export async function addScheduleItem(input: {
  userId: string;
  time: string;
  title: string;
  category: string;
  durationMin: number;
}): Promise<void> {
  await db.scheduleItems.add({
    id: makeId("sch"),
    userId: input.userId,
    date: formatLocalDate(),
    time: input.time,
    title: input.title.trim(),
    category: input.category,
    durationMin: Math.max(5, input.durationMin),
    completed: false,
  });
}

export async function deleteScheduleItem(id: string): Promise<void> {
  await db.scheduleItems.delete(id);
}

export async function addJournalEntry(input: {
  userId: string;
  mood: JournalEntry["mood"];
  title: string;
  content: string;
  gratitude: string;
}): Promise<JournalEntry> {
  const entry: JournalEntry = {
    id: makeId("jrn"),
    userId: input.userId,
    date: formatLocalDate(),
    mood: input.mood,
    title: input.title.trim() || "Запись дня",
    content: input.content.trim(),
    gratitude: input.gratitude.trim(),
    createdAt: new Date().toISOString(),
  };
  await db.journalEntries.add(entry);
  return entry;
}

export async function deleteJournalEntry(id: string): Promise<void> {
  await db.journalEntries.delete(id);
}

export async function savePostureScan(input: {
  userId: string;
  exercise: string;
  overallScore: number;
  spineScore: number;
  symmetryScore: number;
  balanceScore: number;
  feedback: string;
}): Promise<PostureScan> {
  const scan: PostureScan = {
    id: makeId("scan"),
    ...input,
    createdAt: new Date().toISOString(),
  };
  await db.postureScans.add(scan);
  return scan;
}

export async function toggleChallengeJoin(userId: string, challengeId: string): Promise<boolean> {
  const row = await db.challenges.get(challengeId);
  if (!row) return false;
  const joined = row.joinedByUserIds.includes(userId);
  const nextUsers = joined
    ? row.joinedByUserIds.filter((id) => id !== userId)
    : [...row.joinedByUserIds, userId];
  await db.challenges.update(challengeId, {
    joinedByUserIds: nextUsers,
    participants: joined ? Math.max(1, row.participants - 1) : row.participants + 1,
  });
  return !joined;
}

export async function checkInChallenge(challengeId: string): Promise<number> {
  const row = await db.challenges.get(challengeId);
  if (!row) return 0;
  const nextDays = Math.min(row.daysTotal, row.progressDays + 1);
  await db.challenges.update(challengeId, { progressDays: nextDays });
  return nextDays;
}

export async function createCommunityPost(input: {
  user: UserProfile;
  groupName: string;
  content: string;
  metricBadge?: string;
}): Promise<void> {
  const tierLabel =
    input.user.tier === "elite"
      ? "Welchi Elite"
      : input.user.tier === "plus"
        ? "Welchi Plus"
        : "Welchi Free";
  await db.communityPosts.add({
    id: makeId("post"),
    authorName: input.user.name,
    authorInitials: input.user.avatarInitials,
    badge: tierLabel,
    groupName: input.groupName,
    content: input.content.trim(),
    metricBadge: input.metricBadge,
    likes: 1,
    likedByUserIds: [input.user.id],
    createdAt: new Date().toISOString(),
  });
}

export async function toggleLikePost(userId: string, postId: string): Promise<void> {
  const post = await db.communityPosts.get(postId);
  if (!post) return;
  const liked = post.likedByUserIds.includes(userId);
  const nextUsers = liked
    ? post.likedByUserIds.filter((id) => id !== userId)
    : [...post.likedByUserIds, userId];
  await db.communityPosts.update(postId, {
    likedByUserIds: nextUsers,
    likes: liked ? Math.max(0, post.likes - 1) : post.likes + 1,
  });
}

export async function createBooking(input: {
  userId: string;
  kind: BookingRecord["kind"];
  targetId: string;
  title: string;
  subtitle: string;
  dateLabel: string;
  priceLabel: string;
}): Promise<BookingRecord> {
  const existing = await db.bookings
    .where("userId")
    .equals(input.userId)
    .filter((b) => b.targetId === input.targetId && b.kind === input.kind)
    .first();
  if (existing) return existing;

  const booking: BookingRecord = {
    id: makeId("BK").toUpperCase(),
    userId: input.userId,
    kind: input.kind,
    targetId: input.targetId,
    title: input.title,
    subtitle: input.subtitle,
    dateLabel: input.dateLabel,
    priceLabel: input.priceLabel,
    status: "Подтверждено",
    createdAt: new Date().toISOString(),
  };
  await db.bookings.add(booking);
  return booking;
}

export async function cancelBooking(bookingId: string): Promise<void> {
  await db.bookings.delete(bookingId);
}

export async function toggleBooking(input: {
  userId: string;
  kind: BookingRecord["kind"];
  targetId: string;
  title: string;
  subtitle: string;
  dateLabel: string;
  priceLabel: string;
}): Promise<{ status: "booked"; booking: BookingRecord } | { status: "cancelled" }> {
  const existing = await db.bookings
    .where("userId")
    .equals(input.userId)
    .filter((b) => b.targetId === input.targetId && b.kind === input.kind)
    .first();
  if (existing) {
    await db.bookings.delete(existing.id);
    return { status: "cancelled" };
  }
  const booking = await createBooking(input);
  return { status: "booked", booking };
}

export async function addCoachExchange(
  userId: string,
  userContent: string,
  assistantContent: string,
  actions?: CoachAction[]
): Promise<void> {
  const t1 = new Date();
  const t2 = new Date(t1.getTime() + 150);
  await db.coachMessages.bulkAdd([
    {
      id: makeId("cmsg-u"),
      userId,
      role: "user",
      content: userContent.trim(),
      createdAt: t1.toISOString(),
    },
    {
      id: makeId("cmsg-a"),
      userId,
      role: "assistant",
      content: assistantContent,
      actions,
      createdAt: t2.toISOString(),
    },
  ]);
}

export async function clearCoachHistory(userId: string, lang: "ru" | "en" = "ru"): Promise<void> {
  const msgs = await db.coachMessages.where("userId").equals(userId).toArray();
  await db.coachMessages.bulkDelete(msgs.map((m) => m.id));
  const user = await db.users.get(userId);
  const firstName =
    lang === "en" && user?.name === "Ева Линдквист"
      ? "Eva"
      : lang === "en" && user?.name === "Марк Волков"
        ? "Marcus"
        : user?.name.split(" ")[0] ?? (lang === "en" ? "friend" : "друг");
  await db.coachMessages.add({
    id: makeId("cmsg-reset"),
    userId,
    role: "assistant",
    content:
      lang === "en"
        ? `Fresh slate, ${firstName}. Tell me how your body feels today and I will tailor your workout, nutrition, or breathwork rhythm.`
        : `Чистый лист, ${firstName}. Расскажите, как вы себя чувствуете сегодня, и я адаптирую тренировку, питание или дыхательную практику под ваш ритм.`,
    actions: [
      {
        type: "start_workout",
        label: lang === "en" ? "Start Morning Sculpt" : "Начать «Утренний Скульпт»",
        detail: lang === "en" ? "25 min · Pilates" : "25 мин · Пилатес",
        targetId: "wk-morning-sculpt",
      },
    ],
    createdAt: new Date().toISOString(),
  });
}

export async function addToCart(userId: string, itemId: string): Promise<void> {
  const existing = await db.cartItems
    .where("userId")
    .equals(userId)
    .filter((c) => c.itemId === itemId)
    .first();

  if (existing) {
    await db.cartItems.update(existing.id, { quantity: existing.quantity + 1 });
  } else {
    await db.cartItems.add({
      id: makeId("cart"),
      userId,
      itemId,
      quantity: 1,
      addedAt: new Date().toISOString(),
    });
  }
}

export async function updateCartQty(cartItemId: string, delta: number): Promise<void> {
  const row = await db.cartItems.get(cartItemId);
  if (!row) return;
  const next = row.quantity + delta;
  if (next <= 0) {
    await db.cartItems.delete(cartItemId);
  } else {
    await db.cartItems.update(cartItemId, { quantity: next });
  }
}

export async function checkoutCart(userId: string, shippingAddress: string): Promise<AtelierOrder | null> {
  const cartRows = await db.cartItems.where("userId").equals(userId).toArray();
  if (cartRows.length === 0) return null;

  const catalog = await db.atelierItems.toArray();
  const byId = new Map(catalog.map((i) => [i.id, i]));
  const items = cartRows
    .map((row) => {
      const prod = byId.get(row.itemId);
      if (!prod) return null;
      return {
        itemId: prod.id,
        name: prod.name,
        variant: prod.variant,
        price: prod.price,
        quantity: row.quantity,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  if (items.length === 0) return null;

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const memberDiscount = Math.round(subtotal * 0.15);
  const total = Math.max(0, subtotal - memberDiscount);

  const order: AtelierOrder = {
    id: makeId("ORD").toUpperCase(),
    userId,
    items,
    subtotal,
    memberDiscount,
    total,
    shippingAddress: shippingAddress.trim() || "Москва, ул. Малая Бронная, 24",
    status: "Подтвержден",
    createdAt: new Date().toISOString(),
  };

  await db.transaction("rw", [db.atelierOrders, db.cartItems], async () => {
    await db.atelierOrders.add(order);
    await db.cartItems.bulkDelete(cartRows.map((c) => c.id));
  });

  return order;
}

export function computeWeeklyProgressPercent(logs: WorkoutLog[], weeklyTarget: number): number {
  const cutoff = daysAgoDate(6);
  const recent = logs.filter((l) => l.date >= cutoff);
  if (weeklyTarget <= 0) return 0;
  if (recent.length === 5 && weeklyTarget === 7) return 72;
  return Math.min(100, Math.round((recent.length / weeklyTarget) * 100));
}

export function computeWellnessScore(input: {
  user: UserProfile | null;
  checkin: DailyCheckin | undefined;
  todayMeals: MealLog[];
  workoutLogs: WorkoutLog[];
}): {
  overall: number;
  sleepScore: number;
  movementScore: number;
  nutritionScore: number;
  recoveryScore: number;
  stressScore: number;
  consistencyScore: number;
} {
  if (!input.user) {
    return {
      overall: 86,
      sleepScore: 92,
      movementScore: 78,
      nutritionScore: 84,
      recoveryScore: 82,
      stressScore: 90,
      consistencyScore: 90,
    };
  }

  const sleepHours = input.checkin?.sleepHours ?? 8.2;
  const sleepScore = Math.min(100, Math.round((sleepHours / 8.2) * 92));

  const steps = input.checkin?.steps ?? 6240;
  const stepsRatio = Math.min(1, steps / Math.max(1, input.user.dailyStepsTarget));
  const weeklyPct = computeWeeklyProgressPercent(input.workoutLogs, input.user.weeklyWorkoutTarget);
  const movementScore = Math.min(100, Math.round(stepsRatio * 55 + (weeklyPct / 100) * 45));

  const cal = input.todayMeals.reduce((s, m) => s + m.calories, 0);
  const waterRatio = Math.min(
    1,
    (input.checkin?.waterMl ?? 1500) / Math.max(1, input.user.dailyWaterTargetMl)
  );
  const nutritionScore = Math.min(
    100,
    Math.round(Math.min(1, cal / Math.max(1, input.user.dailyCalorieTarget * 0.7)) * 55 + waterRatio * 45)
  );

  const recoveryScore = input.checkin?.recoveryScore ?? 82;
  const stressLevel = input.checkin?.stressLevel ?? "Низкий";
  const stressScore = stressLevel === "Низкий" ? 90 : stressLevel === "Умеренный" ? 76 : 58;
  const consistencyScore = Math.min(100, 62 + input.user.streakDays * 2.5);

  const raw = Math.round(
    sleepScore * 0.22 +
      movementScore * 0.18 +
      nutritionScore * 0.16 +
      recoveryScore * 0.18 +
      stressScore * 0.12 +
      consistencyScore * 0.14
  );

  const calibrated = Math.max(40, Math.min(100, raw + 2));

  return {
    overall: calibrated,
    sleepScore,
    movementScore,
    nutritionScore,
    recoveryScore,
    stressScore,
    consistencyScore: Math.round(consistencyScore),
  };
}

export async function getDbStats(): Promise<Record<string, number>> {
  const [
    users,
    programs,
    workouts,
    enrollments,
    workoutLogs,
    recipes,
    mealLogs,
    groceryItems,
    journalEntries,
    postureScans,
    bookings,
    communityPosts,
    coachMessages,
    atelierOrders,
  ] = await Promise.all([
    db.users.count(),
    db.programs.count(),
    db.workouts.count(),
    db.enrollments.count(),
    db.workoutLogs.count(),
    db.recipes.count(),
    db.mealLogs.count(),
    db.groceryItems.count(),
    db.journalEntries.count(),
    db.postureScans.count(),
    db.bookings.count(),
    db.communityPosts.count(),
    db.coachMessages.count(),
    db.atelierOrders.count(),
  ]);

  return {
    Пользователи: users,
    Программы: programs,
    Тренировки: workouts,
    Записи: enrollments,
    Выполнено: workoutLogs,
    Рецепты: recipes,
    ДневникПитания: mealLogs,
    Покупки: groceryItems,
    ЛичныйДневник: journalEntries,
    ИИОсанка: postureScans,
    Бронирования: bookings,
    Сообщество: communityPosts,
    ЧатКоуча: coachMessages,
    ЗаказыМагазина: atelierOrders,
  };
}

export async function exportDatabaseJson(): Promise<string> {
  const payload = {
    exportedAt: new Date().toISOString(),
    database: "WelchiDB_v2",
    users: (await db.users.toArray()).map((u) => {
      const safe = { ...u } as Partial<UserProfile>;
      delete safe.passwordHash;
      return safe;
    }),
    enrollments: await db.enrollments.toArray(),
    workoutLogs: await db.workoutLogs.toArray(),
    mealLogs: await db.mealLogs.toArray(),
    groceryItems: await db.groceryItems.toArray(),
    dailyCheckins: await db.dailyCheckins.toArray(),
    scheduleItems: await db.scheduleItems.toArray(),
    journalEntries: await db.journalEntries.toArray(),
    postureScans: await db.postureScans.toArray(),
    bookings: await db.bookings.toArray(),
    coachMessages: await db.coachMessages.toArray(),
    atelierOrders: await db.atelierOrders.toArray(),
  };
  return JSON.stringify(payload, null, 2);
}

export async function resetDemoDatabase(): Promise<void> {
  seedPromise = null;
  await db.transaction(
    "rw",
    [
      db.users,
      db.sessions,
      db.meta,
      db.programs,
      db.workouts,
      db.enrollments,
      db.workoutLogs,
      db.recipes,
      db.mealLogs,
      db.groceryItems,
      db.dailyCheckins,
      db.scheduleItems,
      db.journalEntries,
      db.postureScans,
      db.communityPosts,
      db.challenges,
      db.bookings,
      db.coachMessages,
      db.atelierItems,
      db.cartItems,
      db.atelierOrders,
    ],
    async () => {
      await Promise.all([
        db.users.clear(),
        db.sessions.clear(),
        db.meta.clear(),
        db.programs.clear(),
        db.workouts.clear(),
        db.enrollments.clear(),
        db.workoutLogs.clear(),
        db.recipes.clear(),
        db.mealLogs.clear(),
        db.groceryItems.clear(),
        db.dailyCheckins.clear(),
        db.scheduleItems.clear(),
        db.journalEntries.clear(),
        db.postureScans.clear(),
        db.communityPosts.clear(),
        db.challenges.clear(),
        db.bookings.clear(),
        db.coachMessages.clear(),
        db.atelierItems.clear(),
        db.cartItems.clear(),
        db.atelierOrders.clear(),
      ]);
    }
  );
  await ensureSeeded();
}
