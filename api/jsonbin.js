const BIN_ID  = '69e77b9536566621a8d7c9ac';
const API_KEY = '$2a$10$9Hkk3r5ROy52prhaQoFHiOi.1fm/ZhBx5KKA.IW9LFSXRAFBp3OGO';

const BASE_URL = `https://api.jsonbin.io/v3/b/${BIN_ID}`;

// ── Read ─────────────────────────────────────────────────────
export async function fetchMenuData() {
  const res = await fetch(BASE_URL, {
    headers: { 'X-Master-Key': API_KEY, 'X-Bin-Meta': 'false' },
  });
  if (!res.ok) throw new Error(`Fetch failed: ${res.status}`);
  return res.json();
}

// ── Write (overwrite entire bin) ─────────────────────────────
export async function updateMenuData(data) {
  const res = await fetch(BASE_URL, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'X-Master-Key': API_KEY,
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(`Update failed: ${res.status}`);
  return res.json();
}

// ── Place order: reduce stock + save order record ─────────────
export async function placeOrder(cart) {
  const data = await fetchMenuData();

  // Reduce stock for each cart item
  for (const item of Object.values(cart)) {
    for (const cat of data.categories) {
      const list = data[cat];
      const idx  = list.findIndex((p) => p.id === item.id);
      if (idx !== -1 && list[idx].stock !== undefined) {
        list[idx].stock = Math.max(0, list[idx].stock - item.qty);
      }
    }
  }

  // Build order record
  const order = {
    id:         Date.now(),
    orderNum:   `#CC-${Math.floor(400 + Math.random() * 100)}`,
    items:      Object.values(cart).map((i) => ({
      id: i.id, name: i.name, qty: i.qty, price: i.price,
    })),
    total:      Object.values(cart).reduce((s, i) => s + i.price * i.qty, 0),
    createdAt:  new Date().toISOString(),
  };

  // Append to orders array
  data.orders = [...(data.orders || []), order];

  await updateMenuData(data);
  return order;
}
