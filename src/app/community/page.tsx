"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Trophy,
  Users,
  Video,
  Heart,
  Sparkles,
  Check,
  Plus,
  Send,
  Share2,
  Calendar,
} from "lucide-react";
import {
  checkInChallenge,
  createCommunityPost,
  toggleBooking,
  toggleChallengeJoin,
  toggleLikePost,
} from "@/lib/db";
import { LIVE_CLASSES } from "@/lib/db/seed";
import {
  localizeChallenge,
  localizeLiveClass,
  localizePost,
  tGroup,
} from "@/lib/i18n/catalog";
import { useWelchi } from "@/components/providers/WelchiProvider";

const GROUPS = [
  "Все группы",
  "Утренний пилатес 7:30",
  "Клуб осознанного питания",
  "Осанка без боли",
];

export default function CommunityPage() {
  const {
    lang,
    user,
    challenges,
    communityPosts,
    bookings,
    wellnessScore,
    openAuthModal,
    notify,
  } = useWelchi();

  const isEn = lang === "en";
  const [selectedGroup, setSelectedGroup] = useState("Все группы");
  const [postText, setPostText] = useState("");
  const [postGroup, setPostGroup] = useState(GROUPS[1]);

  const bookedLiveIds = useMemo(
    () => new Set(bookings.filter((b) => b.kind === "live_class").map((b) => b.targetId)),
    [bookings]
  );

  const displayChallenges = useMemo(
    () => challenges.map((c) => localizeChallenge(c, lang)),
    [challenges, lang]
  );

  const displayLiveClasses = useMemo(
    () => LIVE_CLASSES.map((lc) => localizeLiveClass(lc, lang)),
    [lang]
  );

  const visiblePosts = useMemo(() => {
    const filtered =
      selectedGroup === "Все группы"
        ? communityPosts
        : communityPosts.filter((p) => p.groupName === selectedGroup);
    return filtered.map((p) => localizePost(p, lang));
  }, [communityPosts, selectedGroup, lang]);

  async function handlePublish(e: React.FormEvent) {
    e.preventDefault();
    if (!user) {
      openAuthModal("login");
      return;
    }
    if (!postText.trim()) return;
    await createCommunityPost({
      user,
      groupName: postGroup,
      content: postText,
      metricBadge: isEn
        ? `Score ${wellnessScore.overall} · ${user.streakDays}-day streak`
        : `Индекс ${wellnessScore.overall} · Серия ${user.streakDays} дн.`,
    });
    setPostText("");
    notify(isEn ? "Your post is live in the community feed." : "Ваш пост опубликован в ленте клуба.");
  }

  async function handleQuickShareScore() {
    if (!user) {
      openAuthModal("login");
      return;
    }
    await createCommunityPost({
      user,
      groupName: GROUPS[1],
      content: isEn
        ? `Sharing today's welchi rhythm: Wellness Score ${wellnessScore.overall}/100 and a ${user.streakDays}-day streak going strong!`
        : `Делюсь своим сегодняшним ритмом в welchi: Индекс благополучия ${wellnessScore.overall}/100 и серия ${user.streakDays} дней без пропусков!`,
      metricBadge: isEn
        ? `Score ${wellnessScore.overall} · ${user.streakDays}-day streak`
        : `Индекс ${wellnessScore.overall} · Серия ${user.streakDays} дн.`,
    });
    notify(
      isEn
        ? "Your progress card has been shared with the community."
        : "Карточка вашего прогресса опубликована в сообществе."
    );
  }

  return (
    <div className="min-h-screen bg-[#F2ECE8] pb-16">
      {/* Header */}
      <section className="bg-[#1D1512] text-[#FAF7F5] border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-[#E7B6B3] flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" /> {isEn ? "WELCHI COMMUNITY" : "СООБЩЕСТВО WELCHI"}
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-light mt-2">
              {isEn ? "Consistency feels effortless together" : "Вместе легче держать ритм"}
            </h1>
            <p className="text-sm sm:text-base text-[#DBC4BB]/85 max-w-2xl mt-2">
              {isEn
                ? "Group challenges with rewards, private accountability circles, live studio classes, and daily progress sharing."
                : "Групповые челленджи с наградами, приватные круги поддержки, прямые эфиры с тренерами и обмен прогрессом."}
            </p>
          </div>

          <button
            type="button"
            onClick={handleQuickShareScore}
            className="self-start lg:self-auto px-5 py-3 rounded-full bg-[#E7B6B3] hover:bg-[#F1CBC8] text-[#2C1F1A] text-xs sm:text-sm font-semibold inline-flex items-center gap-2 shrink-0"
          >
            <Share2 className="w-4 h-4" />
            <span>
              {isEn
                ? `Share Wellness Score (${wellnessScore.overall})`
                : `Поделиться Индексом (${wellnessScore.overall})`}
            </span>
          </button>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-9 space-y-12">
        {/* Group Challenges & Rewards */}
        <section className="space-y-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#8D7366] flex items-center gap-1.5">
              <Trophy className="w-3.5 h-3.5" />{" "}
              {isEn ? "GROUP CHALLENGES & REWARDS" : "ГРУППОВЫЕ ЧЕЛЛЕНДЖИ И НАГРАДЫ"}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl text-[#2C1F1A] mt-1">
              {isEn ? "Active monthly challenges" : "Активные марафоны месяца"}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {displayChallenges.map((ch) => {
              const joined = user ? ch.joinedByUserIds.includes(user.id) : false;
              const finished = ch.progressDays >= ch.daysTotal;
              const pct = Math.min(100, Math.round((ch.progressDays / ch.daysTotal) * 100));
              return (
                <div
                  key={ch.id}
                  className="rounded-3xl bg-[#FAF7F5] border border-[#E5D9D1] p-5 flex flex-col justify-between gap-4 shadow-xs"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-1 rounded-full bg-[#EFE7E1] text-[10px] font-semibold text-[#4B362F]">
                        {ch.displayCategory}
                      </span>
                      <span className="text-xs text-[#8D7366] tabular-nums">
                        {ch.participants.toLocaleString(isEn ? "en-US" : "ru-RU")}{" "}
                        {isEn ? "members" : "участников"}
                      </span>
                    </div>
                    <h3 className="font-display text-lg text-[#2C1F1A]">{ch.title}</h3>
                    <p className="text-xs text-[#8D7366] leading-relaxed">{ch.subtitle}</p>
                    <div className="space-y-1.5 pt-1">
                      <div className="flex justify-between text-xs text-[#4B362F]">
                        <span>{isEn ? "Progress" : "Прогресс"}</span>
                        <span className="font-semibold tabular-nums">
                          {ch.progressDays} / {ch.daysTotal} {isEn ? "d" : "дн."}
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-[#EDE4DD] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#2C1F1A] transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                    <p className="text-[11px] font-medium text-[#8D7366] flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#8D7366] shrink-0" />{" "}
                      {isEn ? "Reward:" : "Награда:"} {ch.rewardBadge}
                    </p>
                  </div>

                  <div className="flex gap-2 pt-2 border-t border-[#ECE2DC]">
                    <button
                      type="button"
                      onClick={async () => {
                        if (!user) {
                          openAuthModal("login");
                          return;
                        }
                        const nowJoined = await toggleChallengeJoin(user.id, ch.id);
                        notify(
                          nowJoined
                            ? isEn
                              ? `Joined challenge "${ch.title}".`
                              : `Вы присоединились к челленджу «${ch.title}».`
                            : isEn
                              ? "Left the challenge."
                              : "Вы покинули челлендж.",
                          nowJoined ? "success" : "info"
                        );
                      }}
                      className={`flex-1 py-2.5 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1 ${
                        joined
                          ? "bg-[#E7B6B3] text-[#2C1F1A]"
                          : "bg-[#2C1F1A] text-[#FAF7F5] hover:bg-[#4B362F]"
                      }`}
                    >
                      {joined ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                      <span>
                        {joined
                          ? isEn
                            ? "Joined"
                            : "Участвую"
                          : isEn
                            ? "Join"
                            : "Участвовать"}
                      </span>
                    </button>

                    {joined && (
                      <button
                        type="button"
                        disabled={finished}
                        onClick={async () => {
                          const nextDay = await checkInChallenge(ch.id);
                          notify(
                            isEn
                              ? `Check-in logged: day ${nextDay} of ${ch.daysTotal}!`
                              : `Отметка принята: ${nextDay} из ${ch.daysTotal} дней!`
                          );
                        }}
                        className="px-4 py-2.5 rounded-full bg-[#2C1F1A] hover:bg-[#4B362F] text-[#FAF7F5] text-xs font-semibold disabled:opacity-55"
                      >
                        {finished
                          ? isEn
                            ? "Done ✓"
                            : "Готово ✓"
                          : isEn
                            ? "+1 day"
                            : "+1 день"}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Live Classes + Accountability Feed */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Live Classes Sidebar */}
          <aside className="lg:col-span-5 space-y-4">
            <div className="rounded-3xl bg-[#2C1F1A] text-[#FAF7F5] p-6 space-y-4">
              <div>
                <p className="text-xs uppercase tracking-widest text-[#E7B6B3] flex items-center gap-1.5">
                  <Video className="w-3.5 h-3.5" />{" "}
                  {isEn ? "LIVE STUDIO CLASSES" : "ПРЯМЫЕ ЭФИРЫ (LIVE CLASSES)"}
                </p>
                <h2 className="font-display text-2xl font-light mt-1">
                  {isEn ? "Upcoming live schedule" : "Расписание живых классов"}
                </h2>
              </div>

              <div className="space-y-3">
                {displayLiveClasses.map((lc) => {
                  const reserved = bookedLiveIds.has(lc.id);
                  return (
                    <div
                      key={lc.id}
                      className="rounded-2xl bg-[#211713] border border-white/10 p-4 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#4B362F] text-[#E7B6B3]">
                          {lc.category}
                        </span>
                        <span className="text-[#DBC4BB]/75 flex items-center gap-1">
                          <Calendar className="w-3 h-3" /> {lc.timeLabel}
                        </span>
                      </div>
                      <h3 className="font-display text-base text-[#FAF7F5]">{lc.title}</h3>
                      <p className="text-xs text-[#DBC4BB]/75">
                        {lc.coach} · {lc.spots}
                      </p>
                      <button
                        type="button"
                        onClick={async () => {
                          if (!user) {
                            openAuthModal("login");
                            return;
                          }
                          const res = await toggleBooking({
                            userId: user.id,
                            kind: "live_class",
                            targetId: lc.id,
                            title: lc.title,
                            subtitle: `${lc.coach} · ${lc.category}`,
                            dateLabel: lc.timeLabel,
                            priceLabel: isEn ? "Included in membership" : "Включено в подписку",
                          });
                          notify(
                            res.status === "booked"
                              ? isEn
                                ? `Spot reserved for live class "${lc.title}"!`
                                : `Место на Live-класс «${lc.title}» забронировано!`
                              : isEn
                                ? `Reservation canceled for "${lc.title}".`
                                : `Запись на «${lc.title}» отменена.`,
                            res.status === "booked" ? "success" : "info"
                          );
                        }}
                        className={`w-full py-2.5 rounded-full text-xs font-semibold transition-colors ${
                          reserved
                            ? "bg-[#E7B6B3] text-[#2C1F1A]"
                            : "bg-white/10 hover:bg-white/18 text-[#FAF7F5]"
                        }`}
                      >
                        {reserved
                          ? isEn
                            ? "Reserved ✓ (Tap to cancel)"
                            : "Вы записаны ✓ (отменить)"
                          : isEn
                            ? "Reserve Spot"
                            : "Забронировать место"}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* Private Accountability Groups & Progress Sharing Feed */}
          <div className="lg:col-span-7 space-y-5">
            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
              {GROUPS.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setSelectedGroup(g)}
                  className={`px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap ${
                    selectedGroup === g
                      ? "bg-[#2C1F1A] text-[#FAF7F5]"
                      : "bg-[#FAF7F5] border border-[#E5D9D1] text-[#4B362F]"
                  }`}
                >
                  {tGroup(g, lang)}
                </button>
              ))}
            </div>

            <form
              onSubmit={handlePublish}
              className="rounded-3xl bg-[#FAF7F5] border border-[#E5D9D1] p-5 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="community-post-group"
                  className="text-xs font-semibold uppercase tracking-wider text-[#8D7366]"
                >
                  {isEn ? "Share progress with your circle" : "Поделиться прогрессом с группой"}
                </label>
                <select
                  id="community-post-group"
                  name="postGroup"
                  value={postGroup}
                  onChange={(e) => setPostGroup(e.target.value)}
                  className="px-3 py-1.5 rounded-full bg-white border border-[#DBC4BB] text-xs text-[#2C1F1A]"
                >
                  {GROUPS.slice(1).map((g) => (
                    <option key={g} value={g}>
                      {tGroup(g, lang)}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex gap-2">
                <label htmlFor="community-post-input" className="sr-only">
                  {isEn ? "Post content" : "Текст публикации"}
                </label>
                <input
                  id="community-post-input"
                  name="communityPost"
                  type="text"
                  value={postText}
                  onChange={(e) => setPostText(e.target.value)}
                  placeholder={
                    isEn
                      ? "Share a workout win, favorite recipe, or daily ritual..."
                      : "Расскажите о тренировке, рецепте или маленькой победе..."
                  }
                  className="flex-1 px-4 py-3 rounded-full bg-white border border-[#DBC4BB] text-sm text-[#2C1F1A]"
                />
                <button
                  type="submit"
                  aria-label={isEn ? "Publish post" : "Опубликовать"}
                  className="px-5 py-3 rounded-full bg-[#2C1F1A] hover:bg-[#4B362F] text-[#E7B6B3] text-xs font-semibold inline-flex items-center gap-1.5 shrink-0"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{isEn ? "Publish" : "Опубликовать"}</span>
                </button>
              </div>
            </form>

            <div className="space-y-4">
              {visiblePosts.map((post) => {
                const liked = user ? post.likedByUserIds.includes(user.id) : false;
                return (
                  <motion.article
                    key={post.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-3xl bg-[#FAF7F5] border border-[#E5D9D1] p-5 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="w-10 h-10 rounded-full bg-[#2C1F1A] text-[#E7B6B3] text-xs font-bold flex items-center justify-center shrink-0">
                          {post.authorInitials}
                        </span>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="text-sm font-semibold text-[#2C1F1A]">
                              {post.authorName}
                            </p>
                            <span className="px-2 py-0.5 rounded-full bg-[#EFE7E1] text-[10px] font-semibold text-[#4B362F]">
                              {post.badge}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#8D7366]">{post.displayGroup}</p>
                        </div>
                      </div>
                      {post.metricBadge && (
                        <span className="hidden sm:inline-block px-3 py-1 rounded-full bg-[#2C1F1A] text-[#E7B6B3] text-[11px] font-medium">
                          {post.metricBadge}
                        </span>
                      )}
                    </div>

                    <p className="text-sm text-[#2C1F1A]/90 leading-relaxed">{post.content}</p>

                    <div className="pt-2 border-t border-[#ECE2DC] flex items-center justify-between">
                      <button
                        type="button"
                        onClick={async () => {
                          if (!user) {
                            openAuthModal("login");
                            return;
                          }
                          await toggleLikePost(user.id, post.id);
                        }}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                          liked
                            ? "bg-[#E7B6B3]/45 text-[#2C1F1A]"
                            : "bg-[#EFE7E1] text-[#4B362F] hover:bg-[#E4D6CD]"
                        }`}
                      >
                        <Heart className={`w-3.5 h-3.5 ${liked ? "fill-[#2C1F1A]" : ""}`} />
                        <span className="tabular-nums">{post.likes}</span>
                      </button>

                      {post.metricBadge && (
                        <span className="sm:hidden text-[11px] font-medium text-[#8D7366]">
                          {post.metricBadge}
                        </span>
                      )}
                    </div>
                  </motion.article>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
