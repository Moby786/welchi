import { computeWeeklyProgressPercent, computeWellnessScore } from "@/lib/db";
import { localizeRecipe, localizeUser, localizeWorkout } from "@/lib/i18n/catalog";
import type { Lang } from "@/lib/i18n";
import type {
  CoachAction,
  DailyCheckin,
  Enrollment,
  MealLog,
  Program,
  Recipe,
  UserProfile,
  Workout,
  WorkoutLog,
} from "@/lib/db/types";

export interface CoachContextSnapshot {
  user: UserProfile;
  todayMeals: MealLog[];
  workoutLogs: WorkoutLog[];
  enrollments: Enrollment[];
  checkin: DailyCheckin | undefined;
  programs: Program[];
  workouts: Workout[];
  recipes: Recipe[];
}

const CYCLE_LABELS_RU: Record<UserProfile["cyclePhase"], string> = {
  menstrual: "менструальной фазе (рекомендую мягкую растяжку и тепло)",
  follicular: "фолликулярной фазе (идеальное время для пилатеса и прогресса)",
  ovulation: "фазе овуляции (пик энергии для силовой с гирей)",
  luteal: "лютеиновой фазе (фокус на осанку, магний и спокойное восстановление)",
};

const CYCLE_LABELS_EN: Record<UserProfile["cyclePhase"], string> = {
  menstrual: "your menstrual phase (gentle stretching and warm rest are best)",
  follicular: "your follicular phase (an ideal window for Pilates and strength progress)",
  ovulation: "your ovulation phase (peak energy for kettlebell sculpting)",
  luteal: "your luteal phase (focus on posture relief, magnesium, and calm recovery)",
};

