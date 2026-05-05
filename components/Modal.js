'use client';

import { estimateWait } from './Function';

export default function Modal({ order, onClose }) {
  const wait = estimateWait(order.total);

  return (
    <div className="modal-overlay open">
      <div className="modal">
        <div className="modal-check">
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
            <path d="M4 11l5 5 9-9" stroke="#27500A" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <h2>Order Confirmed!</h2>
        <p>We&apos;re preparing your items now.</p>

        <div className="modal-items">
          {order.items.map((item) => (
            <div className="modal-item" key={item.id}>
              <span>{item.qty}× {item.name}</span>
              <span>฿{item.price * item.qty}</span>
            </div>
          ))}
        </div>

        <div className="modal-total">
          <span>Total</span>
          <span>฿{order.total}</span>
        </div>

        <div className="modal-order-num">
          {order.orderNum} · Est. {wait}
        </div>

        <button className="modal-close" onClick={onClose}>
          Done — New Order
        </button>
      </div>
    </div>
  );
}
