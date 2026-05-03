"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function Login() {
  const router = useRouter();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const res = await signIn("credentials", {
      redirect: false,
      email: form.email,
      password: form.password,
    });

    if (res?.error) {
      setError(res.error);
    } else {
      router.push("/");
      router.refresh();
    }
  };

  return (
    <div className="row justify-content-center mt-5 animate-fade-in">
      <div className="col-md-6 col-lg-4">
        <h2 className="text-center mb-4 fw-bold">Welcome Back</h2>
        {error && <div className="alert alert-danger">{error}</div>}
        <form onSubmit={handleSubmit} className="card p-4 p-md-5 shadow-lg border-0 bg-transparent" style={{backdropFilter: "blur(12px)", backgroundColor: "rgba(30, 41, 59, 0.7)"}}>
          <div className="mb-4">
            <label className="form-label text-muted">Email Address</label>
            <input 
              type="email" 
              className="form-control form-control-lg bg-dark text-white border-secondary" 
              value={form.email} 
              onChange={e => setForm({ ...form, email: e.target.value })} 
              required 
            />
          </div>
          <div className="mb-4">
            <label className="form-label text-muted">Password</label>
            <input 
              type="password" 
              className="form-control form-control-lg bg-dark text-white border-secondary" 
              value={form.password} 
              onChange={e => setForm({ ...form, password: e.target.value })} 
              required 
            />
          </div>
          <button type="submit" className="btn btn-primary w-100 btn-lg rounded-pill mb-4">Log In</button>
          
          <div className="position-relative mb-4">
             <hr className="border-secondary" />
             <span className="position-absolute top-50 start-50 translate-middle px-2 text-muted" style={{backgroundColor: "rgb(25, 33, 48)"}}>or log in with</span>
          </div>

          <div className="d-flex gap-3 mb-4">
            <button type="button" className="btn btn-outline-light w-100 rounded-pill" onClick={() => signIn("github", { callbackUrl: "/" })}>GitHub</button>
            <button type="button" className="btn btn-outline-danger w-100 rounded-pill" onClick={() => signIn("google", { callbackUrl: "/" })}>Google</button>
          </div>
          
          <p className="text-center text-muted">
            Don&apos;t have an account? <Link href="/register" className="text-primary text-decoration-none">Create one</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
