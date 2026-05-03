"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function SellerDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [categories, setCategories] = useState([]);
  
  // New product form
  const [newProduct, setNewProduct] = useState({
    title: "", description: "", price: 0, image: "", category: "", stock: 0
  });

  const fetchProducts = async ({ showLoading = true } = {}) => {
    if (showLoading) setLoading(true);
    const res = await fetch("/api/products");
    const data = await res.json();
    if(Array.isArray(data)) setProducts(data);
    setLoading(false);
  };

  useEffect(() => {
    let active = true;

    if (status === "authenticated" && (session.user.role === "Seller" || session.user.role === "Admin")) {
      (async () => {
        const [productsRes, categoriesRes] = await Promise.all([fetch("/api/products"), fetch("/api/categories")]);
        const [productsData, categoriesData] = await Promise.all([productsRes.json(), categoriesRes.json()]);
        if (active && Array.isArray(productsData)) setProducts(productsData);
        if (active && Array.isArray(categoriesData)) setCategories(categoriesData);
        if (active) setLoading(false);
      })();
    }

    return () => {
      active = false;
    };
  }, [status, session]);

  const handleAddProduct = async (e) => {
    e.preventDefault();
    const res = await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newProduct)
    });
    if (res.ok) {
      setIsAdding(false);
      setNewProduct({ title: "", description: "", price: 0, image: "", category: "", stock: 0 });
      fetchProducts();
    }
  };

  const handleDeleteProduct = async (id) => {
    if (confirm("Are you sure you want to delete this product?")) {
      const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
      if (res.ok) {
        setProducts(products.filter(p => p._id !== id));
      }
    }
  };

  if (status === "loading" || loading) return <div className="text-center mt-5"><div className="spinner-border text-info" /></div>;

  return (
    <div className="animate-fade-in">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
        <h2 className="fw-bold mb-0">Product Management</h2>
        <button className="btn btn-primary rounded-pill px-4 shadow-sm" onClick={() => setIsAdding(!isAdding)}>
          {isAdding ? "Cancel" : "+ Add New Product"}
        </button>
      </div>

      <div className="row g-4 mb-5">
        <div className="col-md-6">
          <div className="card border-secondary shadow-sm h-100">
            <div className="card-body p-4 d-flex flex-column justify-content-center">
              <h5 className="card-title text-muted">Total Products</h5>
              <h2 className="display-4 fw-bold text-white mb-0">{products.length}</h2>
              <p className="text-success mt-2 mb-0"><i className="bi bi-arrow-up-right me-1"></i>Active in store</p>
            </div>
          </div>
        </div>
      </div>

      {isAdding && (
        <div className="card shadow-sm border-primary mb-4 bg-dark">
          <div className="card-body p-4">
            <h5 className="mb-4">Add a New Product</h5>
            <form onSubmit={handleAddProduct}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label text-light fw-bold">Product Title <span className="text-danger">*</span></label>
                  <input type="text" className="form-control bg-dark text-white border-secondary shadow-sm" placeholder="e.g. Premium Wireless Headphones" required value={newProduct.title} onChange={e => setNewProduct({...newProduct, title: e.target.value})} />
                  <small className="text-muted mt-1 d-block">The main name displayed to customers on the storefront.</small>
                </div>
                <div className="col-md-6">
                  <label className="form-label text-light fw-bold">Price ($) <span className="text-danger">*</span></label>
                  <input type="number" step="0.01" className="form-control bg-dark text-white border-secondary shadow-sm" placeholder="e.g. 199.99" required value={newProduct.price || ""} onChange={e => setNewProduct({...newProduct, price: parseFloat(e.target.value)})} />
                  <small className="text-muted mt-1 d-block">Set the retail price in USD.</small>
                </div>
                <div className="col-md-6">
                  <label className="form-label text-light fw-bold">Category <span className="text-danger">*</span></label>
                  <select className="form-select bg-dark text-white border-secondary shadow-sm" required value={newProduct.category} onChange={e => setNewProduct({...newProduct, category: e.target.value})}>
                    <option value="">Select category</option>
                    {categories.map((category) => (
                      <option key={category._id} value={category.name}>{category.name}</option>
                    ))}
                  </select>
                  <small className="text-muted mt-1 d-block">Used to group and filter similar products.</small>
                </div>
                <div className="col-md-6">
                  <label className="form-label text-light fw-bold">Image URL <span className="text-muted fw-normal">(Optional)</span></label>
                  <input type="url" className="form-control bg-dark text-white border-secondary shadow-sm" placeholder="e.g. https://images.unsplash.com/photo-..." value={newProduct.image} onChange={e => setNewProduct({...newProduct, image: e.target.value})} />
                  <small className="text-muted mt-1 d-block">Paste a direct link to an image. Leave blank to use a fallback placeholder.</small>
                </div>
                <div className="col-md-6">
                  <label className="form-label text-light fw-bold">Stock <span className="text-danger">*</span></label>
                  <input type="number" min="0" className="form-control bg-dark text-white border-secondary shadow-sm" placeholder="e.g. 25" required value={newProduct.stock} onChange={e => setNewProduct({...newProduct, stock: Number(e.target.value)})} />
                  <small className="text-muted mt-1 d-block">Available quantity for purchase.</small>
                </div>
                <div className="col-12">
                  <label className="form-label text-light fw-bold">Detailed Description <span className="text-danger">*</span></label>
                  <textarea className="form-control bg-dark text-white border-secondary shadow-sm" rows="4" placeholder="Enter a detailed description of the product's features, dimensions, and specifications..." required value={newProduct.description} onChange={e => setNewProduct({...newProduct, description: e.target.value})}></textarea>
                  <small className="text-muted mt-1 d-block">This appears on the dedicated product page to help customers make purchasing decisions.</small>
                </div>
                <div className="col-12 mt-4 text-end">
                  <button type="submit" className="btn btn-success px-5 rounded-pill">Publish Product</button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="card shadow-sm border-secondary mb-4">
        <div className="card-body">
          <h4 className="card-title fw-bold mb-4">Store Inventory</h4>
          <div className="table-responsive">
            <table className="table table-dark table-hover align-middle border-secondary">
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Product Title</th>
                  <th>Price</th>
                  <th>Category</th>
                  <th>Stock</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.length === 0 ? (
                  <tr><td colSpan="6" className="text-center py-4 text-muted">No products found.</td></tr>
                ) : (
                  products.map(p => (
                    <tr key={p._id}>
                      <td>
                        <div className="bg-white rounded" style={{width: '40px', height: '40px', backgroundImage: `url(${p.image})`, backgroundSize: 'contain', backgroundPosition: 'center', backgroundRepeat: 'no-repeat'}}>
                          {!p.image && <span className="text-dark w-100 h-100 d-flex justify-content-center align-items-center">{p.title.charAt(0)}</span>}
                        </div>
                      </td>
                      <td className="text-truncate" style={{maxWidth: '200px'}}>{p.title}</td>
                      <td>${p.price.toFixed(2)}</td>
                      <td><span className="badge bg-secondary text-uppercase">{p.category}</span></td>
                      <td>
                        <span className={`badge ${p.stock > 0 ? "bg-success" : "bg-danger"}`}>{p.stock}</span>
                      </td>
                      <td>
                        <button className="btn btn-sm btn-outline-danger" onClick={() => handleDeleteProduct(p._id)}>Remove</button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
