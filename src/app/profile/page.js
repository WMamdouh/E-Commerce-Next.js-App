"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function Profile() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [orders, setOrders] = useState(null);

  useEffect(() => {
    if (status === "authenticated") {
      fetch("/api/orders")
        .then(res => res.json())
        .then(data => {
          setOrders(data);
        });
    }
  }, [status]);

  if (status === "loading" || (status === "authenticated" && !orders)) return <div className="text-center mt-5"><div className="spinner-border" /></div>;

  if (!session) {
    return (
      <div className="text-center mt-5">
        <h4>Please login to view your profile</h4>
        <button className="btn btn-primary mt-3" onClick={() => router.push("/login")}>Login</button>
      </div>
    );
  }

  return (
    <div>
      <h2 className="mb-4">My Profile</h2>
      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <h5 className="card-title">Account Details</h5>
          <p className="mb-1"><strong>Name:</strong> {session.user.name}</p>
          <p className="mb-1"><strong>Email:</strong> {session.user.email}</p>
          <p className="mb-1"><strong>Role:</strong> {session.user.role}</p>
        </div>
      </div>

      <h4>Order History</h4>
      {orders.length === 0 ? (
        <p>You have no past orders.</p>
      ) : (
        <div className="table-responsive">
          <table className="table table-bordered table-hover">
            <thead className="table-light">
              <tr>
                <th>Order ID</th>
                <th>Date</th>
                <th>Total Amount</th>
                <th>Payment Method</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(order => (
                <tr key={order._id}>
                  <td>{order._id}</td>
                  <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                  <td>${order.totalAmount?.toFixed(2)}</td>
                  <td>{order.paymentMethod}</td>
                  <td><span className={`badge ${order.status === 'delivered' ? 'bg-success' : 'bg-warning text-dark'}`}>{order.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
