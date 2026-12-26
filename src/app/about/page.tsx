"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ShoppingBag,
  MapPin,
  Calendar,
  Check,
  Sparkles,
  Building2,
  UserCheck,
  Compass,
} from "lucide-react";
import { addToCart, toggleBooking } from "@/lib/db";
import { ECOSYSTEM_EXPERTS, ECOSYSTEM_RETREATS, ECOSYSTEM_STUDIOS } from "@/lib/db/seed";
import {
  localizeAtelierItem,
  localizeExpert,
  localizeRetreat,
  localizeStudio,
} from "@/lib/i18n/catalog";
import { useWelchi } from "@/components/providers/WelchiProvider";
import { WelchiMark, WelchiWordmark } from "@/components/brand/WelchiLogo";

export default function AboutEcosystemPage() {
  const { lang, atelierItems, bookings, user, openAuthModal, openCartDrawer, notify } = useWelchi();
  const isEn = lang === "en";

  const bookedTargetSet = useMemo(
    () => new Set(bookings.map((b) => `${b.kind}:${b.targetId}`)),
    [bookings]
  );

  const displayShop = useMemo(
    () => atelierItems.map((it) => localizeAtelierItem(it, lang)),
    [atelierItems, lang]
  );
  const displayRetreats = useMemo(
    () => ECOSYSTEM_RETREATS.map((r) => localizeRetreat(r, lang)),
    [lang]
  );
  const displayStudios = useMemo(
    () => ECOSYSTEM_STUDIOS.map((s) => localizeStudio(s, lang)),
    [lang]
  );
  const displayExperts = useMemo(
    () => ECOSYSTEM_EXPERTS.map((e) => localizeExpert(e, lang)),
    [lang]
  );

  async function handleAddShop(itemId: string, name: string) {
    if (!user) {
      openAuthModal("login");
      notify(
        isEn ? "Sign in to add items to your bag." : "Войдите, чтобы добавить товары в корзину.",
        "info"
      );
      return;
    }
    await addToCart(user.id, itemId);
    notify(isEn ? `Added to bag: ${name}.` : `Добавлено в корзину: ${name}.`);
    openCartDrawer();
  }

  async function handleBook(input: {
    kind: "retreat" | "studio" | "expert";
    targetId: string;
    title: string;
    subtitle: string;
    dateLabel: string;
    priceLabel: string;
  }) {
    if (!user) {
      openAuthModal("login");
      notify(
        isEn ? "Sign in to reserve or manage bookings." : "Войдите, чтобы оформить бронирование.",
        "info"
      );
      return;
    }
    const res = await toggleBooking({ userId: user.id, ...input });
    if (res.status === "booked") {
      notify(
        isEn
          ? `Booking ${res.booking.id} confirmed and saved to your profile.`
          : `Бронирование ${res.booking.id} подтверждено и добавлено в ваш профиль.`
      );
    } else {
      notify(
        isEn
          ? `Booking canceled for "${input.title}".`
          : `Бронирование «${input.title}» отменено.`,
        "info"
      );
    }
  }

  return (
    <div className="min-h-screen bg-[#F2ECE8] pb-16">
      {/* Ecosystem Hero */}
      <section className="bg-[#17100D] text-[#FAF7F5] border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-18">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <p className="text-xs uppercase tracking-[0.22em] text-[#E7B6B3] flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5" />{" "}
                {isEn ? "WELCHI LUXURY ECOSYSTEM" : "ПРЕМИАЛЬНАЯ ЭКОСИСТЕМА WELCHI"}
              </p>
              <h1 className="font-display text-3xl sm:text-5xl font-light text-[#F1D5D1] leading-[1.08]">
                {isEn
                  ? "A fusion of wellbeing and energy in motion"
                  : "Синтез благополучия и энергии в движении"}
              </h1>
              <p className="text-sm sm:text-base text-[#DBC4BB]/85 leading-relaxed max-w-2xl">
                {isEn
                  ? "Signature Welchi Shop accessories, curated wellness retreats in Bali, Marbella, and Dubai, partner Reformer Pilates studios, and private 1-on-1 concierge experts."
                  : "Фирменный магазин Welchi Shop, выездные ретриты на Бали, в Марбелье и Дубае, партнёрские студии реформер-пилатеса и личный консьерж экспертов 1-на-1."}
              </p>
              <div className="flex flex-wrap gap-2 pt-2">
                {[
                  ["#shop", "Welchi Shop"],
                  ["#retreats", isEn ? "Retreats" : "Ретриты"],
                  ["#studios", isEn ? "Studios" : "Студии"],
                  ["#experts", isEn ? "Experts & Concierge" : "Эксперты и Консьерж"],
                ].map(([href, label]) => (
                  <a
                    key={href}
                    href={href}
                    className="px-4 py-2 rounded-full bg-white/10 hover:bg-[#E7B6B3] text-[#FAF7F5] hover:text-[#2C1F1A] text-xs font-semibold transition-colors"
                  >
                    {label}
                  </a>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 rounded-3xl bg-[#2C1F1A] border border-white/12 p-6 space-y-5">
              <div className="flex items-center justify-between">
                <WelchiWordmark tone="blush" size="lg" />
                <WelchiMark variant="sand" size={50} />
              </div>
              <div className="grid grid-cols-5 items-center text-center gap-1 pt-4 border-t border-white/10">
                <div>
                  <p className="font-display text-sm text-[#E7B6B3]">wel</p>
                  <p className="text-[10px] text-[#DBC4BB]/75 mt-0.5">
                    {isEn ? "wellbeing" : "благополучие"}
                  </p>
                </div>
                <span className="text-[#8D7366]">+</span>
                <div>
                  <p className="font-display text-sm text-[#E7B6B3]">chi</p>
                  <p className="text-[10px] text-[#DBC4BB]/75 mt-0.5">
                    {isEn ? "life energy" : "энергия ци"}
                  </p>
                </div>
                <span className="text-[#8D7366]">=</span>
                <div>
                  <p className="font-display text-sm text-[#FAF7F5]">welchi</p>
                  <p className="text-[10px] text-[#DBC4BB]/75 mt-0.5">
                    {isEn ? "energy in motion" : "энергия в движении"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 space-y-16">
        {/* 1. WELCHI SHOP */}
        <section id="shop" className="scroll-mt-24 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8D7366]">
                WELCHI SHOP
              </p>
              <h2 className="font-display text-3xl text-[#2C1F1A] mt-1">
                {isEn ? "Studio objects & accessories" : "Объекты и аксессуары для практики"}
              </h2>
            </div>
            <button
              type="button"
              onClick={openCartDrawer}
              className="self-start sm:self-auto px-5 py-2.5 rounded-full bg-[#2C1F1A] text-[#FAF7F5] text-xs font-semibold inline-flex items-center gap-2"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-[#E7B6B3]" />{" "}
              {isEn ? "Open Bag (15% member perk)" : "Открыть корзину (скидка 15%)"}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {displayShop.map((item) => (
              <div
                key={item.id}
                className="rounded-3xl bg-[#FAF7F5] border border-[#E5D9D1] overflow-hidden flex flex-col justify-between shadow-xs"
              >
                <div>
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                    />
                    {item.badge && (
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#2C1F1A]/85 text-[10px] font-semibold text-[#E7B6B3]">
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <div className="p-5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-[#8D7366]">
                        {item.displayCategory}
                      </span>
                      <span
                        style={{ backgroundColor: item.swatchHex }}
                        className="w-4 h-4 rounded-full border border-black/15"
                      />
                    </div>
                    <h3 className="font-display text-lg text-[#2C1F1A]">{item.name}</h3>
                    <p className="text-xs text-[#8D7366]">{item.variant}</p>
                    <p className="text-xs text-[#4B362F]/85 leading-relaxed">{item.description}</p>
                  </div>
                </div>
                <div className="px-5 pb-5 pt-3 border-t border-[#ECE2DC] flex items-center justify-between">
                  <span className="font-display text-xl text-[#2C1F1A] tabular-nums">
                    ${item.price}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleAddShop(item.id, item.name)}
                    className="px-4 py-2 rounded-full bg-[#2C1F1A] hover:bg-[#4B362F] text-[#FAF7F5] text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <ShoppingBag className="w-3.5 h-3.5 text-[#E7B6B3]" />{" "}
                    {isEn ? "Add to Bag" : "В корзину"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 2. WELCHI RETREATS */}
        <section id="retreats" className="scroll-mt-24 space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8D7366]">
              WELCHI RETREATS
            </p>
            <h2 className="font-display text-3xl text-[#2C1F1A] mt-1">
              {isEn ? "Curated retreats around the world" : "Закрытые ретриты в лучших точках мира"}
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {displayRetreats.map((ret) => {
              const booked = bookedTargetSet.has(`retreat:${ret.id}`);
              return (
                <div
                  key={ret.id}
                  className="rounded-[1.85rem] bg-[#2C1F1A] text-[#FAF7F5] overflow-hidden flex flex-col justify-between shadow-lg"
                >
                  <div>
                    <div className="relative h-52 overflow-hidden">
                      <img src={ret.image} alt={ret.title} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#2C1F1A] via-transparent to-transparent" />
                      <span className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-[#16100D]/80 text-xs text-[#E7B6B3] inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" /> {ret.location}
                      </span>
                      <span className="absolute top-3.5 right-3.5 px-2.5 py-1 rounded-full bg-[#E7B6B3] text-[#2C1F1A] text-[10px] font-bold">
                        {isEn ? `${ret.spotsLeft} spots left` : `Осталось ${ret.spotsLeft} мест`}
                      </span>
                    </div>

                    <div className="p-5 space-y-3">
                      <h3 className="font-display text-xl">{ret.title}</h3>
                      <p className="text-xs text-[#DBC4BB] flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-[#E7B6B3]" /> {ret.dates}
                      </p>
                      <ul className="space-y-1.5 pt-1 text-xs text-[#DBC4BB]/90">
                        {ret.highlights.map((h) => (
                          <li key={h} className="flex items-start gap-2">
                            <Sparkles className="w-3.5 h-3.5 text-[#E7B6B3] shrink-0 mt-0.5" />
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="p-5 pt-3 border-t border-white/10 flex items-center justify-between gap-3">
                    <span className="font-display text-xl text-[#E7B6B3] tabular-nums">
                      {ret.price}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        handleBook({
                          kind: "retreat",
                          targetId: ret.id,
                          title: `${ret.title} (${ret.location})`,
                          subtitle: ret.location,
                          dateLabel: ret.dates,
                          priceLabel: ret.price,
                        })
                      }
                      className={`px-5 py-2.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 ${
                        booked
                          ? "bg-[#E7B6B3] text-[#2C1F1A]"
                          : "bg-white/12 hover:bg-[#E7B6B3] text-[#FAF7F5] hover:text-[#2C1F1A]"
                      }`}
                    >
                      {booked && <Check className="w-3.5 h-3.5" />}
                      <span>
                        {booked
                          ? isEn
                            ? "Booked (Cancel)"
                            : "Забронировано"
                          : isEn
                            ? "Reserve"
                            : "Забронировать"}
                      </span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 3. WELCHI STUDIO PARTNERS */}
        <section id="studios" className="scroll-mt-24 space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8D7366] flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5" /> WELCHI STUDIO
            </p>
            <h2 className="font-display text-3xl text-[#2C1F1A] mt-1">
              {isEn ? "Partner Pilates & wellness studios" : "Партнёрские студии пилатеса и велнеса"}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {displayStudios.map((st) => {
              const booked = bookedTargetSet.has(`studio:${st.id}`);
              return (
                <div
                  key={st.id}
                  className="rounded-3xl bg-[#FAF7F5] border border-[#E5D9D1] overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <img src={st.image} alt={st.name} className="w-full h-44 object-cover" />
                    <div className="p-5 space-y-1.5">
                      <p className="text-[11px] font-semibold text-[#8D7366]">{st.city}</p>
                      <h3 className="font-display text-lg text-[#2C1F1A]">{st.name}</h3>
                      <p className="text-xs text-[#4B362F]">{st.classes}</p>
                      <p className="text-xs text-[#8D7366] pt-1">
                        {isEn ? "Next slot:" : "Ближайший слот:"} <strong>{st.nextSlot}</strong>
                      </p>
                      <p className="text-[11px] text-[#4B362F]">{st.passLabel}</p>
                    </div>
                  </div>
                  <div className="px-5 pb-5">
                    <button
                      type="button"
                      onClick={() =>
                        handleBook({
                          kind: "studio",
                          targetId: st.id,
                          title: st.name,
                          subtitle: st.city,
                          dateLabel: st.nextSlot,
                          priceLabel: st.passLabel,
                        })
                      }
                      className={`w-full py-2.5 rounded-full text-xs font-semibold ${
                        booked
                          ? "bg-[#E7B6B3] text-[#2C1F1A]"
                          : "bg-[#2C1F1A] hover:bg-[#4B362F] text-[#FAF7F5]"
                      }`}
                    >
                      {booked
                        ? isEn
                          ? "Confirmed ✓ (Tap to cancel)"
                          : "Запись подтверждена ✓"
                        : isEn
                          ? "Book Studio Pass"
                          : "Записаться в студию"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 4. WELCHI EXPERTS & CONCIERGE */}
        <section id="experts" className="scroll-mt-24 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8D7366] flex items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5" /> WELCHI EXPERTS &amp; CONCIERGE
              </p>
              <h2 className="font-display text-3xl text-[#2C1F1A] mt-1">
                {isEn ? "Private 1-on-1 consultations" : "Персональные консультации 1-на-1"}
              </h2>
            </div>
            <Link
              href="/profile"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2C1F1A] hover:text-[#8D7366]"
            >
              <span>{isEn ? "My bookings in Profile" : "Мои бронирования в профиле"}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {displayExperts.map((exp) => {
              const booked = bookedTargetSet.has(`expert:${exp.id}`);
              return (
                <div
                  key={exp.id}
                  className="rounded-3xl bg-[#FAF7F5] border border-[#E5D9D1] overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <img src={exp.image} alt={exp.name} className="w-full h-48 object-cover" />
                    <div className="p-5 space-y-1.5">
                      <h3 className="font-display text-lg text-[#2C1F1A]">{exp.name}</h3>
                      <p className="text-xs font-medium text-[#8D7366]">{exp.role}</p>
                      <p className="text-xs text-[#4B362F]/85 leading-relaxed pt-1">
                        {exp.specialty}
                      </p>
                      <p className="text-xs text-[#2C1F1A] font-semibold pt-2">{exp.slot}</p>
                    </div>
                  </div>
                  <div className="px-5 pb-5 pt-3 border-t border-[#ECE2DC] flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#2C1F1A] tabular-nums">
                      {exp.price}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        handleBook({
                          kind: "expert",
                          targetId: exp.id,
                          title: isEn ? `1-on-1 Session: ${exp.name}` : `Сессия 1-на-1: ${exp.name}`,
                          subtitle: exp.role,
                          dateLabel: exp.slot,
                          priceLabel: exp.price,
                        })
                      }
                      className={`px-4 py-2 rounded-full text-xs font-semibold ${
                        booked
                          ? "bg-[#E7B6B3] text-[#2C1F1A]"
                          : "bg-[#2C1F1A] hover:bg-[#4B362F] text-[#FAF7F5]"
                      }`}
                    >
                      {booked
                        ? isEn
                          ? "Booked ✓"
                          : "Забронировано ✓"
                        : isEn
                          ? "Book Session"
                          : "Записаться"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
