import type {
  AtelierItem,
  BookingRecord,
  ChallengeItem,
  CommunityPost,
  CyclePhase,
  ExperienceLevel,
  GroceryItem,
  JournalEntry,
  MealLog,
  MealType,
  MembershipTier,
  PostureScan,
  Program,
  Recipe,
  ScheduleItem,
  UserProfile,
  Workout,
  WorkoutLog,
} from "@/lib/db/types";
import type { Lang } from "./index";

const CATEGORY_EN: Record<string, string> = {
  "Пилатес и йога": "Pilates & Yoga",
  "Силовые": "Strength",
  "Гибкость": "Flexibility",
  "Осанка": "Posture",
  "Дом и отель": "Home & Hotel",
  "Восстановление": "Recovery",
  "Тренировка": "Workout",
  "Питание": "Nutrition",
  "Осознанность": "Mindfulness",
  "Движение": "Movement",
  "Сон": "Sleep",
  "Студия": "Studio",
  "Гидратация": "Hydration",
  "Одежда": "Apparel",
  "Пилатес": "Pilates",
  "Овощи и фрукты": "Produce",
  "Белок": "Protein",
  "Крупы и орехи": "Grains & Nuts",
  "Напитки и суперфуды": "Drinks & Superfoods",
};

const LEVEL_EN: Record<ExperienceLevel, string> = {
  Начинающий: "Beginner",
  Средний: "Intermediate",
  "Любой уровень": "All Levels",
};

const MEAL_TYPE_EN: Record<MealType, string> = {
  Завтрак: "Breakfast",
  Обед: "Lunch",
  Ужин: "Dinner",
  Перекус: "Snack",
};

const MOOD_EN: Record<string, string> = {
  Сияние: "Radiant",
  Баланс: "Balanced",
  Спокойствие: "Calm",
  Усталость: "Tired",
  Энергия: "Energized",
  Сила: "Strong",
  Восстановление: "Restored",
};

const FOCUS_TAG_EN: Record<string, string> = {
  Мобильность: "Mobility",
  Ягодицы: "Glutes",
  Осанка: "Posture",
  Кор: "Core",
  Восстановление: "Recovery",
  Сон: "Sleep",
  Гибкость: "Flexibility",
  Пилатес: "Pilates",
  Сила: "Strength",
  Тонус: "Tone",
  Спина: "Back",
  Путешествия: "Travel",
  Энергия: "Energy",
  Дыхание: "Breathwork",
};

const GROUP_EN: Record<string, string> = {
  "Все группы": "All Groups",
  "Утренний пилатес 7:30": "Morning Pilates 7:30",
  "Клуб осознанного питания": "Mindful Nutrition Club",
  "Осанка без боли": "Pain-Free Posture",
};

const STRESS_EN: Record<string, string> = {
  Низкий: "Low",
  Умеренный: "Moderate",
  Высокий: "High",
};

const DB_TABLE_EN: Record<string, string> = {
  Пользователи: "Users",
  Программы: "Programs",
  Тренировки: "Workouts",
  Записи: "Enrollments",
  Выполнено: "Completed",
  Рецепты: "Recipes",
  ДневникПитания: "MealLogs",
  Покупки: "GroceryItems",
  ЛичныйДневник: "JournalEntries",
  ИИОсанка: "PostureScans",
  Бронирования: "Bookings",
  Сообщество: "Community",
  ЧатКоуча: "CoachChat",
  ЗаказыМагазина: "ShopOrders",
};

const COACH_EN: Record<string, string> = {
  "Клара Ванс": "Clara Vance",
  "Надя Солис": "Nadia Solis",
  "Елена Ростова": "Elena Rostova",
  "Майя Лин": "Maya Lin",
};

export function tCategory(val: string, lang: Lang): string {
  return lang === "en" ? CATEGORY_EN[val] ?? val : val;
}

export function tLevel(val: ExperienceLevel, lang: Lang): string {
  return lang === "en" ? LEVEL_EN[val] ?? val : val;
}

export function tMealType(val: MealType, lang: Lang): string {
  return lang === "en" ? MEAL_TYPE_EN[val] ?? val : val;
}

export function tMood(val: string, lang: Lang): string {
  return lang === "en" ? MOOD_EN[val] ?? val : val;
}

export function tFocusTag(val: string, lang: Lang): string {
  return lang === "en" ? FOCUS_TAG_EN[val] ?? val : val;
}

export function tGroup(val: string, lang: Lang): string {
  return lang === "en" ? GROUP_EN[val] ?? val : val;
}

export function tStress(val: string, lang: Lang): string {
  return lang === "en" ? STRESS_EN[val] ?? val : val;
}

export function tDbTable(val: string, lang: Lang): string {
  return lang === "en" ? DB_TABLE_EN[val] ?? val : val;
}

export function tCoach(val: string, lang: Lang): string {
  return lang === "en" ? COACH_EN[val] ?? val : val;
}

export function tTierLabel(tier: MembershipTier, lang: Lang): string {
  if (lang === "en") {
    if (tier === "free") return "Welchi Free ($0)";
    if (tier === "plus") return "Welchi Plus ($14.99 / mo)";
    return "Welchi Elite ($49.99 / mo)";
  }
  if (tier === "free") return "Welchi Free ($0)";
  if (tier === "plus") return "Welchi Plus ($14.99 / мес)";
  return "Welchi Elite ($49.99 / мес)";
}

