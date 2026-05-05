/**
 * Add an item to the cart or increment its quantity.
 */
export function addToCart(cart, item) {
  const existing = cart[item.id];
  return {
    ...cart,
    [item.id]: {
      ...item,
      qty: existing ? existing.qty + 1 : 1,
    },
  };
}

/**
 * Change quantity of a cart item by delta (+1 or -1).
 * Removes the item if qty drops to 0.
 */
export function changeQty(cart, id, delta) {
  if (!cart[id]) return cart;
  const newQty = cart[id].qty + delta;
  if (newQty <= 0) {
    const { [id]: _, ...rest } = cart;
    return rest;
  }
  return { ...cart, [id]: { ...cart[id], qty: newQty } };
}

/**
 * Calculate total price of all cart items.
 */
export function calcTotal(cart) {
  return Object.values(cart).reduce((sum, i) => sum + i.price * i.qty, 0);
}

/**
 * Count total number of individual items in cart.
 */
export function calcItemCount(cart) {
  return Object.values(cart).reduce((sum, i) => sum + i.qty, 0);
}

/**
 * Generate a short order number string.
 */
export function generateOrderNumber(base = 420) {
  return `#CC-${base + Math.floor(Math.random() * 100)}`;
}

/**
 * Estimate wait time based on order total.
 */
export function estimateWait(total) {
  return total > 200 ? '8–12 min' : '5–8 min';
}
