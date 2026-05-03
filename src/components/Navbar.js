"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { useEffect, useState } from "react";

export default function Navbar() {
  const { data: session } = useSession();
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    typeof document !== "undefined" && require("bootstrap/dist/js/bootstrap.bundle.min.js");
  }, []);

  useEffect(() => {
    const fetchCart = () => {
      if (session) {
        fetch("/api/cart")
          .then(res => res.json())
          .then(data => {
            if (data?.items) {
              const count = data.items.reduce((acc, item) => acc + item.quantity, 0);
              setCartCount(count);
            }
          });
      } else {
        const guestItems = JSON.parse(localStorage.getItem("guest-cart") || "[]");
        const count = guestItems.reduce((acc, item) => acc + item.quantity, 0);
        setCartCount(count);
      }
    };
    
    fetchCart();
    
    window.addEventListener('cart-updated', fetchCart);
    return () => window.removeEventListener('cart-updated', fetchCart);
  }, [session]);

  return (
    <nav className="navbar navbar-expand-lg navbar-dark navbar-glass sticky-top">
      <div className="container">
        <Link className="navbar-brand d-flex align-items-center" href="/">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" className="bi bi-box-seam me-2 text-primary" viewBox="0 0 16 16">
            <path d="M8.186 1.113a.5.5 0 0 0-.372 0L1.846 3.5l2.404.961L10.404 2zm3.564 1.426L5.596 5 8 5.961 14.154 3.5zm3.25 1.7-6.5 2.6v7.922l6.5-2.6V4.24zM7.5 14.762V6.84l-6.5-2.6v7.922zM2.053 3.914l5.447 2.178v7.414l-5.447-2.178z"/>
          </svg>
          E-Shop
        </Link>
        <button className="navbar-toggler border-0" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav ms-auto align-items-center">
            <li className="nav-item me-2">
              <Link className="nav-link" href="/products">Shop</Link>
            </li>
            <li className="nav-item me-3">
              <Link className="nav-link d-flex align-items-center position-relative" href="/cart">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" className="bi bi-cart3 me-1" viewBox="0 0 16 16">
                  <path d="M0 1.5A.5.5 0 0 1 .5 1H2a.5.5 0 0 1 .485.379L2.89 3H14.5a.5.5 0 0 1 .49.598l-1 5a.5.5 0 0 1-.465.401l-9.397.472L4.415 11H13a.5.5 0 0 1 0 1H4a.5.5 0 0 1-.491-.408L2.01 3.607 1.61 2H.5a.5.5 0 0 1-.5-.5zM3.102 4l.84 4.479 9.144-.459L13.89 4zM5 12a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm7 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm-7 1a1 1 0 1 1 0 2 1 1 0 0 1 0-2zm7 0a1 1 0 1 1 0 2 1 1 0 0 1 0-2z"/>
                </svg>
                Cart
                {cartCount > 0 && (
                  <span className="position-absolute top-25 start-100 translate-middle badge rounded-pill bg-danger" style={{fontSize: '0.65rem'}}>
                    {cartCount}
                  </span>
                )}
              </Link>
            </li>
            {!session ? (
              <>
                <li className="nav-item">
                  <Link className="btn btn-outline-light btn-sm me-2 rounded-pill px-3" href="/login">Log In</Link>
                </li>
                <li className="nav-item">
                  <Link className="btn btn-primary btn-sm rounded-pill px-3" href="/register">Sign Up</Link>
                </li>
              </>
            ) : (
              <li className="nav-item dropdown">
                <a className="nav-link dropdown-toggle d-flex align-items-center" href="#" id="userDropdown" role="button" data-bs-toggle="dropdown">
                  <div className="bg-primary rounded-circle me-2 d-flex align-items-center justify-content-center" style={{width: '32px', height: '32px'}}>
                    <span className="text-white fw-bold">{session.user.name?.charAt(0) || 'U'}</span>
                  </div>
                  {session.user.name || session.user.email}
                </a>
                <ul className="dropdown-menu dropdown-menu-end dropdown-menu-dark" style={{backgroundColor: 'var(--card-bg)', backdropFilter: 'blur(10px)'}}>
                  <li><Link className="dropdown-item" href="/profile">My Profile</Link></li>
                  {session.user.role === 'Admin' && (
                    <li><Link className="dropdown-item text-warning" href="/admin">Admin Panel</Link></li>
                  )}
                  {session.user.role === 'Seller' && (
                    <li><Link className="dropdown-item text-info" href="/seller">Seller Panel</Link></li>
                  )}
                  <li><hr className="dropdown-divider" /></li>
                  <li><button className="dropdown-item text-danger" onClick={() => signOut({ callbackUrl: '/login' })}>Logout</button></li>
                </ul>
              </li>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
}
