export type Lang = "ru" | "en";

export const UI_COPY = {
  ru: {
    nav: {
      home: "Главная",
      studio: "Сегодня",
      programs: "Тренировки",
      nutrition: "Питание",
      mind: "Осознанность",
      coach: "ИИ-Коуч",
      community: "Клуб",
      ecosystem: "Экосистема",
      profile: "Профиль",
      signIn: "Войти",
      download: "Скачать",
    },
    hero: {
      eyebrow: "ВАША ПЕРСОНАЛЬНАЯ ВЕЛНЕС-ОС",
      titleLine1: "платформа",
      titleLine2: "благополучия",
      subtitle:
        "Растяжка, пилатес, ИИ-сканер питания, дыхание, трекер восстановления и персональный ИИ-коуч в одном спокойном пространстве.",
      ctaAuthed: "Открыть мой день",
      ctaGuest: "Начать путь",
      explore: "Смотреть программы",
      playDemo: "Запустить тренировку",
    },
    stats: [
      { value: "500+", label: "Тренировок" },
      { value: "30+", label: "Программ" },
      { value: "50K+", label: "Участников" },
      { value: "4.9", label: "Рейтинг App Store", star: true },
    ],
    pillars: {
      eyebrow: "ВСЁ В ОДНОМ",
      titleLine1: "Личный тренер, нутрициолог",
      titleLine2: "и велнес-коуч в вашем кармане.",
      subtitle:
        "welchi объединяет адаптивные тренировки, ИИ-анализ питания и осанки, практики осознанности и премиальную экосистему заботы о себе.",
      learnMore: "Экосистема и ретриты",
    },
    programsBand: {
      eyebrow: "ПРОГРАММЫ",
      title: "Программы под каждую цель",
      viewAll: "Все программы",
    },
    tiers: {
      eyebrow: "ТАРИФЫ WELCHI",
      title: "Выберите свой уровень доступа",
      subtitle:
        "Переключайте тариф мгновенно в локальной базе данных, чтобы протестировать возможности подписки.",
    },
  },
  en: {
    nav: {
      home: "Home",
      studio: "Today",
      programs: "Train",
      nutrition: "Nutrition",
      mind: "Mind",
      coach: "AI Coach",
      community: "Community",
      ecosystem: "Ecosystem",
      profile: "Profile",
      signIn: "Sign In",
      download: "Get App",
    },
    hero: {
      eyebrow: "YOUR PERSONAL WELLNESS OS",
      titleLine1: "wellness",
      titleLine2: "platform",
      subtitle:
        "Stretching, Pilates, AI nutrition scanner, breathwork, recovery tracking, and 24/7 AI coaching unified in one calm luxury experience.",
      ctaAuthed: "Open Today",
      ctaGuest: "Start Your Journey",
      explore: "Explore Programs",
      playDemo: "Launch Session",
    },
    stats: [
      { value: "500+", label: "Workouts" },
      { value: "30+", label: "Programs" },
      { value: "50K+", label: "Active Members" },
      { value: "4.9", label: "App Store Rating", star: true },
    ],
    pillars: {
      eyebrow: "ALL-IN-ONE",
      titleLine1: "Personal trainer, nutritionist",
      titleLine2: "and wellness coach in your pocket.",
      subtitle:
        "welchi brings together adaptive workouts, AI meal and posture analysis, mental calm rituals, and a curated luxury lifestyle ecosystem.",
      learnMore: "Explore Ecosystem & Retreats",
    },
    programsBand: {
      eyebrow: "PROGRAMS",
      title: "Programs for every goal",
      viewAll: "View All Programs",
    },
    tiers: {
      eyebrow: "MEMBERSHIP TIERS",
      title: "Choose your level of access",
      subtitle:
        "Switch tiers directly in your local browser database to experience member perks across the platform.",
    },
  },
} as const;
