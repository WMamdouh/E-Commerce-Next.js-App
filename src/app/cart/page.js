"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function Cart() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [cart, setCart] = useState(null);

  useEffect(() => {
    let active = true;
    if (status === "authenticated") {
      fetch("/api/cart")
        .then(res => res.json())
        .then(data => {
          if(active) setCart(data);
        });
    } else if (status === "unauthenticated") {
      (async () => {
        await Promise.resolve();
        const guestItems = JSON.parse(localStorage.getItem("guest-cart") || "[]");
        if (active) {
          setCart({ items: guestItems });
        }
      })();
    }
    return () => { active = false; };
  }, [status]);

  const updateQuantity = async (productId, quantity) => {
    if (status === "authenticated") {
      await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, quantity })
      });
      const res = await fetch("/api/cart");
      const data = await res.json();
      setCart(data);
    } else {
      const guestItems = JSON.parse(localStorage.getItem("guest-cart") || "[]");
      const nextItems = guestItems
        .map((item) => {
          if (String(item.productId) !== String(productId)) return item;
          return { ...item, quantity: item.quantity + quantity };
        })
        .filter((item) => item.quantity > 0);
      localStorage.setItem("guest-cart", JSON.stringify(nextItems));
      setCart({ items: nextItems });
    }
    window.dispatchEvent(new Event('cart-updated'));
  };

  const removeItem = async (productId) => {
    if (status === "authenticated") {
      await fetch("/api/cart", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId })
      });
      const res = await fetch("/api/cart");
      const data = await res.json();
      setCart(data);
    } else {
      const guestItems = JSON.parse(localStorage.getItem("guest-cart") || "[]");
      const nextItems = guestItems.filter((item) => String(item.productId) !== String(productId));
      localStorage.setItem("guest-cart", JSON.stringify(nextItems));
      setCart({ items: nextItems });
    }
    window.dispatchEvent(new Event('cart-updated'));
  };

  if (status === "loading" || !cart) return <div className="text-center mt-5"><div className="spinner-border text-primary" /></div>;

  const items = cart?.items || [];
  const subtotal = items.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const shipping = subtotal >= 100 || subtotal === 0 ? 0 : 10;
  const tax = subtotal * 0.08;
  const total = subtotal + shipping + tax;

  return (
    <div className="animate-fade-in">
      <h2 className="mb-4">Your Cart</h2>
      {items.length === 0 ? (
        <div className="card p-5 text-center bg-transparent border-dashed">
           <h4 className="text-muted">Your cart is empty.</h4>
           <button className="btn btn-primary mt-3 mx-auto" style={{width: '200px'}} onClick={() => router.push("/products")}>Start Shopping</button>
        </div>
      ) : (
        <div className="row g-4">
          <div className="col-lg-8">
            <ul className="list-group mb-3 shadow-sm border-0">
              {items.map(item => (
                <li className="list-group-item d-flex justify-content-between align-items-center p-3 bg-dark text-white border-secondary" key={item.productId}>
                  <div className="d-flex align-items-center">
                    {item.image && (
                       <img src={item.image} alt={item.name} className="bg-white rounded me-3 p-1" style={{width: '60px', height: '60px', objectFit: 'contain'}} />
                    )}
                    <div>
                      <h6 className="my-0 text-truncate" style={{maxWidth: '300px'}} title={item.name}>{item.name}</h6>
                      <small className="text-muted">${item.price.toFixed(2)}</small>
                    </div>
                  </div>
                  <div className="d-flex align-items-center">
                    <button className="btn btn-sm btn-outline-secondary text-white me-2" onClick={() => updateQuantity(item.productId, -1)}>-</button>
                    <span className="me-2 fw-bold" style={{width: '20px', textAlign: 'center'}}>{item.quantity}</span>
                    <button className="btn btn-sm btn-outline-secondary text-white me-4" onClick={() => updateQuantity(item.productId, 1)}>+</button>
                    <button className="btn btn-sm btn-outline-danger me-3" onClick={() => removeItem(item.productId)}>Remove</button>
                    <span className="text-primary fw-bold fs-5" style={{width: '80px', textAlign: 'right'}}>${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div className="col-lg-4">
            <div className="card shadow-sm border-secondary sticky-top" style={{top: '100px'}}>
              <div className="card-body">
                <h5 className="card-title">Order Summary</h5>
                <hr className="border-secondary" />
                <div className="d-flex justify-content-between mb-3">
                  <span className="text-muted">Subtotal</span>
                  <strong>${subtotal.toFixed(2)}</strong>
                </div>
                <div className="d-flex justify-content-between mb-3">
                  <span className="text-muted">Shipping</span>
                  <strong>{shipping === 0 ? "Free" : `$${shipping.toFixed(2)}`}</strong>
                </div>
                <div className="d-flex justify-content-between mb-3">
                  <span className="text-muted">Tax (8%)</span>
                  <strong>${tax.toFixed(2)}</strong>
                </div>
                <hr className="border-secondary" />
                <div className="d-flex justify-content-between fs-4 fw-bold">
                  <span>Total</span>
                  <span className="text-primary">${total.toFixed(2)}</span>
                </div>
                <button className="btn btn-success w-100 btn-lg mt-4" onClick={() => router.push("/checkout")}>Proceed to Checkout</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
