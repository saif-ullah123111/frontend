import React, { useContext, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useGetProducts } from "../../hooks/useGetProducts";
import { ShopContext } from "../../context/shop-context";
import { FaStar, FaShoppingCart, FaArrowLeft } from "react-icons/fa";
import "./styles.css";

export const ProductDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { products } = useGetProducts(1, 1000); // Get all products to find by ID
  const { addToCart, getCartItemCount } = useContext(ShopContext);
  const [selectedImage, setSelectedImage] = useState(0);

  const product = products.find((p) => p._id === id);

  if (!product) {
    return (
      <div className="product-detail-page">
        <div className="product-not-found">
          <h2>Product Not Found</h2>
          <button onClick={() => navigate("/")}>Back to Shop</button>
        </div>
      </div>
    );
  }

  const {
    productName,
    description,
    price,
    stockQuantity,
    imageURL,
    category,
    brand,
    rating = 0,
    reviews = 0,
    discount = 0,
  } = product;

  const finalPrice = discount > 0 ? price * (1 - discount / 100) : price;
  const cartItemCount = getCartItemCount(product._id);
  const images = [imageURL]; // Can be extended for multiple images

  return (
    <div className="product-detail-page">
      <button className="back-button" onClick={() => navigate("/")}>
        <FaArrowLeft /> Back to Shop
      </button>

      <div className="product-detail-container">
        <div className="product-images">
          <div className="main-image">
            <img src={images[selectedImage]} alt={productName} />
            {discount > 0 && (
              <div className="discount-badge-large">-{discount}%</div>
            )}
          </div>
        </div>

        <div className="product-info">
          <div className="product-breadcrumb">
            <span>{category || "Electronics"}</span>
            {brand && <span> / {brand}</span>}
          </div>

          <h1 className="product-title">{productName}</h1>

          {rating > 0 && (
            <div className="product-rating-section">
              <div className="rating-stars">
                {[...Array(5)].map((_, i) => (
                  <FaStar
                    key={i}
                    className={i < Math.round(rating) ? "star-filled" : "star-empty"}
                  />
                ))}
              </div>
              <span className="rating-value">{rating.toFixed(1)}</span>
              <span className="reviews-link">({reviews} reviews)</span>
            </div>
          )}

          <div className="product-price-section">
            {discount > 0 && (
              <span className="original-price-large">${price.toFixed(2)}</span>
            )}
            <span className="current-price-large">${finalPrice.toFixed(2)}</span>
            {discount > 0 && (
              <span className="discount-text">Save ${(price - finalPrice).toFixed(2)}</span>
            )}
          </div>

          <div className="product-description-section">
            <h3>Description</h3>
            <p>{description}</p>
          </div>

          <div className="product-specs">
            <div className="spec-item">
              <span className="spec-label">Availability:</span>
              <span className={`spec-value ${stockQuantity > 0 ? "in-stock" : "out-of-stock"}`}>
                {stockQuantity > 0 ? `In Stock (${stockQuantity} available)` : "Out of Stock"}
              </span>
            </div>
            {category && (
              <div className="spec-item">
                <span className="spec-label">Category:</span>
                <span className="spec-value">{category}</span>
              </div>
            )}
            {brand && (
              <div className="spec-item">
                <span className="spec-label">Brand:</span>
                <span className="spec-value">{brand}</span>
              </div>
            )}
          </div>

          <div className="product-actions">
            <div className="quantity-selector">
              <span>Quantity: {cartItemCount > 0 ? cartItemCount : 1}</span>
            </div>
            <button
              className="add-to-cart-btn-large"
              onClick={() => addToCart(product._id)}
              disabled={stockQuantity === 0}
            >
              <FaShoppingCart />
              {stockQuantity === 0
                ? "Out of Stock"
                : cartItemCount > 0
                ? `Update Cart (${cartItemCount})`
                : "Add to Cart"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};