export function tCyclePhase(phase: CyclePhase, lang: Lang): { label: string; tip: string } {
  const map: Record<CyclePhase, { ru: { label: string; tip: string }; en: { label: string; tip: string } }> = {
    menstrual: {
      ru: {
        label: "Менструальная",
        tip: "Бережный темп: тёплая растяжка, дыхание 4-7-8 и продукты с железом и магнием.",
      },
      en: {
        label: "Menstrual",
        tip: "Gentle pace: warm mobility, 4-7-8 breathwork, and iron plus magnesium-rich meals.",
      },
    },
    follicular: {
      ru: {
        label: "Фолликулярная",
        tip: "Рост энергии: идеальное время для «Утреннего Скульпта» и прогресса в пилатесе.",
      },
      en: {
        label: "Follicular",
        tip: "Rising energy: the ideal window for Morning Sculpt and building Pilates strength.",
      },
    },
    ovulation: {
      ru: {
        label: "Овуляция",
        tip: "Пик силы и выносливости: добавьте силовую с гирей и акцент на белок.",
      },
      en: {
        label: "Ovulation",
        tip: "Peak strength and stamina: bring in kettlebell sculpting and higher protein intake.",
      },
    },
    luteal: {
      ru: {
        label: "Лютеиновая",
        tip: "Стабилизация ресурса: фокус на осанку, мобильность и полноценный 8-часовой сон.",
      },
      en: {
        label: "Luteal",
        tip: "Steady recovery: prioritize posture relief, mobility, and a full 8-hour sleep window.",
      },
    },
  };
  return map[phase][lang];
}

export function tOrderStatus(status: string, lang: Lang): string {
  if (lang === "ru") return status;
  if (status === "Подтвержден" || status === "Подтверждено") return "Confirmed";
  if (status === "Ожидает") return "Pending";
  return status;
}

const DEMO_USERS_EN: Record<string, { name: string; initials: string; goal: string }> = {
  "user-eva": {
    name: "Eva Lindqvist",
    initials: "EL",
    goal: "Daily flexibility, sculpted tone, deep sleep, and calm steady energy",
  },
  "user-marcus": {
    name: "Marcus Volkov",
    initials: "MV",
    goal: "Strong pain-free back, mobility, and consistent daily recovery",
  },
};

export function localizeUser(user: UserProfile, lang: Lang): { name: string; firstName: string; initials: string; goal: string } {
  if (lang === "en" && DEMO_USERS_EN[user.id]) {
    const d = DEMO_USERS_EN[user.id];
    return {
      name: user.name === "Ева Линдквист" || user.name === "Марк Волков" ? d.name : user.name,
      firstName: (user.name === "Ева Линдквист" || user.name === "Марк Волков" ? d.name : user.name).split(" ")[0],
      initials: user.name === "Ева Линдквист" || user.name === "Марк Волков" ? d.initials : user.avatarInitials,
      goal: user.goal.includes("Гибкость") || user.goal.includes("Сильная спина") ? d.goal : user.goal,
    };
  }
  return {
    name: user.name,
    firstName: user.name.split(" ")[0],
    initials: user.avatarInitials,
    goal: user.goal,
  };
}

const PROGRAMS_EN: Record<
  string,
  {
    title: string;
    subtitle: string;
    coachRole: string;
    description: string;
    highlights: string[];
  }
> = {
  "prog-flex-flow": {
    title: "Flex & Flow",
    subtitle: "28 days · Flexibility & mobility",
    coachRole: "Lead Flexibility & Pilates Coach",
    description:
      "Deep joint opening, graceful posture, and fluid hip and thoracic mobility guided at a calm breath-led pace.",
    highlights: [
      "Unhurried 20 and 26 minute studio sessions",
      "Progressive hamstring, hip, and upper-back release",
      "Cortisol reduction through paced nasal breathing",
    ],
  },
  "prog-pilates-sculpt": {
    title: "Morning Sculpt",
    subtitle: "24 days · Pilates & yoga",
    coachRole: "Architectural Pilates Master",
    description:
      "Precision mat Pilates with reformer-grade control. Deep core engagement, obliques, and sculpted lines in 25 morning minutes.",
    highlights: [
      "Spinal alignment and deep transverse core activation",
      "Low-impact glute and shoulder line sculpting",
      "Mat only, ideal for home and studio practice",
    ],
  },
  "prog-sculpt-tone": {
    title: "Sculpt & Tone",
    subtitle: "30 days · Strength training",
    coachRole: "Functional Strength Specialist",
    description:
      "Low-impact kettlebell and bodyweight strength flows built for sculpted tone and clean energy without joint overload.",
    highlights: [
      "Focused posterior chain, glutes, and back work",
      "Controlled tempo with zero harsh knee impact",
      "Adapts seamlessly to your cycle and recovery score",
    ],
  },
  "prog-posture-relief": {
    title: "Posture & Relief",
    subtitle: "21 days · Posture correction",
    coachRole: "Kinesiotherapist & Spine Specialist",
    description:
      "Release neck, shoulder blade, and lower-back tension from desk hours with clinical spinal decompression sequences.",
    highlights: [
      "Targeted cervical and upper-trapezius release",
      "Pairs directly with 3D AI posture analysis",
      "Noticeable relief in 18 to 20 minutes",
    ],
  },
  "prog-hotel-travel": {
    title: "Home & Hotel Flow",
    subtitle: "14 days · Home & travel",
    coachRole: "Travel Mobility & Conditioning Coach",
    description:
      "Compact 15-minute zero-equipment flows with no jumping: designed for hotel rooms, flights, and busy business travel.",
    highlights: [
      "Zero equipment, needs only 2 square meters",
      "Post-flight lymphatic drainage and de-puffing",
      "Activates automatically in Travel Mode",
    ],
  },
  "prog-evening-restore": {
    title: "Evening Restore",
    subtitle: "14 days · Recovery & sleep",
    coachRole: "Breathwork & Sleep Recovery Coach",
    description:
      "Soften from a busy day into deep restorative sleep with candlelit floor stretching, 4-7-8 breathwork, and jaw release.",
    highlights: [
      "Boosts overnight HRV and morning recovery score",
      "Parasympathetic breathwork and deep hip release",
      "Selected automatically in Recovery Mode",
    ],
  },
};