export function generateCoachReply(
  prompt: string,
  ctx: CoachContextSnapshot,
  lang: Lang = "ru"
): { content: string; actions: CoachAction[] } {
  const isEn = lang === "en";
  const q = prompt.toLowerCase();
  const firstName = localizeUser(ctx.user, lang).firstName;
  const caloriesToday = ctx.todayMeals.reduce((sum, m) => sum + m.calories, 0);
  const proteinToday = ctx.todayMeals.reduce((sum, m) => sum + m.protein, 0);
  const remainingCal = Math.max(0, ctx.user.dailyCalorieTarget - caloriesToday);
  const remainingProtein = Math.max(0, ctx.user.dailyProteinTarget - proteinToday);
  const waterMl = ctx.checkin?.waterMl ?? 0;
  const steps = ctx.checkin?.steps ?? 6240;
  const weeklyPct = computeWeeklyProgressPercent(ctx.workoutLogs, ctx.user.weeklyWorkoutTarget);
  const score = computeWellnessScore({
    user: ctx.user,
    checkin: ctx.checkin,
    todayMeals: ctx.todayMeals,
    workoutLogs: ctx.workoutLogs,
  });

  if (
    q.includes("осанк") ||
    q.includes("шея") ||
    q.includes("спин") ||
    q.includes("офис") ||
    q.includes("плеч") ||
    q.includes("posture") ||
    q.includes("neck") ||
    q.includes("back") ||
    q.includes("desk") ||
    q.includes("shoulder")
  ) {
    return {
      content: isEn
        ? `${firstName}, tension across the thoracic spine and shoulders releases fastest through gentle decompression. I recommend today's 20-minute Spine & Shoulder Decompression video session along with a quick 3D AI posture scan. Launch either with one tap below.`
        : `${firstName}, напряжение в грудном отделе и плечах быстрее всего снимается через мягкую декомпрессию. Рекомендую 20-минутную сессию «Декомпрессия спины и плеч» сегодня и проверку осанки через ИИ-анализ. Запустить практику можно одним нажатием ниже.`,
      actions: [
        {
          type: "start_workout",
          label: isEn ? "Start Spine Decompression" : "Запустить Декомпрессию спины",
          detail: isEn ? "20 min · Posture & Relief" : "20 мин · Осанка и лёгкость",
          targetId: "wk-desk-decompression",
        },
        {
          type: "enroll_program",
          label: isEn ? "Enroll in Posture & Relief" : "Записаться на «Осанка и Лёгкость»",
          detail: isEn ? "21 days · Kinesio program" : "21 день · Кинезио-программа",
          targetId: "prog-posture-relief",
        },
      ],
    };
  }

  if (
    q.includes("отел") ||
    q.includes("путешест") ||
    q.includes("перелёт") ||
    q.includes("дорог") ||
    q.includes("travel") ||
    q.includes("hotel") ||
    q.includes("flight")
  ) {
    return {
      content: isEn
        ? `Travel Mode is ideal for flights and hotel stays, ${firstName}. The 15-minute Express Hotel Reset needs zero equipment and clears post-flight stiffness in one smooth flow, plus let's add +500 ml of water.`
        : `Для поездок и перелётов идеально подходит Режим путешествий, ${firstName}. Короткий 15-минутный лимфодренажный комплекс «Экспресс-перезагрузка в отеле» не требует инвентаря и снимает отёчность за один сет, плюс обязательно добавьте +500 мл воды.`,
      actions: [
        {
          type: "start_workout",
          label: isEn ? "Express Hotel Reset" : "Экспресс-перезагрузка в отеле",
          detail: isEn ? "15 min · No equipment" : "15 мин · Без инвентаря",
          targetId: "wk-hotel-reset",
        },
        {
          type: "add_water",
          label: isEn ? "Add +500 ml water" : "Добавить +500 мл воды",
          detail: isEn ? "Post-flight hydration boost" : "Профилактика отёков после дороги",
          targetId: "500",
        },
      ],
    };
  }

  if (
    q.includes("цикл") ||
    q.includes("женск") ||
    q.includes("фаз") ||
    q.includes("cycle") ||
    q.includes("phase") ||
    q.includes("hormon")
  ) {
    const gentle = ctx.user.cyclePhase === "menstrual" || ctx.user.cyclePhase === "luteal";
    return {
      content: isEn
        ? `${firstName}, you are currently in ${CYCLE_LABELS_EN[ctx.user.cyclePhase]}. I have adapted your intensity automatically around your ${ctx.checkin?.recoveryScore ?? 82}% recovery score, prioritizing magnesium and warm protein-rich meals.`
        : `${firstName}, вы сейчас в ${CYCLE_LABELS_RU[ctx.user.cyclePhase]}. Я автоматически подстроил рекомендации по нагрузке: прислушивайтесь к уровню восстановления (${ctx.checkin?.recoveryScore ?? 82}%) и добавляйте магний и тёплые белковые блюда.`,
      actions: [
        {
          type: "start_workout",
          label: gentle
            ? isEn
              ? "Start Stretch Flow"
              : "Запустить «Стретч-поток»"
            : isEn
              ? "Start Morning Sculpt"
              : "Запустить «Утренний Скульпт»",
          detail: isEn ? "Adapted to your cycle phase" : "Адаптировано под вашу фазу",
          targetId: gentle ? "wk-stretch-flow" : "wk-morning-sculpt",
        },
      ],
    };
  }

  if (
    q.includes("еда") ||
    q.includes("ужин") ||
    q.includes("обед") ||
    q.includes("белок") ||
    q.includes("калор") ||
    q.includes("питан") ||
    q.includes("поесть") ||
    q.includes("meal") ||
    q.includes("dinner") ||
    q.includes("lunch") ||
    q.includes("protein") ||
    q.includes("food") ||
    q.includes("eat")
  ) {
    const rawPrimary =
      remainingProtein >= 30
        ? ctx.recipes.find((r) => r.id === "rec-wild-salmon-tahini") ?? ctx.recipes[0]
        : ctx.recipes.find((r) => r.id === "rec-harvest-glow-bowl") ?? ctx.recipes[0];
    const rawSnack =
      ctx.recipes.find((r) => r.id === "rec-cacao-protein-elixir") ?? ctx.recipes[1];
    const primary = localizeRecipe(rawPrimary, lang);
    const snack = localizeRecipe(rawSnack, lang);

    return {
      content: isEn
        ? `Today's diary currently shows ${caloriesToday} kcal and ${proteinToday} g protein. You have about ${remainingCal} kcal and ${remainingProtein} g protein left toward your daily goal. Your best pick right now is "${primary.title}" (${primary.calories} kcal, ${primary.protein} g protein) for steady energy and muscle repair.`
        : `Сейчас в вашем дневнике ${caloriesToday} ккал и ${proteinToday} г белка. До суточной цели остаётся около ${remainingCal} ккал и ${remainingProtein} г белка. Лучший выбор сейчас: «${primary.title}» (${primary.calories} ккал, ${primary.protein} г белка) для ровной энергии и восстановления мышц.`,
      actions: [
        {
          type: "log_recipe",
          label: isEn ? `Log: ${primary.title}` : `Записать: ${primary.title}`,
          detail: isEn
            ? `${primary.calories} kcal · ${primary.protein} g protein`
            : `${primary.calories} ккал · ${primary.protein} г белка`,
          targetId: primary.id,
        },
        {
          type: "log_recipe",
          label: isEn ? `Log: ${snack.title}` : `Записать: ${snack.title}`,
          detail: isEn
            ? `${snack.calories} kcal · ${snack.protein} g protein`
            : `${snack.calories} ккал · ${snack.protein} г белка`,
          targetId: snack.id,
        },
      ],
    };
  }

  if (
    q.includes("сон") ||
    q.includes("устал") ||
    q.includes("стресс") ||
    q.includes("вечер") ||
    q.includes("дыхан") ||
    q.includes("медитац") ||
    q.includes("sleep") ||
    q.includes("tired") ||
    q.includes("stress") ||
    q.includes("evening") ||
    q.includes("breath")
  ) {
    return {
      content: isEn
        ? `I hear you, ${firstName}. Let's protect your nervous system tonight: switch to Evening Breath & Deep Sleep (16 min) or step into the Mind Sanctuary for 3D 4-7-8 breathwork and warm rain ambience.`
        : `Понимаю, ${firstName}. При таком запросе важно беречь нервную систему: давайте переключимся на «Вечернее дыхание и глубокий сон» (16 мин) или перейдём в зал Осознанности с 3D-дыханием 4-7-8 и тёплым шумом дождя.`,
      actions: [
        {
          type: "start_workout",
          label: isEn ? "Evening Breath & Sleep" : "Вечернее дыхание и сон",
          detail: isEn ? "16 min · 4-7-8 & gentle floor stretch" : "16 мин · 4-7-8 и мягкая растяжка",
          targetId: "wk-candlelit-unwind",
        },
        {
          type: "open_mind",
          label: isEn ? "Open Mind Sanctuary" : "Открыть зал Осознанности",
          detail: isEn ? "3D breathwork & sleep sounds" : "3D-дыхание и звуки сна",
          targetId: "/mind",
        },
      ],
    };
  }

  if (
    q.includes("обзор") ||
    q.includes("недел") ||
    q.includes("прогресс") ||
    q.includes("индекс") ||
    q.includes("отчёт") ||
    q.includes("progress") ||
    q.includes("week") ||
    q.includes("review") ||
    q.includes("score")
  ) {
    const mins = ctx.workoutLogs.slice(0, 7).reduce((s, l) => s + l.durationMin, 0);
    return {
      content: isEn
        ? `Your intelligent weekly review, ${firstName}: Wellness Score ${score.overall}/100 (Sleep ${score.sleepScore}, Recovery ${score.recoveryScore}%, Movement ${score.movementScore}), weekly progress ${weeklyPct}%, ${ctx.user.streakDays}-day streak, ${mins} active minutes, and ${steps.toLocaleString("en-US")} steps today. Biggest quick win right now: +${Math.max(250, ctx.user.dailyWaterTargetMl - waterMl)} ml of water and one Pilates flow.`
        : `Ваш интеллектуальный обзор недели, ${firstName}: Индекс благополучия ${score.overall}/100 (Сон ${score.sleepScore}, Восстановление ${score.recoveryScore}%, Движение ${score.movementScore}), прогресс недели ${weeklyPct}%, серия ${ctx.user.streakDays} дней, ${mins} активных минут и ${steps.toLocaleString("ru-RU")} шагов сегодня. Главная точка роста на сегодня: +${Math.max(250, ctx.user.dailyWaterTargetMl - waterMl)} мл воды и одна сессия пилатеса.`,
      actions: [
        {
          type: "start_workout",
          label: isEn ? "Start Morning Sculpt" : "Начать «Утренний Скульпт»",
          detail: isEn ? "25 min · Lifts Wellness Score" : "25 мин · Повысит Индекс благополучия",
          targetId: "wk-morning-sculpt",
        },
        {
          type: "add_water",
          label: isEn ? "Add +250 ml water" : "Добавить +250 мл воды",
          detail: isEn
            ? `${waterMl} / ${ctx.user.dailyWaterTargetMl} ml`
            : `${waterMl} / ${ctx.user.dailyWaterTargetMl} мл`,
          targetId: "250",
        },
      ],
    };
  }

  const suggestedWorkoutId = ctx.user.travelMode
    ? "wk-hotel-reset"
    : ctx.user.recoveryMode
      ? "wk-candlelit-unwind"
      : "wk-morning-sculpt";
  const rawSuggested =
    ctx.workouts.find((w) => w.id === suggestedWorkoutId) ?? ctx.workouts[0];
  const suggestedWorkout = localizeWorkout(rawSuggested, lang);

  return {
    content: isEn
      ? `Got it, ${firstName}. Based on your live metrics (Score ${score.overall}/100, recovery ${ctx.checkin?.recoveryScore ?? 82}%, resting HR ${ctx.user.restingHr} bpm, ${proteinToday} g protein today), your ideal next step is "${suggestedWorkout.title}" (${suggestedWorkout.durationMin} min) and a glass of water.`
      : `Услышал вас, ${firstName}. По вашим живым показателям (Индекс ${score.overall}/100, восстановление ${ctx.checkin?.recoveryScore ?? 82}%, пульс покоя ${ctx.user.restingHr} уд/мин, белок сегодня ${proteinToday} г) оптимальный шаг прямо сейчас: «${suggestedWorkout.title}» (${suggestedWorkout.durationMin} мин) и стакан чистой воды.`,
    actions: [
      {
        type: "start_workout",
        label: isEn ? `Start: ${suggestedWorkout.title}` : `Начать: ${suggestedWorkout.title}`,
        detail: isEn
          ? `${suggestedWorkout.durationMin} min · ${suggestedWorkout.displayCategory}`
          : `${suggestedWorkout.durationMin} мин · ${suggestedWorkout.category}`,
        targetId: suggestedWorkout.id,
      },
      {
        type: "add_water",
        label: isEn ? "Log +250 ml water" : "Записать +250 мл воды",
        detail: isEn
          ? `${waterMl} / ${ctx.user.dailyWaterTargetMl} ml`
          : `${waterMl} / ${ctx.user.dailyWaterTargetMl} мл`,
        targetId: "250",
      },
      {
        type: "open_mind",
        label: isEn ? "Breathwork & Calm" : "Дыхание и медитация",
        detail: isEn ? "Unwind in 5 minutes" : "Снять напряжение за 5 мин",
        targetId: "/mind",
      },
    ],
  };
}
