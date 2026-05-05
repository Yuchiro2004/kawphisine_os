'use client';

import { calcTotal, calcItemCount } from './Function';

export default function Cart({ cart, onQtyChange, onOrder, ordering }) {
  const items  = Object.values(cart);
  const total  = calcTotal(cart);
  const count  = calcItemCount(cart);
  const isEmpty = items.length === 0;

  return (
    <div className="sidebar">
      <div className="cart-title">Your Order</div>
      <div className="cart-subtitle">
        {isEmpty ? 'Nothing added yet' : `${count} item${count !== 1 ? 's' : ''} in cart`}
      </div>

      <div className="cart-items">
        {isEmpty ? (
          <div className="empty-state">
            <span className="empty-icon">🛒</span>
            <div className="empty-text">Tap + on any item<br />to add to your order</div>
          </div>
        ) : (
          items.map((item) => (
            <CartItem key={item.id} item={item} onQtyChange={onQtyChange} />
          ))
        )}
      </div>

      {!isEmpty && (
        <div id="cart-summary">
          <div className="divider" />
          <div className="total-row">
            <span className="total-label">Total</span>
            <span className="total-amount">฿{total}</span>
          </div>
        </div>
      )}

      <button
        className="order-btn"
        disabled={isEmpty || ordering}
        onClick={onOrder}
      >
        {ordering ? 'Placing…' : 'Place Order'}
      </button>
    </div>
  );
}

function CartItem({ item, onQtyChange }) {
  return (
    <div className="cart-item">
      <span className="ci-icon">{item.icon}</span>
      <div className="ci-info">
        <div className="ci-name">{item.name}</div>
        <div className="ci-price">฿{item.price} each</div>
        <div className="ci-qty">
          <button className="qty-btn" onClick={() => onQtyChange(item.id, -1)}>−</button>
          <span className="qty-num">{item.qty}</span>
          <button className="qty-btn" onClick={() => onQtyChange(item.id, 1)}>+</button>
        </div>
      </div>
    </div>
  );
}