export function localizeProgram(program: Program, lang: Lang): Program & {
  displayCategory: string;
  displayLevel: string;
} {
  if (lang === "ru") {
    return { ...program, displayCategory: program.category, displayLevel: program.level };
  }
  const en = PROGRAMS_EN[program.id];
  return {
    ...program,
    title: en?.title ?? program.title,
    subtitle: en?.subtitle ?? program.subtitle,
    coachName: tCoach(program.coachName, lang),
    coachRole: en?.coachRole ?? program.coachRole,
    description: en?.description ?? program.description,
    highlights: en?.highlights ?? program.highlights,
    focusTags: program.focusTags.map((t) => tFocusTag(t, lang)),
    displayCategory: tCategory(program.category, lang),
    displayLevel: tLevel(program.level, lang),
  };
}

const WORKOUTS_EN: Record<
  string,
  {
    title: string;
    subtitle: string;
    equipment: string;
    steps: Record<string, { name: string; targetArea: string; cue: string; breathCue: string }>;
  }
> = {
  "wk-morning-sculpt": {
    title: "Morning Sculpt",
    subtitle: "Pilates · 25 minutes for deep core control and bright energy",
    equipment: "Mat",
    steps: {
      "ms-1": {
        name: "The Hundred & Deep Core Activation",
        targetArea: "Deep core & ribs",
        cue: "Gently imprint your lower back into the mat, lift shins to tabletop, and pulse your arms with crisp control.",
        breathCue: "Inhale for 5 pulses, smooth exhale for 5 pulses.",
      },
      "ms-2": {
        name: "Side Plank with Overhead Arc",
        targetArea: "Obliques & shoulders",
        cue: "Lift the bottom waistline upward while reaching your top arm in a long architectural arc.",
        breathCue: "Exhale as ribs lift, inhale as the chest opens.",
      },
      "ms-3": {
        name: "Slow Pilates Criss-Cross",
        targetArea: "Abs & waist",
        cue: "Rotate through the ribcage rather than pulling elbows, extending each leg long from hip to toe.",
        breathCue: "Crisp exhale on every rotation.",
      },
      "ms-4": {
        name: "Articulated Glute Bridge",
        targetArea: "Glutes & spine",
        cue: "Peel your pelvis up vertebra by vertebra while keeping your neck long and relaxed.",
        breathCue: "Inhale at the top, exhale while rolling down slowly.",
      },
      "ms-5": {
        name: "Mermaid Side Stretch",
        targetArea: "Lateral torso",
        cue: "Sit in a Z-sit and glide smoothly side to side to open the intercostal muscles.",
        breathCue: "Deep, unhurried breath into the side ribs.",
      },
    },
  },
  "wk-stretch-flow": {
    title: "Stretch Flow",
    subtitle: "Fluid full-body stretching for grace, mobility, and ease",
    equipment: "Mat",
    steps: {
      "sf-1": {
        name: "Seated Chest & Collarbone Opener",
        targetArea: "Thoracic spine & shoulders",
        cue: "Place fingertips behind you on the mat, lift your sternum upward, and draw shoulder blades down.",
        breathCue: "Inhale 4 counts across collarbones, soft exhale 6 counts.",
      },
      "sf-2": {
        name: "Cat-Cow Spinal Wave",
        targetArea: "Full spine",
        cue: "Initiate each wave from the tailbone, gliding smoothly through every vertebra without rushing.",
        breathCue: "Inhale to open, exhale to softly round.",
      },
      "sf-3": {
        name: "Low Lunge Hip Lengthener",
        targetArea: "Hip flexors",
        cue: "Sink hips squarely forward while lengthening the opposite arm overhead.",
        breathCue: "Steady diaphragmatic breathing.",
      },
      "sf-4": {
        name: "Half-Split Hamstring Release",
        targetArea: "Hamstrings",
        cue: "Flex the front foot toward you and hinge forward with a long neutral spine.",
        breathCue: "Soften a millimeter deeper on every exhale.",
      },
      "sf-5": {
        name: "Pigeon Pose & Final Unwind",
        targetArea: "Glutes & lower back",
        cue: "Keep your pelvis level and melt away remaining tension across shoulders and jaw.",
        breathCue: "Slow, quiet exhale.",
      },
    },
  },
  "wk-kettlebell-sculpt": {
    title: "Kettlebell Sculpt: Glutes & Core",
    subtitle: "Controlled strength and tone with zero harsh joint impact",
    equipment: "Kettlebell or dumbbell",
    steps: {
      "ks-1": {
        name: "Glute Bridge Activation",
        targetArea: "Glutes",
        cue: "Drive evenly through your heels and hold the pelvis level at the top.",
        breathCue: "Exhale on lift, inhale on lower.",
      },
      "ks-2": {
        name: "Tempo 3-1-1 Romanian Deadlift",
        targetArea: "Posterior chain",
        cue: "Hinge hips back for 3 slow counts while keeping your spine completely neutral.",
        breathCue: "Inhale on the hinge, strong exhale standing tall.",
      },
      "ks-3": {
        name: "Paused Goblet Sumo Squat",
        targetArea: "Inner thighs & glutes",
        cue: "Hold the weight close to your chest, track knees over toes, and pause 2 seconds at the bottom.",
        breathCue: "Steady inhale down, exhale driving up.",
      },
      "ks-4": {
        name: "Curtsy Lunges & Balance",
        targetArea: "Glute medius",
        cue: "Step softly on a diagonal back angle and rise cleanly through the front heel.",
        breathCue: "Smooth rhythmic breathing.",
      },
      "ks-5": {
        name: "Cooldown & Hip Release",
        targetArea: "Recovery",
        cue: "Lower your heart rate gradually, drop your shoulders, and lengthen the quads.",
        breathCue: "Long restorative exhales.",
      },
    },
  },
  "wk-desk-decompression": {
    title: "Spine & Shoulder Decompression",
    subtitle: "Clinical upper-back and neck relief after desk hours",
    equipment: "Mat",
    steps: {
      "dd-1": {
        name: "Open Book Thoracic Rotation",
        targetArea: "Thoracic spine & scapulae",
        cue: "Lie on your side with knees stacked and sweep your top arm open toward the floor.",
        breathCue: "Let the shoulder melt toward the mat on each exhale.",
      },
      "dd-2": {
        name: "Supine Lumbar Twist",
        targetArea: "Lower back & hips",
        cue: "Guide one bent knee softly across the body while gazing toward the opposite palm.",
        breathCue: "Calm five-second exhales.",
      },
      "dd-3": {
        name: "Posture Wall Angels",
        targetArea: "Shoulder girdle",
        cue: "Glide elbows and wrists upward while keeping lower ribs anchored.",
        breathCue: "Exhale as arms reach up.",
      },
      "dd-4": {
        name: "Neck Lengthening & Suboccipital Release",
        targetArea: "Cervical spine",
        cue: "Grow tall through the back of the skull to unload the upper trapezius.",
        breathCue: "Quiet nasal breathing.",
      },
    },
  },
  "wk-hotel-reset": {
    title: "Express Hotel Reset",
    subtitle: "15 minutes equipment-free after flights or travel days",
    equipment: "No equipment",
    steps: {
      "hr-1": {
        name: "Lymphatic Heel & Shoulder Rolls",
        targetArea: "Circulation",
        cue: "Rise smoothly onto the balls of your feet and roll down to wake up the calves.",
        breathCue: "Bright, even breathing rhythm.",
      },
      "hr-2": {
        name: "Deep Lunge with Rib Twist",
        targetArea: "Hips & thoracic spine",
        cue: "Open tight hip flexors after long hours seated in a cabin or car.",
        breathCue: "Inhale reaching up, exhale lowering down.",
      },
      "hr-3": {
        name: "Legs Up the Wall De-Puff",
        targetArea: "Circulation & nervous system",
        cue: "Rest your legs softly against a wall for 5 minutes to restore lightness.",
        breathCue: "Inhale 4 counts, exhale 6 counts.",
      },
    },
  },
  "wk-candlelit-unwind": {
    title: "Evening Breath & Deep Sleep",
    subtitle: "16 minutes of warm floor stretching and 4-7-8 breathwork",
    equipment: "Mat or pillow",
    steps: {
      "cu-1": {
        name: "4-7-8 Nervous System Reset",
        targetArea: "Nervous system",
        cue: "Place one hand over your heart and one on your belly. Soften shoulders and jaw.",
        breathCue: "Inhale 4 seconds, soft hold 7, long exhale 8.",
      },
      "cu-2": {
        name: "Slow Neck Half-Moons",
        targetArea: "Neck & collarbones",
        cue: "With eyes closed, slowly glide your chin from shoulder to shoulder.",
        breathCue: "Warm, unhurried exhales.",
      },
      "cu-3": {
        name: "Seated Butterfly Forward Fold",
        targetArea: "Hips & lower back",
        cue: "Bring soles of the feet together in a loose diamond and let the spine soften forward.",
        breathCue: "Breathe gently into the lower back.",
      },
      "cu-4": {
        name: "Pre-Sleep Body Scan",
        targetArea: "Deep rest",
        cue: "Release tension step by step from feet, knees, hips, hands, and forehead.",
        breathCue: "Natural, quiet breath.",
      },
    },
  },
};

