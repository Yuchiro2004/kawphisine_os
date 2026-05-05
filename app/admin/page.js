'use client';

import { useEffect, useState } from 'react';
import { fetchMenuData, updateMenuData } from '@/api/jsonbin';
// import '@/app/style.css';
import '@/app/admin.css';

const EMPTY = { name: '', desc: '', icon: '☕', price: '', stock: '', category: '' };

export default function AdminPage() {
  const [data,         setData]         = useState(null);
  const [tab,          setTab]          = useState('products'); // 'products' | 'orders'
  const [loading,      setLoading]      = useState(true);
  const [saving,       setSaving]       = useState(false);
  const [msg,          setMsg]          = useState('');
  const [form,         setForm]         = useState(EMPTY);
  const [editId,       setEditId]       = useState(null);   // id of item being edited
  const [showForm,     setShowForm]     = useState(false);
  const [expandOrder,  setExpandOrder]  = useState(null);

  // Load data
  function load() {
    setLoading(true);
    fetchMenuData()
      .then((d) => { setData(d); setLoading(false); })
      .catch(() => setLoading(false));
  }
  useEffect(load, []);

  // Flatten all items from all categories
  function allItems() {
    if (!data) return [];
    return data.categories.flatMap((cat) =>
      (data[cat] || []).map((item) => ({ ...item, category: cat }))
    );
  }

  // Save data back to JSONBin
  async function save(newData, successMsg) {
    setSaving(true);
    try {
      await updateMenuData(newData);
      setData(newData);
      flash(successMsg || 'Saved!');
    } catch {
      flash('❌ Save failed.', true);
    } finally {
      setSaving(false);
    }
  }

  function flash(text, isError = false) {
    setMsg({ text, isError });
    setTimeout(() => setMsg(''), 3000);
  }

  // ── Add / Edit product ────────────────────────────────────
  function openAdd() {
    setForm({ ...EMPTY, category: data.categories[0] || '' });
    setEditId(null);
    setShowForm(true);
  }

  function openEdit(item) {
    setForm({
      name:     item.name,
      desc:     item.desc || '',
      icon:     item.icon || '☕',
      price:    item.price,
      stock:    item.stock ?? '',
      category: item.category,
    });
    setEditId(item.id);
    setShowForm(true);
  }

  async function submitForm() {
    if (!form.name || !form.price || !form.category) {
      flash('❌ Name, price and category are required.', true);
      return;
    }

    const newData = structuredClone(data);
    const item = {
      id:    editId ?? Date.now(),
      name:  form.name.trim(),
      desc:  form.desc.trim(),
      icon:  form.icon.trim() || '☕',
      price: Number(form.price),
      stock: form.stock === '' ? undefined : Number(form.stock),
    };

    if (editId) {
      // Find and replace in old category
      for (const cat of newData.categories) {
        const idx = newData[cat].findIndex((p) => p.id === editId);
        if (idx !== -1) {
          // If category changed, move it
          if (cat !== form.category) {
            newData[cat].splice(idx, 1);
            newData[form.category] = [...(newData[form.category] || []), item];
          } else {
            newData[cat][idx] = item;
          }
          break;
        }
      }
    } else {
      newData[form.category] = [...(newData[form.category] || []), item];
    }

    await save(newData, editId ? '✅ Product updated!' : '✅ Product added!');
    setShowForm(false);
    setEditId(null);
    setForm(EMPTY);
  }

  // ── Delete ────────────────────────────────────────────────
  async function deleteItem(item) {
    if (!confirm(`Delete "${item.name}"?`)) return;
    const newData = structuredClone(data);
    newData[item.category] = newData[item.category].filter((p) => p.id !== item.id);
    await save(newData, '✅ Product deleted.');
  }

  // ── Quick stock edit ──────────────────────────────────────
  async function updateStock(item, newStock) {
    const newData = structuredClone(data);
    const list = newData[item.category];
    const idx  = list.findIndex((p) => p.id === item.id);
    if (idx !== -1) list[idx].stock = Number(newStock);
    await save(newData, '✅ Stock updated.');
  }

  if (loading) {
    return (
      <div className="adm-page">
        <div className="loading-state"><div className="spinner" /><p>Loading…</p></div>
      </div>
    );
  }

  const items  = allItems();
  const orders = [...(data?.orders || [])].reverse(); // newest first

  return (
    <div className="adm-page">
      {/* Nav */}
      <nav className="adm-nav">
        <a href="/" className="adm-logo">☕ KawPhiSine</a>
        <span className="adm-nav-label">Admin Dashboard</span>
      </nav>

      <div className="adm-body">
        {/* Toast */}
        {msg && (
          <div className={`adm-toast${msg.isError ? ' adm-toast-err' : ''}`}>
            {msg.text}
          </div>
        )}

        {/* Tabs */}
        <div className="adm-tabs">
          <button className={`adm-tab${tab === 'products' ? ' active' : ''}`} onClick={() => setTab('products')}>
            📦 Products
          </button>
          <button className={`adm-tab${tab === 'orders' ? ' active' : ''}`} onClick={() => setTab('orders')}>
            📋 Orders
            {orders.length > 0 && <span className="adm-badge">{orders.length}</span>}
          </button>
        </div>

        {/* ── PRODUCTS ─────────────────────────────────── */}
        {tab === 'products' && (
          <div>
            <div className="adm-section-bar">
              <h2 className="adm-section-title">Menu Products</h2>
              <button className="adm-btn adm-btn-green" onClick={openAdd} disabled={saving}>
                + Add Product
              </button>
            </div>

            {/* Add / Edit form */}
            {showForm && (
              <div className="adm-form-card">
                <h3 className="adm-form-title">{editId ? 'Edit Product' : 'Add New Product'}</h3>
                <div className="adm-form-grid">
                  <div className="adm-field">
                    <label>Name *</label>
                    <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Iced Latte" />
                  </div>
                  <div className="adm-field">
                    <label>Category *</label>
                    <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                      {data.categories.map((c) => (
                        <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
                      ))}
                    </select>
                  </div>
                  <div className="adm-field">
                    <label>Price (฿) *</label>
                    <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="80" />
                  </div>
                  <div className="adm-field">
                    <label>Stock <small>(blank = unlimited)</small></label>
                    <input type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} placeholder="10" />
                  </div>
                  <div className="adm-field">
                    <label>Icon (emoji)</label>
                    <input value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} placeholder="☕" maxLength={4} />
                  </div>
                  <div className="adm-field adm-field-full">
                    <label>Description</label>
                    <input value={form.desc} onChange={(e) => setForm({ ...form, desc: e.target.value })} placeholder="Short description" />
                  </div>
                </div>
                <div className="adm-form-actions">
                  <button className="adm-btn adm-btn-dark" onClick={submitForm} disabled={saving}>
                    {saving ? 'Saving…' : editId ? 'Update' : 'Add Product'}
                  </button>
                  <button className="adm-btn adm-btn-ghost" onClick={() => { setShowForm(false); setEditId(null); }}>
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* Products table */}
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Icon</th>
                    <th>Name</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => {
                    const oos = item.stock !== undefined && item.stock === 0;
                    return (
                      <tr key={item.id} className={oos ? 'adm-row-oos' : ''}>
                        <td className="adm-td-icon">{item.icon}</td>
                        <td>
                          <strong>{item.name}</strong>
                          {oos && <span className="adm-oos-chip">Out of Stock</span>}
                          {item.desc && <div className="adm-td-desc">{item.desc}</div>}
                        </td>
                        <td className="adm-td-cat">{item.category}</td>
                        <td>฿{item.price}</td>
                        <td>
                          <input
                            className="adm-stock-input"
                            type="number"
                            defaultValue={item.stock ?? ''}
                            placeholder="∞"
                            onBlur={(e) => {
                              const val = e.target.value;
                              const cur = item.stock ?? '';
                              if (val !== String(cur)) updateStock(item, val);
                            }}
                          />
                        </td>
                        <td>
                          <div className="adm-actions">
                            <button className="adm-btn adm-btn-sm adm-btn-blue" onClick={() => openEdit(item)}>Edit</button>
                            <button className="adm-btn adm-btn-sm adm-btn-red"  onClick={() => deleteItem(item)}>Delete</button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── ORDERS ───────────────────────────────────── */}
        {tab === 'orders' && (
          <div>
            <div className="adm-section-bar">
              <h2 className="adm-section-title">Order History</h2>
              <span className="adm-count">{orders.length} orders</span>
            </div>

            {orders.length === 0 ? (
              <div className="adm-empty">
                <span>📋</span>
                <p>No orders yet.</p>
              </div>
            ) : (
              <div className="adm-orders">
                {orders.map((order) => {
                  const open = expandOrder === order.id;
                  return (
                    <div key={order.id} className="adm-order-card">
                      <div className="adm-order-header" onClick={() => setExpandOrder(open ? null : order.id)}>
                        <div className="adm-order-left">
                          <strong>{order.orderNum}</strong>
                          <span className="adm-order-date">
                            {new Date(order.createdAt).toLocaleString('th-TH', {
                              dateStyle: 'medium', timeStyle: 'short',
                            })}
                          </span>
                        </div>
                        <div className="adm-order-right">
                          <span className="adm-order-items">{order.items.length} item{order.items.length !== 1 ? 's' : ''}</span>
                          <span className="adm-order-total">฿{order.total}</span>
                          <span className="adm-order-chevron">{open ? '▲' : '▼'}</span>
                        </div>
                      </div>

                      {open && (
                        <div className="adm-order-body">
                          {order.items.map((item, i) => (
                            <div className="adm-order-item" key={i}>
                              <span>{item.qty}× {item.name}</span>
                              <span>฿{item.price * item.qty}</span>
                            </div>
                          ))}
                          <div className="adm-order-item adm-order-item-total">
                            <span>Total</span>
                            <span>฿{order.total}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
