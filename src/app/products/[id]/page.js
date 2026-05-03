"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Link from "next/link";

export default function ProductDetails() {
  const { id } = useParams();
  const router = useRouter();
  const { data: session } = useSession();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState(false);
  const [addedSuccess, setAddedSuccess] = useState(false);
  const [quantity, setQuantity] = useState(1);

  const [reviews, setReviews] = useState([
    {
      id: 1,
      name: "John Doe",
      initials: "JD",
      color: "bg-primary",
      rating: 5,
      text: "Absolutely love this product! The quality exceeded my expectations and the delivery was surprisingly fast. Highly recommended.",
      date: "2 days ago"
    },
    {
      id: 2,
      name: "Sarah Williams",
      initials: "SW",
      color: "bg-info",
      rating: 4,
      text: "Great value for the price. It feels very premium. Taking off one star because the packaging was slightly dented, but the item itself is perfect.",
      date: "1 week ago"
    }
  ]);
  const [isWritingReview, setIsWritingReview] = useState(false);
  const [reviewText, setReviewText] = useState("");
  const [reviewRating, setReviewRating] = useState(5);

  useEffect(() => {
    fetch(`/api/products/${id}`)
      .then(res => res.json())
      .then(data => {
        if(!data.message) setProduct(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
      
    fetch(`/api/reviews?productId=${id}`)
      .then(res => res.json())
      .then(data => {
        if(Array.isArray(data)) {
           const mapped = data.map(r => ({
             id: r._id,
             name: r.name,
             initials: (r.name.charAt(0) || "U").toUpperCase(),
             color: "bg-success",
             rating: r.rating,
             text: r.text,
             date: new Date(r.createdAt).toLocaleDateString()
           }));
           setReviews(mapped);
        }
      });
  }, [id]);

  const handleAddToCart = async () => {
    if (!product || product.stock <= 0) return;
    setAddingToCart(true);
    
    try {
      if (session) {
        await fetch("/api/cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            productId: product._id || product.id,
            name: product.title,
            price: product.price,
            image: product.image,
            quantity
          })
        });
      } else {
        const guestCart = JSON.parse(localStorage.getItem("guest-cart") || "[]");
        const existingIdx = guestCart.findIndex((item) => String(item.productId) === String(product._id || product.id));
        if (existingIdx > -1) guestCart[existingIdx].quantity += quantity;
        else {
          guestCart.push({
            productId: product._id || product.id,
            name: product.title,
            price: product.price,
            image: product.image,
            quantity
          });
        }
        localStorage.setItem("guest-cart", JSON.stringify(guestCart));
      }
      
      window.dispatchEvent(new Event('cart-updated'));
      
      setAddedSuccess(true);
      setTimeout(() => setAddedSuccess(false), 2000);
    } catch (error) {
      console.error("Failed to add to cart", error);
    } finally {
      setAddingToCart(false);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!reviewText.trim()) return;

    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: id, rating: reviewRating, text: reviewText })
    });
    
    if (res.ok) {
      const r = await res.json();
      const newReview = {
        id: r._id,
        name: r.name,
        initials: (r.name.charAt(0) || "U").toUpperCase(),
        color: "bg-success",
        rating: r.rating,
        text: r.text,
        date: "Just now"
      };

      setReviews([newReview, ...reviews]);
      setReviewText("");
      setReviewRating(5);
      setIsWritingReview(false);
    }
  };

  if (loading) return (
    <div className="d-flex justify-content-center align-items-center" style={{height: "60vh"}}>
      <div className="spinner-border text-primary" style={{width: "3rem", height: "3rem"}} />
    </div>
  );
  
  if (!product) return <div className="text-center mt-5 card p-5"><h3 className="text-muted">Product not found</h3></div>;

  return (
    <div className="animate-fade-in">
      <nav aria-label="breadcrumb" className="mb-4">
        <ol className="breadcrumb">
          <li className="breadcrumb-item"><Link href="/products" className="text-decoration-none text-muted">Products</Link></li>
          <li className="breadcrumb-item"><Link href="#" className="text-decoration-none text-muted">{product.category}</Link></li>
          <li className="breadcrumb-item active text-white" aria-current="page" style={{maxWidth: '200px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{product.title}</li>
        </ol>
      </nav>

      <div className="card p-4 p-md-5 mb-5 border-0 shadow-lg" style={{background: 'linear-gradient(145deg, rgba(30, 41, 59, 0.8), rgba(15, 23, 42, 0.9))'}}>
        <div className="row g-5">
          <div className="col-md-6">
            <div className="product-image-placeholder rounded-4 shadow-sm" style={{ backgroundImage: `url(${product.image})`, backgroundSize: 'contain', backgroundRepeat: 'no-repeat', backgroundPosition: 'center', backgroundColor: '#fff', height: "450px", fontSize: "4rem" }}>
              {!product.image && (product?.title?.charAt(0) || "P")}
            </div>
          </div>
          <div className="col-md-6 d-flex flex-column justify-content-center">
            <span className="badge bg-primary text-uppercase px-3 py-2 mb-3 rounded-pill align-self-start">
              {product.category || "Premium Item"}
            </span>
            <h1 className="fw-bold mb-2">{product.title}</h1>
            <p className="text-muted mb-4">Rating: {product.rating?.rate} ★ ({product.rating?.count} reviews)</p>
            <p className={`mb-3 ${product.stock > 0 ? "text-success" : "text-danger"}`}>
              {product.stock > 0 ? `In stock (${product.stock})` : "Currently out of stock"}
            </p>
            
            <h2 className="text-primary fw-bold mb-4">${product.price.toFixed(2)}</h2>
            
            <p className="lead mb-4 text-light" style={{fontSize: "1.1rem", opacity: 0.9}}>{product.description}</p>
            
            <hr className="border-secondary mb-4" />
            
            <div className="d-flex align-items-center gap-3">
              <div className="d-flex align-items-center bg-dark rounded-3 px-2 py-1 border border-secondary">
                <button className="btn btn-sm btn-link text-white text-decoration-none" onClick={() => setQuantity(Math.max(1, quantity - 1))}>-</button>
                <span className="px-3 fw-bold">{quantity}</span>
                <button className="btn btn-sm btn-link text-white text-decoration-none" onClick={() => setQuantity(Math.min(product.stock || 1, quantity + 1))}>+</button>
              </div>
              
              <button 
                id="add-cart-btn"
                className={`btn btn-lg flex-grow-1 ${addedSuccess ? "btn-success" : "btn-primary"}`} 
                onClick={handleAddToCart}
                disabled={addingToCart || addedSuccess || product.stock <= 0}
                style={{height: "54px"}}
              >
                {addingToCart ? "Processing..." : addedSuccess ? "✓ Added to Cart!" : product.stock <= 0 ? "Out of Stock" : "Add to Cart"}
              </button>
            </div>
          </div>
        </div>
      </div>
      
      {/* Customer Reviews Section */}
      <div className="mt-5">
        <div className="d-flex justify-content-between align-items-center border-bottom border-secondary pb-3 mb-4">
          <h3 className="fw-bold mb-0">Customer Reviews</h3>
          <button 
            className="btn btn-outline-primary rounded-pill px-4" 
            onClick={() => {
              if (!session) {
                router.push('/login');
              } else {
                setIsWritingReview(!isWritingReview);
              }
            }}
          >
            {isWritingReview ? "Cancel Review" : "Write a Review"}
          </button>
        </div>

        {isWritingReview && (
          <div className="card bg-dark border-secondary p-4 mb-4 shadow-sm animate-fade-in">
            <h5 className="mb-3 text-white">Write Your Review</h5>
            <form onSubmit={handleSubmitReview}>
              <div className="mb-3">
                <label className="form-label text-muted">Rating</label>
                <select className="form-select bg-dark text-white border-secondary" value={reviewRating} onChange={(e) => setReviewRating(Number(e.target.value))}>
                  <option value="5">★★★★★ (5/5)</option>
                  <option value="4">★★★★☆ (4/5)</option>
                  <option value="3">★★★☆☆ (3/5)</option>
                  <option value="2">★★☆☆☆ (2/5)</option>
                  <option value="1">★☆☆☆☆ (1/5)</option>
                </select>
              </div>
              <div className="mb-3">
                <label className="form-label text-muted">Your Review</label>
                <textarea 
                  className="form-control bg-dark text-white border-secondary" 
                  rows="4" 
                  placeholder="What did you like or dislike about this product?"
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  required
                ></textarea>
              </div>
              <div className="text-end">
                <button type="submit" className="btn btn-success px-4 rounded-pill">Submit Review</button>
              </div>
            </form>
          </div>
        )}
        
        <div className="row g-4">
          {reviews.map((review) => (
            <div className="col-md-6" key={review.id}>
              <div className="card h-100 p-4 border-secondary shadow-sm bg-transparent animate-fade-in">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <div className="d-flex align-items-center">
                    <div className={`rounded-circle me-3 d-flex justify-content-center align-items-center text-white fw-bold ${review.color}`} style={{width: "45px", height: "45px"}}>
                      {review.initials}
                    </div>
                    <div>
                      <strong className="fs-5 d-block text-white">{review.name}</strong>
                      <small className="text-muted">{review.date}</small>
                    </div>
                  </div>
                  <span className="badge bg-warning text-dark px-3 py-2 rounded-pill fs-6">★ {review.rating.toFixed(1)}</span>
                </div>
                <p className="mb-0 text-light opacity-75" style={{lineHeight: 1.6}}>{review.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