export function localizeWorkout(workout: Workout, lang: Lang): Workout & {
  displayCategory: string;
  displayLevel: string;
} {
  if (lang === "ru") {
    return { ...workout, displayCategory: workout.category, displayLevel: workout.level };
  }
  const en = WORKOUTS_EN[workout.id];
  return {
    ...workout,
    title: en?.title ?? workout.title,
    subtitle: en?.subtitle ?? workout.subtitle,
    coachName: tCoach(workout.coachName, lang),
    equipment: en?.equipment ?? workout.equipment,
    focusTags: workout.focusTags.map((t) => tFocusTag(t, lang)),
    steps: workout.steps.map((st) => {
      const es = en?.steps[st.id];
      return es ? { ...st, ...es } : st;
    }),
    displayCategory: tCategory(workout.category, lang),
    displayLevel: tLevel(workout.level, lang),
  };
}

const RECIPES_EN: Record<
  string,
  { title: string; subtitle: string; tags: string[]; ingredients: string[]; instructions: string[] }
> = {
  "rec-harvest-glow-bowl": {
    title: "Golden Avocado & Fig Harvest Bowl",
    subtitle: "Warm tri-color quinoa, ripe avocado, fresh figs, sprouts, and roasted almonds",
    tags: ["Antioxidants", "Plant-Based", "15 min"],
    ingredients: [
      "180 g warm tri-color quinoa",
      "1/2 ripe Hass avocado",
      "3 fresh figs, halved",
      "Handful of microgreens and cilantro",
      "30 g toasted almonds",
      "Cold-pressed olive oil and fresh lemon",
    ],
    instructions: [
      "Spoon warm quinoa into a ceramic bowl and season lightly with flaky sea salt.",
      "Arrange sliced avocado, microgreens, fresh figs, and toasted almonds on top.",
      "Drizzle with lemon and extra-virgin olive oil just before serving.",
    ],
  },
  "rec-matcha-chia-parfait": {
    title: "Matcha Chia Bowl with Figs & Pistachios",
    subtitle: "Coconut chia pudding infused with ceremonial matcha and cacao nibs",
    tags: ["Gluten-Free", "Morning Energy", "Superfood"],
    ingredients: [
      "3 tbsp organic chia seeds",
      "180 ml coconut-almond milk",
      "1 tsp ceremonial matcha",
      "2 fresh figs",
      "1 tbsp crushed pistachios and cacao nibs",
      "Toasted coconut flakes",
    ],
    instructions: [
      "Whisk ceremonial matcha with a splash of warm milk until velvety.",
      "Stir in chia seeds and remaining milk, resting 15 minutes or overnight.",
      "Top with sliced fresh figs, pistachios, and crisp coconut flakes.",
    ],
  },
  "rec-wild-salmon-tahini": {
    title: "Wild Salmon with Quinoa & Lemon Tahini",
    subtitle: "Crisp-skin salmon, roasted sweet potato, charred broccolini, and sesame",
    tags: ["High Protein", "Omega-3", "Recovery"],
    ingredients: [
      "170 g wild salmon fillet",
      "140 g herbed quinoa with dill and parsley",
      "120 g roasted sweet potato",
      "100 g charred broccolini",
      "2 tbsp silky lemon tahini dressing",
      "Pinch of black and white sesame seeds",
    ],
    instructions: [
      "Roast sweet potato rounds at 210C until lightly caramelized.",
      "Pan-sear salmon skin-side down for 4 minutes, then 2 minutes on the flip side.",
      "Plate over warm herbed quinoa, drizzle lemon tahini, and scatter sesame seeds.",
    ],
  },
  "rec-cacao-protein-elixir": {
    title: "Velvet Cacao Espresso Smoothie",
    subtitle: "Plant protein, raw cacao, and almond butter for post-strength recovery",
    tags: ["High Protein", "5 min", "Post-Workout"],
    ingredients: [
      "1 scoop vanilla or chocolate protein (24 g protein)",
      "1 tbsp raw organic cacao",
      "1 chilled decaf espresso shot",
      "1/2 banana and 1 tbsp almond butter",
      "240 ml oat milk and pinch of cinnamon",
    ],
    instructions: [
      "Add all ingredients into a blender with a handful of ice.",
      "Blend 45 seconds until thick and velvety smooth.",
    ],
  },
  "rec-sourdough-tartine": {
    title: "Sourdough Tartine with Poached Eggs & Avocado",
    subtitle: "Whipped ricotta, two pasture-raised eggs, and peppery microgreens",
    tags: ["High Protein", "Breakfast", "Balanced"],
    ingredients: [
      "2 slices artisanal sourdough bread",
      "2 poached pasture-raised eggs",
      "1/2 avocado mashed with lime and sea salt",
      "2 tbsp whipped ricotta",
      "Microgreens and chili flakes",
    ],
    instructions: [
      "Toast sourdough slices until golden and crisp.",
      "Spread whipped ricotta, layer mashed avocado, and top with warm poached eggs.",
    ],
  },
  "rec-zaatar-chicken-farro": {
    title: "Warm Zaatar Chicken & Farro Bowl",
    subtitle: "Caramelized baby carrots, herbs, and cool mint Greek yogurt",
    tags: ["High Protein", "Balanced"],
    ingredients: [
      "160 g zaatar-spiced chicken breast",
      "150 g cooked farro",
      "120 g roasted baby carrots",
      "2 tbsp Greek yogurt with fresh mint and lemon",
    ],
    instructions: [
      "Sear zaatar-seasoned chicken until juicy and golden.",
      "Serve over warm farro with roasted carrots and cool mint yogurt.",
    ],
  },
};

