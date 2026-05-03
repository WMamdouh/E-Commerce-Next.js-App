"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";

export default function AdminDashboard() {
  const { data: session, status } = useSession();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [newUser, setNewUser] = useState({ name: "", email: "", password: "", role: "Customer" });
  const [categories, setCategories] = useState([]);
  const [newCategory, setNewCategory] = useState({ name: "", description: "" });
  const [errorMsg, setErrorMsg] = useState("");

  const fetchUsers = () => {
    fetch("/api/admin/users")
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setUsers(data);
        setLoading(false);
      });
  };

  const fetchCategories = () => {
    fetch("/api/categories")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setCategories(data);
      });
  };

  useEffect(() => {
    if (status === "authenticated" && session?.user?.role === "Admin") {
      fetchUsers();
      fetchCategories();
    }
  }, [status, session]);

  const handleAddUser = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newUser)
    });
    
    if (res.ok) {
      setIsAdding(false);
      setNewUser({ name: "", email: "", password: "", role: "Customer" });
      fetchUsers();
    } else {
      const data = await res.json();
      setErrorMsg(data.message || "Failed to create user");
    }
  };

  const handleDeleteUser = async (id) => {
    if (confirm("Soft delete this user? They will no longer be able to login.")) {
      const res = await fetch(`/api/admin/users/${id}`, { method: "DELETE" });
      if (res.ok) {
        setUsers(users.filter(u => u._id !== id));
      } else {
        const data = await res.json();
        alert(data.message || "Failed to delete user");
      }
    }
  };

  const handleUserAction = async (id, action) => {
    const res = await fetch(`/api/admin/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action })
    });
    if (res.ok) {
      fetchUsers();
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    const res = await fetch("/api/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newCategory)
    });
    if (res.ok) {
      setNewCategory({ name: "", description: "" });
      fetchCategories();
    }
  };

  const handleDeleteCategory = async (id) => {
    const res = await fetch(`/api/categories/${id}`, { method: "DELETE" });
    if (res.ok) fetchCategories();
  };

  if (status === "loading" || loading) return <div className="text-center mt-5"><div className="spinner-border text-primary" /></div>;

  return (
    <div className="animate-fade-in">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold d-inline-block me-3">Admin Dashboard</h2>
          <span className="badge bg-warning text-dark px-3 py-2 fs-6 rounded-pill shadow-sm align-top">
            <i className="bi bi-shield-lock-fill me-2"></i>Super Administrator
          </span>
        </div>
        <button className="btn btn-primary rounded-pill px-4 shadow-sm" onClick={() => setIsAdding(!isAdding)}>
          {isAdding ? "Cancel" : "+ Add New User"}
        </button>
      </div>

      <div className="row g-4 mb-5">
        <div className="col-md-4">
          <div className="card border-0 shadow-sm bg-primary text-white" style={{background: 'linear-gradient(45deg, #4f46e5, #3b82f6)'}}>
            <div className="card-body p-4">
              <h5 className="card-title opacity-75">Total Users</h5>
              <h2 className="display-4 fw-bold mb-0">{users.length}</h2>
              <p className="mb-0 mt-2"><small>Registered accounts</small></p>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card border-0 shadow-sm text-white" style={{background: 'linear-gradient(45deg, #10b981, #059669)'}}>
            <div className="card-body p-4">
              <h5 className="card-title opacity-75">Platform Status</h5>
              <h2 className="display-4 fw-bold mb-0">Online</h2>
              <p className="mb-0 mt-2"><small>All systems operational</small></p>
            </div>
          </div>
        </div>
      </div>

      {isAdding && (
        <div className="card shadow-sm border-primary mb-4 bg-dark">
          <div className="card-body p-4">
            <h5 className="mb-4">Create New User Account</h5>
            {errorMsg && <div className="alert alert-danger py-2">{errorMsg}</div>}
            <form onSubmit={handleAddUser}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label text-muted">Full Name</label>
                  <input type="text" className="form-control bg-dark text-white border-secondary" required value={newUser.name} onChange={e => setNewUser({...newUser, name: e.target.value})} />
                </div>
                <div className="col-md-6">
                  <label className="form-label text-muted">Email Address</label>
                  <input type="email" className="form-control bg-dark text-white border-secondary" required value={newUser.email} onChange={e => setNewUser({...newUser, email: e.target.value})} />
                </div>
                <div className="col-md-6">
                  <label className="form-label text-muted">Password</label>
                  <input type="password" className="form-control bg-dark text-white border-secondary" required minLength="6" value={newUser.password} onChange={e => setNewUser({...newUser, password: e.target.value})} />
                </div>
                <div className="col-md-6">
                  <label className="form-label text-muted">Account Role</label>
                  <select className="form-select bg-dark text-white border-secondary" value={newUser.role} onChange={e => setNewUser({...newUser, role: e.target.value})}>
                    <option value="Customer">Customer</option>
                    <option value="Seller">Seller</option>
                    <option value="Admin">Admin</option>
                  </select>
                </div>
                <div className="col-12 mt-4 text-end">
                  <button type="submit" className="btn btn-success px-5 rounded-pill">Create Account</button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="card shadow-sm border-secondary mb-4">
        <div className="card-body">
          <h4 className="card-title fw-bold mb-4">Recent Users</h4>
          <div className="table-responsive">
            <table className="table table-dark table-hover align-middle">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u._id}>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td>
                      <span className={`badge ${u.role === 'Admin' ? 'bg-warning text-dark' : u.role === 'Seller' ? 'bg-info' : 'bg-secondary'}`}>
                        {u.role}
                      </span>
                    </td>
                    <td>
                      {u.isActive !== false ? (
                        <span className="text-success"><i className="bi bi-circle-fill me-1" style={{fontSize: '8px'}}></i>Active</span>
                      ) : (
                        <span className="text-danger"><i className="bi bi-circle-fill me-1" style={{fontSize: '8px'}}></i>Suspended</span>
                      )}
                      <div><small className="text-muted">{u.approvalStatus || "approved"}</small></div>
                    </td>
                    <td>
                      <button className="btn btn-sm btn-outline-success me-2" onClick={() => handleUserAction(u._id, "approve")}>Approve</button>
                      <button className="btn btn-sm btn-outline-warning me-2" onClick={() => handleUserAction(u._id, "restrict")} disabled={session?.user?.id === u._id}>Restrict</button>
                      <button className="btn btn-sm btn-outline-info me-2" onClick={() => handleUserAction(u._id, "restore")}>Restore</button>
                      <button 
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => handleDeleteUser(u._id)}
                        disabled={session?.user?.id === u._id}
                        title={session?.user?.id === u._id ? "You cannot delete your own account" : "Delete user"}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="card shadow-sm border-secondary mb-4">
        <div className="card-body">
          <h4 className="card-title fw-bold mb-4">Category Management</h4>
          <form className="row g-3 mb-4" onSubmit={handleAddCategory}>
            <div className="col-md-4">
              <input type="text" className="form-control bg-dark text-white border-secondary" placeholder="Category name" value={newCategory.name} onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })} required />
            </div>
            <div className="col-md-6">
              <input type="text" className="form-control bg-dark text-white border-secondary" placeholder="Description (optional)" value={newCategory.description} onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })} />
            </div>
            <div className="col-md-2">
              <button type="submit" className="btn btn-primary w-100">Add</button>
            </div>
          </form>
          <div className="table-responsive">
            <table className="table table-dark table-hover align-middle">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Description</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((category) => (
                  <tr key={category._id}>
                    <td>{category.name}</td>
                    <td>{category.description || "-"}</td>
                    <td>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => handleDeleteCategory(category._id)}>Delete</button>
                    </td>
                  </tr>
                ))}
                {categories.length === 0 && (
                  <tr>
                    <td colSpan="3" className="text-center text-muted">No categories created yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
