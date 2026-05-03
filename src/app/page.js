"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const { data: session } = useSession();
  const router = useRouter();

  const API_URL = "/api/products";

  useEffect(() => {
    fetch(API_URL)
      .then(res => res.json())
      .then(data => {
        if(Array.isArray(data)) setFeatured(data.slice(0, 4));
      });
  }, []);

  const handleAddToCart = async (e, product) => {
    e.preventDefault();
    if (!session) {
      router.push("/login");
      return;
    }
    
    const btn = e.target;
    const originalText = btn.innerHTML;
    btn.innerHTML = "✓ Added!";
    btn.classList.add("btn-success");
    btn.classList.remove("btn-outline-primary");
    setTimeout(() => {
      btn.innerHTML = originalText;
      btn.classList.remove("btn-success");
      btn.classList.add("btn-outline-primary");
    }, 2000);

    await fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ 
        productId: product._id || product.id, 
        name: product.title, 
        price: product.price, 
        image: product.image,
        quantity: 1 
      })
    });
    window.dispatchEvent(new Event('cart-updated'));
  };

  return (
    <div className="animate-fade-in">
      <section className="hero-section">
        <h1 className="hero-title">Discover the Extraordinary</h1>
        <p className="hero-subtitle">Elevate your lifestyle with our curated collection of premium products. Experience quality without compromise.</p>
        <Link href="/products" className="btn btn-primary btn-lg rounded-pill px-5 py-3 fs-5 shadow-lg">
          Explore Collection
        </Link>
      </section>

      <section className="py-5">
        <div className="d-flex justify-content-between align-items-end mb-4">
          <h2 className="mb-0 fw-bold">Trending Now</h2>
          <Link href="/products" className="text-primary text-decoration-none">View All &rarr;</Link>
        </div>
        
        <div className="row g-4">
          {featured.length === 0 ? (
            Array(4).fill(0).map((_, i) => (
              <div className="col-md-6 col-lg-3" key={i}>
                <div className="card product-card">
                  <div className="product-image-placeholder skeleton"></div>
                  <div className="card-body">
                    <div className="skeleton mb-2" style={{height: '20px', width: '80%'}}></div>
                    <div className="skeleton mb-2" style={{height: '15px', width: '100%'}}></div>
                    <div className="skeleton" style={{height: '24px', width: '40%'}}></div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            featured.map((product, i) => (
              <div className="col-md-6 col-lg-3" key={product._id || product.id} style={{ animationDelay: `${i * 0.1}s` }}>
                <Link href={`/products/${product._id || product.id}`} className="text-decoration-none">
                  <div className="card product-card animate-fade-in">
                    <div className="product-image-placeholder" style={{backgroundImage: `url(${product.image})`, backgroundSize: 'contain', backgroundRepeat: 'no-repeat', backgroundPosition: 'center', backgroundColor: '#fff', height: '220px'}}>
                       {!product.image && (product?.title?.charAt(0) || "P")}
                    </div>
                    <div className="card-body">
                      <h5 className="card-title text-truncate text-white">{product.title}</h5>
                      <p className="small text-muted text-truncate mb-3">{product.category || "Premium Collection"}</p>
                      <p className={`small mb-3 ${product.stock > 0 ? "text-success" : "text-danger"}`}>
                        {product.stock > 0 ? `Quantity available: ${product.stock}` : "Out of stock"}
                      </p>
                      <div className="d-flex justify-content-between align-items-center">
                        <span className="card-subtitle">${product.price.toFixed(2)}</span>
                        <button className="btn btn-outline-primary btn-sm rounded-pill" onClick={(e) => handleAddToCart(e, product)} disabled={product.stock <= 0}>
                          {product.stock > 0 ? "+ Add to Cart" : "Out of Stock"}
                        </button>
                      </div>
                    </div>
                  </div>
                </Link>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