export function localizeRecipe(recipe: Recipe, lang: Lang): Recipe & { displayMealType: string } {
  if (lang === "ru") {
    return { ...recipe, displayMealType: recipe.mealType };
  }
  const en = RECIPES_EN[recipe.id];
  return {
    ...recipe,
    title: en?.title ?? recipe.title,
    subtitle: en?.subtitle ?? recipe.subtitle,
    tags: en?.tags ?? recipe.tags,
    ingredients: en?.ingredients ?? recipe.ingredients,
    instructions: en?.instructions ?? recipe.instructions,
    displayMealType: tMealType(recipe.mealType, lang),
  };
}

const SCANNER_EN: Record<
  string,
  { label: string; name: string; glycemic: string; ingredients: string[]; aiNote: string }
> = {
  "scan-salmon": {
    label: "Salmon with quinoa & sweet potato",
    name: "Grilled wild salmon with quinoa, sweet potato, and broccolini",
    glycemic: "Low (steady 4+ hour energy)",
    ingredients: ["Wild salmon 170 g", "Herbed quinoa 140 g", "Roasted sweet potato 120 g", "Broccolini & tahini"],
    aiNote: "Ideal balance of Omega-3 fatty acids and 42 g complete protein for post-Pilates muscle recovery.",
  },
  "scan-bowl": {
    label: "Green avocado & fig bowl",
    name: "Avocado, fresh fig, almond, and quinoa harvest bowl",
    glycemic: "Balanced (high fiber)",
    ingredients: ["Ripe avocado 1/2", "Fresh figs & kumquat", "Sprouts & quinoa", "Roasted almonds 30 g"],
    aiNote: "Rich in magnesium, potassium, and anti-inflammatory fats. Add an egg or tofu at dinner for +14 g protein.",
  },
  "scan-matcha": {
    label: "Matcha chia breakfast",
    name: "Coconut matcha chia bowl with pistachios and fresh figs",
    glycemic: "Gentle lift (L-theanine + fiber)",
    ingredients: ["Chia seeds & coconut milk", "Ceremonial matcha", "Figs & pistachios", "Cacao nibs"],
    aiNote: "Smooth morning ritual for calm focus without a caffeine spike or mid-morning crash.",
  },
};

export function localizeScannerPreset<
  T extends { id: string; label: string; name: string; glycemic: string; ingredients: string[]; aiNote: string }
>(preset: T, lang: Lang): T {
  if (lang === "ru") return preset;
  const en = SCANNER_EN[preset.id];
  return en ? { ...preset, ...en } : preset;
}

const RESTAURANTS_EN: Record<string, { venue: string; dish: string; tip: string; tag: string }> = {
  "rest-1": {
    venue: "Mediterranean Bistro",
    dish: "Grilled sea bass with artichokes and crisp green salad",
    tip: "Ask for olive oil on the side and swap potatoes for roasted fennel.",
    tag: "Ideal for dinner",
  },
  "rest-2": {
    venue: "Japanese Gastrobar",
    dish: "Warm tuna poke with edamame, wakame, and cucumber",
    tip: "Choose ponzu instead of spicy mayo and request half brown rice.",
    tag: "High protein",
  },
  "rest-3": {
    venue: "Artisanal Brunch Cafe",
    dish: "3-egg scramble with cured salmon, avocado, and greens",
    tip: "Add fresh lemon and spinach for steady blood sugar with zero afternoon slump.",
    tag: "Low glycemic",
  },
  "rest-4": {
    venue: "Pan-Asian Kitchen",
    dish: "Fresh shrimp spring rolls with mango, mint, and ginger dip",
    tip: "A light, energizing lunch for travel days and post-flight recovery.",
    tag: "Travel light",
  },
};

