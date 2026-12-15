import React, { createContext, useContext, useState, useEffect } from 'react';

const CART_STORAGE_KEY = 'kirana_storefront_cart';

const CartContext = createContext(null);

const readStoredCart = () => {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState(readStoredCart);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items]);

  const addToCart = (product, qty = 1) => {
    if (!product || !product.id) return { ok: false, message: 'Invalid product' };
    const availableStock = Number(product.quantity) || 0;
    if (availableStock <= 0) {
      return { ok: false, message: `${product.name} is currently out of stock.` };
    }

    const addQty = Math.max(1, Number(qty) || 1);
    let outcome = { ok: true, message: `Added ${product.name} to cart.` };

    setItems((prev) => {
      const existing = prev.find((i) => i.productId === product.id);
      const currentQty = existing ? existing.quantity : 0;
      const nextQty = currentQty + addQty;

      if (nextQty > availableStock) {
        outcome = {
          ok: false,
          message: `Only ${availableStock} ${product.unit || 'unit'} of ${product.name} available in stock.`,
        };
        if (currentQty >= availableStock) return prev;
        if (existing) {
          return prev.map((i) =>
            i.productId === product.id
              ? { ...i, quantity: availableStock, maxStock: availableStock, price: Number(product.price) }
              : i
          );
        }
        return [
          ...prev,
          {
            productId: product.id,
            name: product.name,
            category: product.category,
            price: Number(product.price),
            unit: product.unit || 'unit',
            maxStock: availableStock,
            quantity: availableStock,
          },
        ];
      }

      if (existing) {
        return prev.map((i) =>
          i.productId === product.id
            ? {
                ...i,
                quantity: nextQty,
                maxStock: availableStock,
                price: Number(product.price),
                name: product.name,
                category: product.category,
                unit: product.unit || 'unit',
              }
            : i
        );
      }

      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          category: product.category,
          price: Number(product.price),
          unit: product.unit || 'unit',
          maxStock: availableStock,
          quantity: addQty,
        },
      ];
    });

    return outcome;
  };

  const updateQuantity = (productId, nextQty, liveStock) => {
    const qty = Number(nextQty);
    if (!Number.isFinite(qty) || qty <= 0) {
      removeFromCart(productId);
      return;
    }
    setItems((prev) =>
      prev.map((i) => {
        if (i.productId !== productId) return i;
        const cap = liveStock !== undefined ? Number(liveStock) : Number(i.maxStock) || qty;
        const clamped = Math.max(1, Math.min(qty, cap > 0 ? cap : qty));
        return { ...i, quantity: clamped, maxStock: cap };
      })
    );
  };

  const syncWithCatalog = (products) => {
    if (!Array.isArray(products) || products.length === 0) return;
    const byId = new Map(products.map((p) => [p.id, p]));
    setItems((prev) =>
      prev
        .map((item) => {
          const fresh = byId.get(item.productId);
          if (!fresh) return item;
          const stock = Number(fresh.quantity) || 0;
          return {
            ...item,
            name: fresh.name,
            category: fresh.category,
            price: Number(fresh.price),
            unit: fresh.unit || 'unit',
            maxStock: stock,
            quantity: stock > 0 ? Math.min(item.quantity, stock) : item.quantity,
          };
        })
    );
  };

  const removeFromCart = (productId) => {
    setItems((prev) => prev.filter((i) => i.productId !== productId));
  };

  const clearCart = () => {
    setItems([]);
  };

  const itemCount = items.reduce((sum, i) => sum + (Number(i.quantity) || 0), 0);
  const subtotal = items.reduce((sum, i) => sum + (Number(i.price) || 0) * (Number(i.quantity) || 0), 0);

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        subtotal,
        addToCart,
        updateQuantity,
        syncWithCatalog,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
};
