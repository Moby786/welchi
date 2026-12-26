export type ProgramCategory =
  | "Пилатес и йога"
  | "Силовые"
  | "Гибкость"
  | "Осанка"
  | "Дом и отель"
  | "Восстановление";

export type ExperienceLevel = "Начинающий" | "Средний" | "Любой уровень";

export type MealType = "Завтрак" | "Обед" | "Ужин" | "Перекус";

export type MembershipTier = "free" | "plus" | "elite";

export type CyclePhase = "menstrual" | "follicular" | "ovulation" | "luteal";

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  avatarInitials: string;
  goal: string;
  level: ExperienceLevel;
  tier: MembershipTier;
  dailyCalorieTarget: number;
  dailyProteinTarget: number;
  dailyCarbsTarget: number;
  dailyFatTarget: number;
  dailyWaterTargetMl: number;
  dailyStepsTarget: number;
  weeklyWorkoutTarget: number;
  streakDays: number;
  travelMode: boolean;
  recoveryMode: boolean;
  cycleTrackingEnabled: boolean;
  cyclePhase: CyclePhase;
  connectedWearables: string[];
  restingHr: number;
  hrvMs: number;
  favoriteRecipeIds: string[];
  joinedAt: string;
  isDemo?: boolean;
}

export interface SessionRecord {
  id: "current";
  userId: string;
  token: string;
  createdAt: string;
  lastActiveAt: string;
}

export interface MetaRecord {
  key: string;
  value: string;
}

export interface WorkoutStep {
  id: string;
  name: string;
  durationSec: number;
  targetArea: string;
  cue: string;
  breathCue: string;
}

export interface Workout {
  id: string;
  programId: string;
  dayNumber: number;
  title: string;
  subtitle: string;
  category: ProgramCategory;
  durationMin: number;
  calories: number;
  level: ExperienceLevel;
  coachName: string;
  coverImage: string;
  videoUrl: string;
  focusTags: string[];
  equipment: string;
  isTravelFriendly?: boolean;
  isRecoveryFriendly?: boolean;
  steps: WorkoutStep[];
}

export interface Program {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category: ProgramCategory;
  durationDays: number;
  level: ExperienceLevel;
  coachName: string;
  coachRole: string;
  rating: number;
  enrolledCount: number;
  coverImage: string;
  previewVideoUrl: string;
  description: string;
  highlights: string[];
  focusTags: string[];
}

export interface Enrollment {
  id: string;
  userId: string;
  programId: string;
  currentDay: number;
  completedWorkoutIds: string[];
  startedAt: string;
  status: "active" | "completed";
}

export interface WorkoutLog {
  id: string;
  userId: string;
  workoutId: string;
  programId: string;
  title: string;
  category: ProgramCategory;
  durationMin: number;
  caloriesBurned: number;
  mood: "Энергия" | "Спокойствие" | "Сила" | "Восстановление";
  notes: string;
  completedAt: string;
  date: string;
}

export interface Recipe {
  id: string;
  title: string;
  subtitle: string;
  mealType: MealType;
  prepMinutes: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  image: string;
  tags: string[];
  ingredients: string[];
  instructions: string[];
  isCustom?: boolean;
}

export interface MealLog {
  id: string;
  userId: string;
  date: string;
  mealType: MealType;
  recipeId?: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  source?: "recipe" | "scanner" | "restaurant" | "custom";
  loggedAt: string;
}

export interface GroceryItem {
  id: string;
  userId: string;
  name: string;
  category: "Овощи и фрукты" | "Белок" | "Крупы и орехи" | "Напитки и суперфуды";
  checked: boolean;
}

export interface DailyCheckin {
  id: string;
  userId: string;
  date: string;
  waterMl: number;
  steps: number;
  recoveryScore: number;
  stressLevel: "Низкий" | "Умеренный" | "Повышенный";
  energyLevel: number;
  sleepHours: number;
  mood: "Сияние" | "Баланс" | "Спокойствие" | "Усталость";
  focusTags: string[];
  notes: string;
  updatedAt: string;
}

export interface ScheduleItem {
  id: string;
  userId: string;
  date: string;
  time: string;
  title: string;
  category: string;
  durationMin: number;
  completed: boolean;
  workoutId?: string;
}

export interface JournalEntry {
  id: string;
  userId: string;
  date: string;
  mood: "Сияние" | "Баланс" | "Спокойствие" | "Усталость";
  title: string;
  content: string;
  gratitude: string;
  createdAt: string;
}

export interface PostureScan {
  id: string;
  userId: string;
  exercise: string;
  overallScore: number;
  spineScore: number;
  symmetryScore: number;
  balanceScore: number;
  feedback: string;
  createdAt: string;
}

export interface CommunityPost {
  id: string;
  authorName: string;
  authorInitials: string;
  badge: string;
  groupName: string;
  content: string;
  metricBadge?: string;
  likes: number;
  likedByUserIds: string[];
  createdAt: string;
}

export interface ChallengeItem {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  participants: number;
  daysTotal: number;
  progressDays: number;
  joinedByUserIds: string[];
  rewardBadge: string;
}

export interface BookingRecord {
  id: string;
  userId: string;
  kind: "retreat" | "studio" | "expert" | "live_class";
  targetId: string;
  title: string;
  subtitle: string;
  dateLabel: string;
  priceLabel: string;
  status: "Подтверждено";
  createdAt: string;
}

export interface CoachAction {
  type: "start_workout" | "log_recipe" | "enroll_program" | "add_water" | "set_focus" | "open_mind";
  label: string;
  detail: string;
  targetId: string;
}

export interface CoachMessage {
  id: string;
  userId: string;
  role: "user" | "assistant";
  content: string;
  actions?: CoachAction[];
  createdAt: string;
}

export interface AtelierItem {
  id: string;
  name: string;
  variant: string;
  price: number;
  category: "Гидратация" | "Студия" | "Одежда" | "Восстановление";
  description: string;
  badge?: string;
  image: string;
  swatchHex: string;
}

export interface CartItem {
  id: string;
  userId: string;
  itemId: string;
  quantity: number;
  addedAt: string;
}

export interface AtelierOrder {
  id: string;
  userId: string;
  items: { itemId: string; name: string; variant: string; price: number; quantity: number }[];
  subtotal: number;
  memberDiscount: number;
  total: number;
  shippingAddress: string;
  status: "Подтвержден";
  createdAt: string;
}
