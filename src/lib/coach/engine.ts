import { computeWeeklyProgressPercent, computeWellnessScore } from "@/lib/db";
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

const CYCLE_LABELS: Record<UserProfile["cyclePhase"], string> = {
  menstrual: "менструальной фазе (рекомендую мягкую растяжку и тепло)",
  follicular: "фолликулярной фазе (идеальное время для пилатеса и прогресса)",
  ovulation: "фазе овуляции (пик энергии для силовой с гирей)",
  luteal: "лютеиновой фазе (фокус на осанку, магний и спокойное восстановление)",
};

export function generateCoachReply(
  prompt: string,
  ctx: CoachContextSnapshot
): { content: string; actions: CoachAction[] } {
  const q = prompt.toLowerCase();
  const firstName = ctx.user.name.split(" ")[0];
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
    q.includes("back")
  ) {
    return {
      content: `${firstName}, напряжение в грудном отделе и плечах быстрее всего снимается через мягкую декомпрессию. Рекомендую 20-минутную сессию «Декомпрессия спины и плеч» сегодня и проверку осанки через ИИ-анализ. Запустить практику можно одним нажатием ниже.`,
      actions: [
        {
          type: "start_workout",
          label: "Запустить Декомпрессию спины",
          detail: "20 мин · Осанка и лёгкость",
          targetId: "wk-desk-decompression",
        },
        {
          type: "enroll_program",
          label: "Записаться на «Осанка и Лёгкость»",
          detail: "21 день · Кинезио-программа",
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
    q.includes("hotel")
  ) {
    return {
      content: `Для поездок и перелётов идеально подходит Режим путешествий, ${firstName}. Короткий 15-минутный лимфодренажный комплекс «Экспресс-перезагрузка в отеле» не требует инвентаря и снимает отёчность за один сет, плюс обязательно добавьте +500 мл воды.`,
      actions: [
        {
          type: "start_workout",
          label: "Экспресс-перезагрузка в отеле",
          detail: "15 мин · Без инвентаря",
          targetId: "wk-hotel-reset",
        },
        {
          type: "add_water",
          label: "Добавить +500 мл воды",
          detail: "Профилактика отёков после дороги",
          targetId: "500",
        },
      ],
    };
  }

  if (
    q.includes("цикл") ||
    q.includes("женск") ||
    q.includes("фаз") ||
    q.includes("cycle")
  ) {
    return {
      content: `${firstName}, вы сейчас в ${CYCLE_LABELS[ctx.user.cyclePhase]}. Я автоматически подстроил рекомендации по нагрузке: прислушивайтесь к уровню восстановления (${ctx.checkin?.recoveryScore ?? 82}%) и добавляйте магний и тёплые белковые блюда.`,
      actions: [
        {
          type: "start_workout",
          label:
            ctx.user.cyclePhase === "menstrual" || ctx.user.cyclePhase === "luteal"
              ? "Запустить «Стретч-поток»"
              : "Запустить «Утренний Скульпт»",
          detail: "Адаптировано под вашу фазу",
          targetId:
            ctx.user.cyclePhase === "menstrual" || ctx.user.cyclePhase === "luteal"
              ? "wk-stretch-flow"
              : "wk-morning-sculpt",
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
    q.includes("protein")
  ) {
    const primary =
      remainingProtein >= 30
        ? ctx.recipes.find((r) => r.id === "rec-wild-salmon-tahini") ?? ctx.recipes[0]
        : ctx.recipes.find((r) => r.id === "rec-harvest-glow-bowl") ?? ctx.recipes[0];
    const snack = ctx.recipes.find((r) => r.id === "rec-cacao-protein-elixir") ?? ctx.recipes[1];

    return {
      content: `Сейчас в вашем дневнике ${caloriesToday} ккал и ${proteinToday} г белка. До суточной цели остаётся около ${remainingCal} ккал и ${remainingProtein} г белка. Лучший выбор сейчас: «${primary.title}» (${primary.calories} ккал, ${primary.protein} г белка) для ровной энергии и восстановления мышц.`,
      actions: [
        {
          type: "log_recipe",
          label: `Записать: ${primary.title}`,
          detail: `${primary.calories} ккал · ${primary.protein} г белка`,
          targetId: primary.id,
        },
        {
          type: "log_recipe",
          label: `Записать: ${snack.title}`,
          detail: `${snack.calories} ккал · ${snack.protein} г белка`,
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
    q.includes("stress")
  ) {
    return {
      content: `Понимаю, ${firstName}. При таком запросе важно беречь нервную систему: давайте переключимся на «Вечернее дыхание и глубокий сон» (16 мин) или перейдём в зал Осознанности с 3D-дыханием 4-7-8 и тёплым шумом дождя.`,
      actions: [
        {
          type: "start_workout",
          label: "Вечернее дыхание и сон",
          detail: "16 мин · 4-7-8 и мягкая растяжка",
          targetId: "wk-candlelit-unwind",
        },
        {
          type: "open_mind",
          label: "Открыть зал Осознанности",
          detail: "3D-дыхание и звуки сна",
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
    q.includes("week")
  ) {
    const mins = ctx.workoutLogs.slice(0, 7).reduce((s, l) => s + l.durationMin, 0);
    return {
      content: `Ваш интеллектуальный обзор недели, ${firstName}: Индекс благополучия ${score.overall}/100 (Сон ${score.sleepScore}, Восстановление ${score.recoveryScore}%, Движение ${score.movementScore}), прогресс недели ${weeklyPct}%, серия ${ctx.user.streakDays} дней, ${mins} активных минут и ${steps.toLocaleString("ru-RU")} шагов сегодня. Главная точка роста на сегодня: +${Math.max(250, ctx.user.dailyWaterTargetMl - waterMl)} мл воды и одна сессия пилатеса.`,
      actions: [
        {
          type: "start_workout",
          label: "Начать «Утренний Скульпт»",
          detail: "25 мин · Повысит Индекс благополучия",
          targetId: "wk-morning-sculpt",
        },
        {
          type: "add_water",
          label: "Добавить +250 мл воды",
          detail: `${waterMl} / ${ctx.user.dailyWaterTargetMl} мл`,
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
  const suggestedWorkout =
    ctx.workouts.find((w) => w.id === suggestedWorkoutId) ?? ctx.workouts[0];

  return {
    content: `Услышал вас, ${firstName}. По вашим живым показателям (Индекс ${score.overall}/100, восстановление ${ctx.checkin?.recoveryScore ?? 82}%, пульс покоя ${ctx.user.restingHr} уд/мин, белок сегодня ${proteinToday} г) оптимальный шаг прямо сейчас: «${suggestedWorkout.title}» (${suggestedWorkout.durationMin} мин) и стакан чистой воды.`,
    actions: [
      {
        type: "start_workout",
        label: `Начать: ${suggestedWorkout.title}`,
        detail: `${suggestedWorkout.durationMin} мин · ${suggestedWorkout.category}`,
        targetId: suggestedWorkout.id,
      },
      {
        type: "add_water",
        label: "Записать +250 мл воды",
        detail: `${waterMl} / ${ctx.user.dailyWaterTargetMl} мл`,
        targetId: "250",
      },
      {
        type: "open_mind",
        label: "Дыхание и медитация",
        detail: "Снять напряжение за 5 мин",
        targetId: "/mind",
      },
    ],
  };
}