export function localizeRestaurant<
  T extends { id: string; venue: string; dish: string; tip: string; tag: string }
>(item: T, lang: Lang): T {
  if (lang === "ru") return item;
  const en = RESTAURANTS_EN[item.id];
  return en ? { ...item, ...en } : item;
}

const ATELIER_EN: Record<string, { name: string; variant: string; description: string; badge?: string }> = {
  "at-mat": {
    name: "Welchi Architectural Mat",
    variant: "Deep Espresso · 5 mm natural rubber",
    description:
      "Velvet-matte natural rubber mat with debossed w monogram and studio-grade grip for Pilates and yoga.",
    badge: "Bestseller",
  },
  "at-bottle": {
    name: "Studio Insulated Bottle",
    variant: "Warm Mocha · 750 ml",
    description:
      "Double-wall vacuum insulation with soft matte ceramic finish. Keeps water cold for up to 24 hours.",
    badge: "Member Pick",
  },
  "at-tote": {
    name: "Heavy Canvas Studio Tote",
    variant: "Dark Cocoa · 16oz organic cotton",
    description:
      "Structured everyday tote with integrated mat strap, laptop sleeve, and tonal welchi embroidery.",
  },
  "at-cork": {
    name: "Cork Myofascial Release Set",
    variant: "Natural Cork · 3 diameters",
    description:
      "Eco-friendly cork sphere set for foot, shoulder, and lower-back release after flights and workouts.",
    badge: "Recovery Essential",
  },
  "at-towel": {
    name: "Waffle Grip Mat Towel",
    variant: "Powder Sand · 100% cotton",
    description:
      "Soft European waffle weave in signature blush-sand tone. Quick-drying and gentle on skin.",
  },
  "at-cap": {
    name: "Sculpt Monogram Cap",
    variant: "Rich Cocoa · Brushed cotton",
    description:
      "Unstructured six-panel cap featuring raised blush w embroidery and a brushed brass clasp.",
    badge: "Limited Edition",
  },
};

export function localizeAtelierItem(item: AtelierItem, lang: Lang): AtelierItem & { displayCategory: string } {
  if (lang === "ru") return { ...item, displayCategory: item.category };
  const en = ATELIER_EN[item.id];
  return {
    ...item,
    name: en?.name ?? item.name,
    variant: en?.variant ?? item.variant,
    description: en?.description ?? item.description,
    badge: en?.badge ?? item.badge,
    displayCategory: tCategory(item.category, lang),
  };
}

const RETREATS_EN: Record<string, { location: string; title: string; dates: string; highlights: string[] }> = {
  "ret-bali": {
    location: "Ubud, Bali",
    title: "Energy & Stillness Retreat",
    dates: "Mar 14 to 20, 2027 · 7 days",
    highlights: [
      "Sunrise Pilates in an open bamboo pavilion",
      "Chef-curated anti-inflammatory menu",
      "Spa recovery rituals and sound healing",
    ],
  },
  "ret-marbella": {
    location: "Marbella, Spain",
    title: "Mediterranean Sculpt & Sun",
    dates: "May 8 to 13, 2027 · 6 days",
    highlights: [
      "Private seafront sanctuary villa",
      "Posture diagnostics and 1-on-1 training",
      "Nutrition workshops with Maya Lin",
    ],
  },
  "ret-dubai": {
    location: "Dubai, UAE",
    title: "Desert Oasis Recovery",
    dates: "Nov 19 to 23, 2027 · 5 days",
    highlights: [
      "Sunrise dune breathwork sessions",
      "Infrared sauna and cold-plunge contrast therapy",
      "Private Welchi Elite community dinner",
    ],
  },
};

export function localizeRetreat<
  T extends { id: string; location: string; title: string; dates: string; highlights: string[] }
>(ret: T, lang: Lang): T {
  if (lang === "ru") return ret;
  const en = RETREATS_EN[ret.id];
  return en ? { ...ret, ...en } : ret;
}

const STUDIOS_EN: Record<string, { city: string; classes: string; nextSlot: string; passLabel: string }> = {
  "stu-moscow": {
    city: "Moscow · Patriarch Ponds",
    classes: "Reformer Pilates · Stretch · Barre",
    nextSlot: "Today, 18:30",
    passLabel: "Included in Elite · $28 drop-in",
  },
  "stu-spb": {
    city: "Saint Petersburg · Petrogradskaya",
    classes: "Kinesio Posture · Sound Meditation",
    nextSlot: "Tomorrow, 09:00",
    passLabel: "Included in Elite · $24 drop-in",
  },
  "stu-dubai": {
    city: "Dubai · DIFC",
    classes: "Sculpt Pilates · Contrast Recovery",
    nextSlot: "Tomorrow, 11:00",
    passLabel: "25% off for Plus & Elite",
  },
};

export function localizeStudio<
  T extends { id: string; city: string; classes: string; nextSlot: string; passLabel: string }
>(st: T, lang: Lang): T {
  if (lang === "ru") return st;
  const en = STUDIOS_EN[st.id];
  return en ? { ...st, ...en } : st;
}

