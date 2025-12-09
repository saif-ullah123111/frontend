
import React, { useContext, useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../../config/axios";
import { ShopContext } from "../../context/shop-context";
import { IProduct } from "../../models/interfaces";
import { WishlistButton } from "../../components/WishlistButton";
import './product.css';
import { CiMenuKebab } from "react-icons/ci";

interface Props {
  product: IProduct;
  fetchProducts: any;
  onEditProduct: (product: IProduct) => void;
}

export const Product = (props: Props) => {
  const { _id, productName, description, price, stockQuantity, imageURL } = props.product;
  const { addToCart, getCartItemCount } = useContext(ShopContext);
  const navigate = useNavigate();

  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const cartItemCount = getCartItemCount(_id);

  // Close menu on clicking outside
  useEffect(() => {
    if (!showMenu) return;

    const handleOutsideClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowMenu(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [showMenu]);

  const handleOpenEditModal = () => {
    props.onEditProduct(props.product);
    setShowMenu(false);
  };

  const handleDeleteProduct = async () => {
    const confirmed = window.confirm("Are you sure you want to delete this product?");
    if (confirmed) {
      try {
        await axiosInstance.delete(`/products/${_id}`);
        props.fetchProducts();
        setShowMenu(false);
        alert("Product deleted successfully!");
      } catch (error) {
        console.error("Error deleting product:", error);
        alert("Failed to delete product: " + (error.message || "Unknown error"));
      }
    }
  };

  const discount = props.product.discount || 0;
  const finalPrice = discount > 0 ? price * (1 - discount / 100) : price;
  const rating = props.product.rating || 0;
  const reviews = props.product.reviews || 0;
  const category = props.product.category || "Electronics";

  return (
    <div className="product" onClick={() => navigate(`/product/${_id}`)}>
      {discount > 0 && (
        <div className="discount-badge">
          -{discount}%
        </div>
      )}
      {stockQuantity === 0 && (
        <div className="stockQuantity">
          <h1>OUT OF STOCK</h1>
        </div>
      )}
      
      <img src={imageURL} alt={productName} />
      <WishlistButton productId={_id} />
      <div className="product-category">{category}</div>
      
      <div className="description">
        <h3>{productName}</h3>
        <p className="product-description-text">{description}</p>
        
        {rating > 0 && (
          <div className="product-rating">
            <span className="stars">{"★".repeat(Math.round(rating))}{"☆".repeat(5 - Math.round(rating))}</span>
            <span className="rating-text">({rating.toFixed(1)})</span>
            {reviews > 0 && <span className="reviews-count">({reviews} reviews)</span>}
          </div>
        )}
        
        <div className="product-price">
          {discount > 0 && (
            <span className="original-price">${price.toFixed(2)}</span>
          )}
          <span className="current-price">${finalPrice.toFixed(2)}</span>
        </div>
      </div>
      
      <button 
        className="addToCartBttn" 
        onClick={(e) => {
          e.stopPropagation();
          addToCart(_id);
        }}
        disabled={stockQuantity === 0}
      >
        {stockQuantity === 0 ? (
          <>
            <span>🚫</span>
            <span>Out of Stock</span>
          </>
        ) : (
          <>
            <span>🛒</span>
            <span>
              {cartItemCount > 0 ? `Cart (${cartItemCount})` : "Add to Cart"}
            </span>
          </>
        )}
      </button>

      {/* Three dots menu */}
      <div className="options-menu" ref={menuRef} onClick={(e) => e.stopPropagation()}>
        <button 
          onClick={(e) => {
            e.stopPropagation();
            setShowMenu(!showMenu);
          }} 
          className="menu-button"
        >
          <CiMenuKebab style={{ color: "black" }} />
        </button>
        {showMenu && (
          <div className="menu-options" onClick={(e) => e.stopPropagation()}>
            <button 
              onClick={(e) => {
                e.stopPropagation();
                handleOpenEditModal();
              }}
            >
              ✏️ Edit Product
            </button>
            <button 
              onClick={(e) => {
                e.stopPropagation();
                handleDeleteProduct();
              }}
            >
              🗑️ Delete Product
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
