"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function Checkout() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [cart, setCart] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [guestInfo, setGuestInfo] = useState({ name: "", email: "", address: "" });
  const [shippingAddress, setShippingAddress] = useState({ street: "", city: "", state: "", zip: "", country: "" });
  const [placingOrder, setPlacingOrder] = useState(false);
  const [error, setError] = useState("");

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
        if (active) setCart({ items: guestItems });
      })();
    }
    return () => { active = false; };
  }, [status]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setPlacingOrder(true);

    const items = cart?.items?.map(i => ({
      product: i.productId,
      name: i.name,
      quantity: i.quantity,
      price: i.price
    })) || [];

    let paymentReference = "";
    if (paymentMethod === "Stripe") {
      const paymentRes = await fetch("/api/checkout/stripe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items })
      });
      const paymentData = await paymentRes.json();
      if (!paymentRes.ok) {
        setPlacingOrder(false);
        setError(paymentData.message || "Stripe payment intent failed");
        return;
      }
      paymentReference = paymentData.clientSecret || "stripe-intent-created";
    }
    if (paymentMethod === "PayPal") {
      const paymentRes = await fetch("/api/checkout/paypal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: grandTotal })
      });
      const paymentData = await paymentRes.json();
      if (!paymentRes.ok) {
        setPlacingOrder(false);
        setError(paymentData.message || "PayPal setup failed");
        return;
      }
      paymentReference = paymentData.provider || "paypal-order-created";
    }
    if (paymentMethod === "Razorpay") {
      const paymentRes = await fetch("/api/checkout/razorpay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: grandTotal })
      });
      const paymentData = await paymentRes.json();
      if (!paymentRes.ok) {
        setPlacingOrder(false);
        setError(paymentData.message || "Razorpay setup failed");
        return;
      }
      paymentReference = paymentData.provider || "razorpay-order-created";
    }

    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items,
        paymentMethod,
        paymentReference,
        shippingAddress,
        guestInfo: session ? undefined : guestInfo
      })
    });

    const data = await res.json();
    setPlacingOrder(false);

    if (!res.ok) {
      setError(data.message || "Failed to place order");
    } else {
      if (!session) {
        localStorage.removeItem("guest-cart");
        window.dispatchEvent(new Event('cart-updated'));
        router.push("/products");
        return;
      }
      router.push("/profile");
    }
  };

  if (status === "loading" || !cart) return <div className="text-center mt-5"><div className="spinner-border text-primary" /></div>;
  if (!cart || !cart.items || cart.items.length === 0) return <div className="text-center mt-5 card p-5 bg-transparent border-dashed"><h4 className="text-muted">Your cart is empty.</h4></div>;

  const subtotal = cart?.items?.reduce((acc, item) => acc + (item.price * item.quantity), 0) || 0;
  const shippingFee = subtotal >= 100 ? 0 : 10;
  const taxAmount = subtotal * 0.08;
  const discountAmount = 0;
  const grandTotal = subtotal + shippingFee + taxAmount - discountAmount;

  return (
    <div className="animate-fade-in row g-4">
      <div className="col-lg-8">
        <h4 className="mb-4 fw-bold">Checkout</h4>
        {error && <div className="alert alert-danger">{error}</div>}
        <form onSubmit={handleSubmit}>
          {!session && (
            <div className="card shadow-sm mb-4 border-secondary">
              <div className="card-body">
                <h5 className="card-title fw-bold">Guest Information</h5>
                <div className="row g-3 mt-2">
                  <div className="col-md-6">
                    <label className="form-label">Name</label>
                    <input type="text" className="form-control" value={guestInfo.name} onChange={e => setGuestInfo({...guestInfo, name: e.target.value})} required />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Email</label>
                    <input type="email" className="form-control" value={guestInfo.email} onChange={e => setGuestInfo({...guestInfo, email: e.target.value})} required />
                  </div>
                  <div className="col-12">
                    <label className="form-label">Address</label>
                    <input type="text" className="form-control" value={guestInfo.address} onChange={e => setGuestInfo({...guestInfo, address: e.target.value})} required />
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="card shadow-sm mb-4 border-secondary">
            <div className="card-body">
              <h5 className="card-title fw-bold">Shipping Address</h5>
              <div className="row g-3 mt-2">
                <div className="col-12">
                  <label className="form-label">Street</label>
                  <input type="text" className="form-control" value={shippingAddress.street} onChange={e => setShippingAddress({...shippingAddress, street: e.target.value})} required />
                </div>
                <div className="col-md-6">
                  <label className="form-label">City</label>
                  <input type="text" className="form-control" value={shippingAddress.city} onChange={e => setShippingAddress({...shippingAddress, city: e.target.value})} required />
                </div>
                <div className="col-md-6">
                  <label className="form-label">State</label>
                  <input type="text" className="form-control" value={shippingAddress.state} onChange={e => setShippingAddress({...shippingAddress, state: e.target.value})} required />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Zip Code</label>
                  <input type="text" className="form-control" value={shippingAddress.zip} onChange={e => setShippingAddress({...shippingAddress, zip: e.target.value})} required />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Country</label>
                  <input type="text" className="form-control" value={shippingAddress.country} onChange={e => setShippingAddress({...shippingAddress, country: e.target.value})} required />
                </div>
              </div>
            </div>
          </div>
          
          <div className="card shadow-sm mb-4 border-secondary">
            <div className="card-body">
              <h5 className="card-title fw-bold mb-4">Payment Method</h5>
              <div className="form-check mb-3">
                <input className="form-check-input" type="radio" name="paymentMethod" value="COD" checked={paymentMethod === "COD"} onChange={() => setPaymentMethod("COD")} />
                <label className="form-check-label text-white">Cash on Delivery</label>
              </div>
              <div className="form-check mb-3">
                <input className="form-check-input" type="radio" name="paymentMethod" value="Stripe" checked={paymentMethod === "Stripe"} onChange={() => setPaymentMethod("Stripe")} />
                <label className="form-check-label text-white">Credit/Debit Card (Stripe)</label>
              </div>
              <div className="form-check mb-3">
                <input className="form-check-input" type="radio" name="paymentMethod" value="PayPal" checked={paymentMethod === "PayPal"} onChange={() => setPaymentMethod("PayPal")} />
                <label className="form-check-label text-white">PayPal</label>
              </div>
              <div className="form-check mb-3">
                <input className="form-check-input" type="radio" name="paymentMethod" value="Razorpay" checked={paymentMethod === "Razorpay"} onChange={() => setPaymentMethod("Razorpay")} />
                <label className="form-check-label text-white">Razorpay</label>
              </div>
              <div className="form-check">
                <input className="form-check-input" type="radio" name="paymentMethod" value="Wallet" checked={paymentMethod === "Wallet"} onChange={() => setPaymentMethod("Wallet")} />
                <label className="form-check-label text-white">Wallet</label>
              </div>
              {paymentMethod === "Stripe" && <small className="text-muted d-block mt-3">Stripe payment intent will be verified server-side before capture.</small>}
              {paymentMethod === "PayPal" && <small className="text-muted d-block mt-3">PayPal order flow can be completed after order confirmation.</small>}
              {paymentMethod === "Razorpay" && <small className="text-muted d-block mt-3">Razorpay order verification should be completed via signature validation.</small>}
            </div>
          </div>
          <button className="btn btn-primary w-100 btn-lg rounded-pill" type="submit" disabled={placingOrder}>
            {placingOrder ? "Placing Order..." : "Place Order"}
          </button>
        </form>
      </div>
      <div className="col-lg-4">
         <div className="card shadow-sm border-secondary sticky-top" style={{top: '100px'}}>
          <div className="card-body">
            <h5 className="card-title">Order Summary</h5>
            <hr className="border-secondary" />
            <ul className="list-group mb-3 border-0">
              {cart?.items?.map(item => (
                <li className="list-group-item d-flex justify-content-between lh-sm bg-transparent px-0 border-secondary" key={item.productId}>
                  <div>
                    <h6 className="my-0 text-white text-truncate" style={{maxWidth: '200px'}}>{item.name}</h6>
                    <small className="text-muted">x{item.quantity}</small>
                  </div>
                  <span className="text-primary fw-bold">${(item.price * item.quantity).toFixed(2)}</span>
                </li>
              ))}
            </ul>
            <hr className="border-secondary" />
            <div className="d-flex justify-content-between mb-2">
              <span className="text-muted">Subtotal</span>
              <strong>${subtotal.toFixed(2)}</strong>
            </div>
            <div className="d-flex justify-content-between mb-2">
              <span className="text-muted">Shipping</span>
              <strong>{shippingFee === 0 ? "Free" : `$${shippingFee.toFixed(2)}`}</strong>
            </div>
            <div className="d-flex justify-content-between mb-2">
              <span className="text-muted">Tax (8%)</span>
              <strong>${taxAmount.toFixed(2)}</strong>
            </div>
            <div className="d-flex justify-content-between mb-2">
              <span className="text-muted">Discount</span>
              <strong>-${discountAmount.toFixed(2)}</strong>
            </div>
            <hr className="border-secondary" />
            <div className="d-flex justify-content-between font-weight-bold fs-5">
              <span>Total</span>
              <strong className="text-primary">${grandTotal.toFixed(2)}</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