const EXPERTS_EN: Record<string, { name: string; role: string; slot: string; price: string; specialty: string }> = {
  "exp-clara": {
    name: "Clara Vance",
    role: "Master Pilates & Flexibility Coach",
    slot: "Tomorrow, 10:00 (Online 1-on-1)",
    price: "$65 / 45 min",
    specialty: "Tailored Pilates programming and muscular balance correction",
  },
  "exp-maya": {
    name: "Maya Lin",
    role: "Clinical Nutritionist & Sleep Coach",
    slot: "Thursday, 15:30 (Online 1-on-1)",
    price: "$75 / 50 min",
    specialty: "Lab review, personalized nutrition, and deep energy recovery",
  },
  "exp-elena": {
    name: "Elena Rostova",
    role: "Doctor of Kinesiotherapy",
    slot: "Friday, 12:00 (Online 1-on-1)",
    price: "$80 / 50 min",
    specialty: "Full posture evaluation and neck or lower-back pain relief",
  },
};

export function localizeExpert<
  T extends { id: string; name: string; role: string; slot: string; price: string; specialty: string }
>(exp: T, lang: Lang): T {
  if (lang === "ru") return exp;
  const en = EXPERTS_EN[exp.id];
  return en ? { ...exp, ...en } : exp;
}

const LIVE_CLASSES_EN: Record<string, { title: string; coach: string; timeLabel: string; spots: string; category: string }> = {
  "live-1": {
    title: "Morning Reformer-Mat Live Stream",
    coach: "Clara Vance",
    timeLabel: "Tomorrow · 08:30 MSK",
    spots: "148 members reserved",
    category: "Pilates",
  },
  "live-2": {
    title: "Post-Desk Spine Release (Live Q&A)",
    coach: "Elena Rostova",
    timeLabel: "Wednesday · 19:00 MSK",
    spots: "94 members reserved",
    category: "Posture",
  },
  "live-3": {
    title: "Evening Breathwork & Singing Bowls",
    coach: "Maya Lin",
    timeLabel: "Friday · 21:30 MSK",
    spots: "212 members reserved",
    category: "Mindfulness",
  },
};

export function localizeLiveClass<
  T extends { id: string; title: string; coach: string; timeLabel: string; spots: string; category: string }
>(lc: T, lang: Lang): T {
  if (lang === "ru") return lc;
  const en = LIVE_CLASSES_EN[lc.id];
  return en ? { ...lc, ...en } : lc;
}

const CHALLENGES_EN: Record<string, { title: string; subtitle: string; rewardBadge: string }> = {
  "chl-flex-21": {
    title: "21 Days of Flexibility & Spine Ease",
    subtitle: "Complete at least 15 minutes of stretching or decompression daily",
    rewardBadge: "Grace in Motion Badge",
  },
  "chl-steps-10k": {
    title: "Spring Rhythm: 8,500 Daily Steps",
    subtitle: "Sync Apple Watch, Oura, or Garmin and keep a 14-day streak",
    rewardBadge: "20% Off Welchi Shop",
  },
  "chl-sleep-7": {
    title: "Deep Sleep 8+ Hour Week",
    subtitle: "Evening 4-7-8 breathwork and screens off 30 minutes before bed",
    rewardBadge: "Priority Live Class Pass",
  },
};

export function localizeChallenge(ch: ChallengeItem, lang: Lang): ChallengeItem & { displayCategory: string } {
  if (lang === "ru") return { ...ch, displayCategory: ch.category };
  const en = CHALLENGES_EN[ch.id];
  return {
    ...ch,
    title: en?.title ?? ch.title,
    subtitle: en?.subtitle ?? ch.subtitle,
    rewardBadge: en?.rewardBadge ?? ch.rewardBadge,
    displayCategory: tCategory(ch.category, lang),
  };
}

const POSTS_EN: Record<
  string,
  { authorName: string; authorInitials: string; content: string; metricBadge?: string }
> = {
  "post-1": {
    authorName: "Sofia Morozova",
    authorInitials: "SM",
    content:
      "Closed day 14 in a row on Morning Sculpt! My Wellness Score reached 91 for the first time and my back feels light all evening.",
    metricBadge: "Score 91 · 14-day streak",
  },
  "post-2": {
    authorName: "Anna Belova",
    authorInitials: "AB",
    content:
      "Used the AI meal scanner at lunch today and it suggested swapping spicy mayo for ponzu, saving 240 calories effortlessly.",
    metricBadge: "42 g protein · Balanced",
  },
  "post-3": {
    authorName: "Dmitry Sokolov",
    authorInitials: "DS",
    content:
      "Booked the 5-day Dubai retreat for November and ran the 3D AI posture scan: shoulder symmetry rose from 84% to 93% in two weeks!",
    metricBadge: "Posture 93% · +9%",
  },
};

export function localizePost(post: CommunityPost, lang: Lang): CommunityPost & { displayGroup: string } {
  if (lang === "ru") return { ...post, displayGroup: post.groupName };
  const en = POSTS_EN[post.id];
  return {
    ...post,
    authorName: en?.authorName ?? (post.authorName === "Ева Линдквист" ? "Eva Lindqvist" : post.authorName === "Марк Волков" ? "Marcus Volkov" : post.authorName),
    authorInitials: en?.authorInitials ?? (post.authorInitials === "ЕЛ" ? "EL" : post.authorInitials === "МВ" ? "MV" : post.authorInitials),
    content: en?.content ?? post.content,
    metricBadge: en?.metricBadge ?? post.metricBadge,
    displayGroup: tGroup(post.groupName, lang),
  };
}

const SCHEDULE_EN: Record<string, string> = {
  "sch-1": "Morning Sculpt (Pilates)",
  "sch-2": "Golden Harvest Bowl & 500 ml water",
  "sch-3": "Neck & posture decompression (5 min break)",
  "sch-4": "4-7-8 breathwork & warm rain before sleep",
};

export function localizeScheduleItem(item: ScheduleItem, lang: Lang): ScheduleItem & { displayCategory: string } {
  if (lang === "ru") return { ...item, displayCategory: item.category };
  return {
    ...item,
    title:
      SCHEDULE_EN[item.id] ??
      (item.title === "Утренний Скульпт (Пилатес)" ? "Morning Sculpt (Pilates)" : item.title),
    displayCategory: tCategory(item.category, lang),
  };
}

