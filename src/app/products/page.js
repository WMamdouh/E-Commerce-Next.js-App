"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";

export default function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [inStockOnly, setInStockOnly] = useState(false);
  const { data: session } = useSession();

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("q", search.trim());
      if (selectedCategory) params.set("category", selectedCategory);
      if (minPrice !== "") params.set("minPrice", minPrice);
      if (maxPrice !== "") params.set("maxPrice", maxPrice);
      if (inStockOnly) params.set("inStock", "true");

      const res = await fetch(`/api/products?${params.toString()}`);
      const data = await res.json();
      setProducts(data || []);
    } catch (e) {
      console.error("Failed to fetch", e);
    } finally {
      setLoading(false);
    }
  }, [search, selectedCategory, minPrice, maxPrice, inStockOnly]);

  const fetchCategories = async () => {
    try {
      const res = await fetch("/api/categories");
      const data = await res.json();
      if (Array.isArray(data)) setCategories(data);
    } catch {
      setCategories([]);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleAddToCart = async (e, product) => {
    e.preventDefault();
    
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

    if (session) {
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
    } else {
      const guestCart = JSON.parse(localStorage.getItem("guest-cart") || "[]");
      const existingIdx = guestCart.findIndex((item) => String(item.productId) === String(product._id || product.id));
      if (existingIdx > -1) guestCart[existingIdx].quantity += 1;
      else {
        guestCart.push({
          productId: product._id || product.id,
          name: product.title,
          price: product.price,
          image: product.image,
          quantity: 1
        });
      }
      localStorage.setItem("guest-cart", JSON.stringify(guestCart));
    }
    window.dispatchEvent(new Event('cart-updated'));
  };

  return (
    <div className="animate-fade-in">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4">
        <div>
          <h2 className="mb-1 fw-bold">All Products</h2>
          <p className="text-muted mb-0">Browse our exclusive collection.</p>
        </div>
      </div>
      <div className="card bg-transparent border-secondary mb-4">
        <div className="card-body">
          <div className="row g-2">
            <div className="col-md-4">
              <label className="form-label text-light mb-1">Search by name</label>
              <input
                type="text"
                className="form-control bg-dark border-secondary text-white"
                placeholder="Search by product name..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <small className="text-muted">Type product title keywords (e.g. shoes, watch).</small>
            </div>
            <div className="col-md-3">
              <label className="form-label text-light mb-1">Category</label>
              <select className="form-select bg-dark border-secondary text-white" value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}>
                <option value="">All categories</option>
                {categories.map((category) => (
                  <option key={category._id} value={category.name}>{category.name}</option>
                ))}
              </select>
              <small className="text-muted">Choose a category to narrow results.</small>
            </div>
            <div className="col-md-2">
              <label className="form-label text-light mb-1">Min price ($)</label>
              <input type="number" className="form-control bg-dark border-secondary text-white" placeholder="Min $" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} min="0" />
              <small className="text-muted">Lowest product price.</small>
            </div>
            <div className="col-md-2">
              <label className="form-label text-light mb-1">Max price ($)</label>
              <input type="number" className="form-control bg-dark border-secondary text-white" placeholder="Max $" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} min="0" />
              <small className="text-muted">Highest product price.</small>
            </div>
            <div className="col-md-1 d-flex align-items-center">
              <div>
                <label className="form-label text-light mb-1 d-block">Stock</label>
                <div className="d-flex align-items-center">
                  <input className="form-check-input me-2" type="checkbox" checked={inStockOnly} onChange={(e) => setInStockOnly(e.target.checked)} />
                  <small>In stock</small>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="row g-4">
           {Array(8).fill(0).map((_, i) => (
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
            ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-5 card">
          <h4 className="text-muted my-5">No products found matching your criteria.</h4>
          <button className="btn btn-outline-primary mx-auto mb-5" style={{width: '200px'}} onClick={() => { setSearch(""); setSelectedCategory(""); setMinPrice(""); setMaxPrice(""); setInStockOnly(false); }}>Clear Filters</button>
        </div>
      ) : (
        <div className="row g-4">
          {products.map((product, i) => (
            <div className="col-md-6 col-lg-3" key={product._id || product.id} style={{ animationDelay: `${(i % 8) * 0.05}s` }}>
              <Link href={`/products/${product._id || product.id}`} className="text-decoration-none">
                <div className="card product-card animate-fade-in">
                  <div className="product-image-placeholder position-relative" style={{backgroundImage: `url(${product.image})`, backgroundSize: 'contain', backgroundRepeat: 'no-repeat', backgroundPosition: 'center', backgroundColor: '#fff', height: '220px'}}>
                     {!product.image && (product?.title?.charAt(0) || "P")}
                  </div>
                  <div className="card-body d-flex flex-column">
                    <h5 className="card-title text-truncate text-white mb-1" title={product.title}>{product.title}</h5>
                    <p className="small text-muted text-truncate mb-3">{product.category || "Premium Category"}</p>
                    <p className={`small mb-3 ${product.stock > 0 ? "text-success" : "text-danger"}`}>
                      {product.stock > 0 ? `In stock (${product.stock})` : "Out of stock"}
                    </p>
                    <div className="mt-auto d-flex justify-content-between align-items-center">
                      <span className="card-subtitle">${product.price.toFixed(2)}</span>
                      <button className="btn btn-outline-primary btn-sm rounded-pill" onClick={(e) => handleAddToCart(e, product)} disabled={product.stock <= 0}>
                        {product.stock > 0 ? "+ Add to Cart" : "Out of Stock"}
                      </button>
                    </div>
                  </div>
                </div>
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
