"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, ShoppingBag, Plus, Minus, CheckCircle2, Sparkles } from "lucide-react";
import { checkoutCart, updateCartQty } from "@/lib/db";
import type { AtelierOrder } from "@/lib/db/types";
import { useWelchi } from "@/components/providers/WelchiProvider";

export function CartDrawer() {
  const {
    cartDrawerOpen,
    closeCartDrawer,
    cartItems,
    atelierItems,
    user,
    openAuthModal,
    notify,
  } = useWelchi();

  const [shippingAddress, setShippingAddress] = useState("Москва, ул. Малая Бронная, 24");
  const [busy, setBusy] = useState(false);
  const [receipt, setReceipt] = useState<AtelierOrder | null>(null);

  const enriched = useMemo(() => {
    const byId = new Map(atelierItems.map((i) => [i.id, i]));
    return cartItems
      .map((c) => {
        const prod = byId.get(c.itemId);
        return prod ? { cart: c, product: prod } : null;
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [cartItems, atelierItems]);

  const subtotal = enriched.reduce((sum, r) => sum + r.product.price * r.cart.quantity, 0);
  const discount = Math.round(subtotal * 0.15);
  const total = Math.max(0, subtotal - discount);

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    if (!user) {
      closeCartDrawer();
      openAuthModal("login");
      return;
    }
    setBusy(true);
    try {
      const order = await checkoutCart(user.id, shippingAddress);
      if (order) {
        setReceipt(order);
        notify(`Заказ ${order.id} подтверждён и сохранён в вашем профиле.`);
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <AnimatePresence>
      {cartDrawerOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => {
            setReceipt(null);
            closeCartDrawer();
          }}
          className="fixed inset-0 z-[82] bg-[#16100D]/65 backdrop-blur-sm flex justify-end"
        >
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md h-full bg-[#FAF7F5] text-[#2C1F1A] shadow-2xl flex flex-col border-l border-[#DBC4BB]"
          >
            <div className="p-5 border-b border-[#E7DCD5] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5 text-[#4B362F]" />
                <h2 className="font-display text-lg">Корзина Welchi Shop</h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setReceipt(null);
                  closeCartDrawer();
                }}
                aria-label="Закрыть корзину"
                className="w-9 h-9 rounded-full bg-[#EFE7E1] hover:bg-[#E4D6CD] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {receipt ? (
                <div className="rounded-3xl bg-[#2C1F1A] text-[#FAF7F5] p-6 space-y-4">
                  <div className="w-12 h-12 rounded-full bg-[#E7B6B3]/20 flex items-center justify-center">
                    <CheckCircle2 className="w-6 h-6 text-[#E7B6B3]" />
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-widest text-[#E7B6B3]">
                      Заказ подтверждён
                    </p>
                    <h3 className="font-display text-xl mt-1">{receipt.id}</h3>
                    <p className="text-xs text-[#DBC4BB]/80 mt-1">
                      Заказ сохранён в вашей локальной истории покупок IndexedDB.
                    </p>
                  </div>
                  <div className="space-y-2 border-t border-white/10 pt-3 text-sm">
                    {receipt.items.map((it) => (
                      <div key={it.itemId} className="flex justify-between text-[#DBC4BB]">
                        <span>
                          {it.quantity}x {it.name}
                        </span>
                        <span className="tabular-nums">${it.price * it.quantity}</span>
                      </div>
                    ))}
                    <div className="flex justify-between text-[#FAF7F5] font-semibold pt-2 border-t border-white/10">
                      <span>Итого (привилегия 15%)</span>
                      <span className="tabular-nums">${receipt.total}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setReceipt(null);
                      closeCartDrawer();
                    }}
                    className="w-full py-3 rounded-full bg-[#E7B6B3] text-[#2C1F1A] font-semibold text-sm"
                  >
                    Продолжить покупки
                  </button>
                </div>
              ) : enriched.length === 0 ? (
                <div className="text-center py-14 space-y-3">
                  <div className="w-14 h-14 mx-auto rounded-full bg-[#EDE4DD] flex items-center justify-center">
                    <ShoppingBag className="w-6 h-6 text-[#8D7366]" />
                  </div>
                  <p className="font-display text-lg text-[#2C1F1A]">Корзина пока пуста</p>
                  <p className="text-sm text-[#8D7366] max-w-xs mx-auto">
                    Добавьте каучуковый коврик, термобутылку или набор пробковых мячей в разделе
                    Экосистема.
                  </p>
                </div>
              ) : (
                enriched.map(({ cart, product }) => (
                  <div
                    key={cart.id}
                    className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-white border border-[#E7DCD5]"
                  >
                    <span
                      style={{ backgroundColor: product.swatchHex }}
                      className="w-12 h-12 rounded-2xl shrink-0 border border-black/10"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-[#2C1F1A] truncate">{product.name}</p>
                      <p className="text-xs text-[#8D7366] truncate">{product.variant}</p>
                      <p className="text-xs font-semibold text-[#4B362F] mt-1 tabular-nums">
                        ${product.price * cart.quantity}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 bg-[#F2ECE8] rounded-full p-1">
                      <button
                        type="button"
                        onClick={() => updateCartQty(cart.id, -1)}
                        aria-label={`Уменьшить количество ${product.name}`}
                        className="w-7 h-7 rounded-full bg-white flex items-center justify-center text-[#2C1F1A]"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-6 text-center text-xs font-semibold tabular-nums">
                        {cart.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(cart.id, 1)}
                        aria-label={`Увеличить количество ${product.name}`}
                        className="w-7 h-7 rounded-full bg-white flex items-center justify-center text-[#2C1F1A]"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {!receipt && enriched.length > 0 && (
              <form
                onSubmit={handleCheckout}
                className="p-5 bg-white border-t border-[#E7DCD5] space-y-3.5"
              >
                <div>
                  <label
                    htmlFor="cart-shipping"
                    className="block text-[11px] font-semibold uppercase tracking-wider text-[#8D7366] mb-1"
                  >
                    Адрес доставки
                  </label>
                  <input
                    id="cart-shipping"
                    name="shippingAddress"
                    type="text"
                    required
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F5] border border-[#DBC4BB] text-sm text-[#2C1F1A]"
                  />
                </div>
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-[#8D7366]">
                    <span>Подытог</span>
                    <span className="tabular-nums">${subtotal}</span>
                  </div>
                  <div className="flex justify-between text-[#4B362F]">
                    <span className="flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-[#8D7366]" /> Скидка участника (15%)
                    </span>
                    <span className="tabular-nums">-${discount}</span>
                  </div>
                  <div className="flex justify-between text-base font-semibold text-[#2C1F1A] pt-1.5 border-t border-[#EFE7E1]">
                    <span>К оплате</span>
                    <span className="tabular-nums">${total}</span>
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full py-3.5 rounded-full bg-[#2C1F1A] hover:bg-[#4B362F] text-[#FAF7F5] font-medium text-sm transition-colors disabled:opacity-60"
                >
                  {busy ? "Оформляем..." : `Оформить заказ ($${total})`}
                </button>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