const WORKOUT_LOG_NOTES_EN: Record<string, string> = {
  "wlog-1": "Shoulders and hips opened noticeably after the morning flow.",
  "wlog-2": "Clean Romanian deadlift form and steady tempo breathing.",
  "wlog-3": "Instant neck relief after a full afternoon of calls.",
  "wlog-4": "Deep core connection and bright lightness all day.",
  "wlog-5": "Fell asleep in 10 minutes after the 4-7-8 breathing ritual.",
  "wlog-6": "Upper back felt dramatically freer right after.",
};

export function localizeWorkoutLog(log: WorkoutLog, lang: Lang): WorkoutLog & {
  displayCategory: string;
  displayMood: string;
} {
  if (lang === "ru") {
    return { ...log, displayCategory: log.category, displayMood: log.mood };
  }
  const wkEn = WORKOUTS_EN[log.workoutId];
  return {
    ...log,
    title: wkEn?.title ?? log.title,
    notes: WORKOUT_LOG_NOTES_EN[log.id] ?? log.notes,
    displayCategory: tCategory(log.category, lang),
    displayMood: tMood(log.mood, lang),
  };
}

export function localizeMealLog(log: MealLog, lang: Lang): MealLog & { displayMealType: string } {
  if (lang === "ru") return { ...log, displayMealType: log.mealType };
  const recEn = log.recipeId ? RECIPES_EN[log.recipeId] : undefined;
  return {
    ...log,
    name: recEn?.title ?? log.name,
    displayMealType: tMealType(log.mealType, lang),
  };
}

const GROCERY_EN: Record<string, string> = {
  "gr-1": "Ripe Hass avocados (3 pcs)",
  "gr-2": "Fresh figs & broccolini",
  "gr-3": "Wild salmon fillet (350 g)",
  "gr-4": "Tri-color quinoa & chia seeds",
  "gr-5": "Pistachios & lemon tahini",
  "gr-6": "Ceremonial matcha & coconut milk",
};

export function localizeGroceryItem(item: GroceryItem, lang: Lang): GroceryItem & { displayCategory: string } {
  if (lang === "ru") return { ...item, displayCategory: item.category };
  return {
    ...item,
    name:
      GROCERY_EN[item.id] ??
      (item.name === "Авокадо, киноа и свежий инжир" ? "Avocado, quinoa & fresh figs" : item.name),
    displayCategory: tCategory(item.category, lang),
  };
}

const JOURNAL_EN: Record<string, { title: string; content: string; gratitude: string }> = {
  "jrn-1": {
    title: "Unhurried calm morning",
    content:
      "After the 26-minute Stretch Flow my lower back felt remarkably light. Kept steady nasal breathing through challenging meetings all day.",
    gratitude: "Grateful for warm morning sunlight and quiet time for myself.",
  },
  "jrn-2": {
    title: "Steady energy through nutrition",
    content:
      "Noticed that starting the day with the matcha chia bowl and hydrating before noon completely eliminates afternoon fatigue.",
    gratitude: "Grateful to my body for resilience and strength.",
  },
};

export function localizeJournalEntry(entry: JournalEntry, lang: Lang): JournalEntry & { displayMood: string } {
  if (lang === "ru") return { ...entry, displayMood: entry.mood };
  const en = JOURNAL_EN[entry.id];
  return {
    ...entry,
    title: en?.title ?? entry.title,
    content: en?.content ?? entry.content,
    gratitude: en?.gratitude ?? entry.gratitude,
    displayMood: tMood(entry.mood, lang),
  };
}

const POSTURE_SCAN_EN: Record<string, { exercise: string; feedback: string }> = {
  "scan-eva-1": {
    exercise: "Standing Baseline Posture",
    feedback:
      "Strong thoracic alignment. Gently draw your right shoulder back during long laptop sessions.",
  },
};

export function localizePostureScan(scan: PostureScan, lang: Lang): PostureScan {
  if (lang === "ru") return scan;
  const en = POSTURE_SCAN_EN[scan.id];
  if (en) return { ...scan, ...en };
  const exMap: Record<string, string> = {
    "Осанка стоя": "Standing Posture",
    "Глубокий присед": "Deep Squat",
    Планка: "Plank Alignment",
  };
  return {
    ...scan,
    exercise: exMap[scan.exercise] ?? scan.exercise,
  };
}

export function localizeBooking(
  bk: BookingRecord,
  lang: Lang
): Omit<BookingRecord, "status"> & { status: string } {
  if (lang === "ru") return bk;
  if (bk.kind === "live_class" && LIVE_CLASSES_EN[bk.targetId]) {
    const lc = LIVE_CLASSES_EN[bk.targetId];
    return {
      ...bk,
      title: lc.title,
      subtitle: `${lc.coach} · ${lc.category}`,
      dateLabel: lc.timeLabel,
      priceLabel: "Included in Welchi Plus",
      status: tOrderStatus(bk.status, lang),
    };
  }
  if (bk.kind === "retreat" && RETREATS_EN[bk.targetId]) {
    const ret = RETREATS_EN[bk.targetId];
    return {
      ...bk,
      title: `${ret.title} (${ret.location})`,
      subtitle: ret.location,
      dateLabel: ret.dates,
      status: tOrderStatus(bk.status, lang),
    };
  }
  if (bk.kind === "studio" && STUDIOS_EN[bk.targetId]) {
    const st = STUDIOS_EN[bk.targetId];
    return {
      ...bk,
      subtitle: st.city,
      dateLabel: st.nextSlot,
      priceLabel: st.passLabel,
      status: tOrderStatus(bk.status, lang),
    };
  }
  if (bk.kind === "expert" && EXPERTS_EN[bk.targetId]) {
    const exp = EXPERTS_EN[bk.targetId];
    return {
      ...bk,
      title: `1-on-1 Session: ${exp.name}`,
      subtitle: exp.role,
      dateLabel: exp.slot,
      priceLabel: exp.price,
      status: tOrderStatus(bk.status, lang),
    };
  }
  return {
    ...bk,
    status: tOrderStatus(bk.status, lang),
  };
}
