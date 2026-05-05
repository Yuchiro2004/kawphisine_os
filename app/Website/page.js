'use client';

import { useEffect, useState } from 'react';
import { fetchMenuData, placeOrder } from '@/api/jsonbin';
import { addToCart, changeQty } from '@/components/Function';
import Layout  from '@/components/Layout';
import Tabs    from '@/components/Tabs';
import Menu    from '@/components/Menu';
import Cart    from '@/components/Cart';
import Modal   from '@/components/Modal';
import '@/app/style.css';

export default function Page() {
  const [menuData,     setMenuData]     = useState(null);
  const [cart,         setCart]         = useState({});
  const [activeFilter, setActiveFilter] = useState('all');
  const [showModal,    setShowModal]    = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState(null);
  const [ordering,     setOrdering]     = useState(false);

  useEffect(() => {
    fetchMenuData()
      .then((data) => { setMenuData(data); setLoading(false); })
      .catch((err) => { setError(err.message); setLoading(false); });
  }, []);

  function handleAddItem(item) {
    setCart((prev) => addToCart(prev, item));
  }

  function handleQtyChange(id, delta) {
    setCart((prev) => changeQty(prev, id, delta));
  }

  async function handlePlaceOrder() {
    setOrdering(true);
    try {
      const order = await placeOrder(cart);
      setConfirmedOrder(order);
      setShowModal(true);
      // Refresh menu to show updated stock
      const fresh = await fetchMenuData();
      setMenuData(fresh);
    } catch {
      alert('Could not place order. Please try again.');
    } finally {
      setOrdering(false);
    }
  }

  function handleModalClose() {
    setShowModal(false);
    setConfirmedOrder(null);
    setCart({});
  }

  if (loading) {
    return (
      <div className="loading-state">
        <div className="spinner" />
        <p>Loading menu…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-state">
        <p>Could not load menu.</p>
        <small>{error}</small>
        <button onClick={() => window.location.reload()}>Try again</button>
      </div>
    );
  }

  return (
    <div>
      <Layout>
        <div className="main">
          <div className="header">
            <h1>The KawPhiSine Cafe</h1>
            <p>Order freshly made from our kitchen</p>
          </div>

          <Tabs
            categories={menuData.categories}
            active={activeFilter}
            onSelect={setActiveFilter}
          />

          <Menu
            menuData={menuData}
            filter={activeFilter}
            onAdd={handleAddItem}
          />
        </div>

        <Cart
          cart={cart}
          onQtyChange={handleQtyChange}
          onOrder={handlePlaceOrder}
          ordering={ordering}
        />
      </Layout>

      {showModal && confirmedOrder && (
        <Modal order={confirmedOrder} onClose={handleModalClose} />
      )}
    </div>
  );
}
