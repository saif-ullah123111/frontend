import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faShoppingCart, faHeart } from "@fortawesome/free-solid-svg-icons";
import { useContext, useState, useEffect } from "react";
import { IShopContext, ShopContext } from "../context/shop-context";
import { useCookies } from "react-cookie";
import { useGetProducts } from "../hooks/useGetProducts";
import { IProduct } from "../models/interfaces";

export const Navbar = () => {
  const { availableMoney, isAuthenticated, setIsAuthenticated, getCartItemCount } =
    useContext<IShopContext>(ShopContext);
  const { products } = useGetProducts(1, 1000); // Get all products for cart count
  const [wishlistCount, setWishlistCount] = useState(0);

  useEffect(() => {
    const updateWishlistCount = () => {
      const wishlist = JSON.parse(localStorage.getItem("wishlist") || "[]");
      setWishlistCount(wishlist.length);
    };
    updateWishlistCount();
    const interval = setInterval(updateWishlistCount, 1000);
    return () => clearInterval(interval);
  }, []);

  const logout = () => {
    setIsAuthenticated(false);
  };

  // Calculate total items in cart
  const getTotalCartItems = () => {
    let total = 0;
    products.forEach((product: IProduct) => {
      total += getCartItemCount(product._id);
    });
    return total;
  };

  const totalCartItems = getTotalCartItems();

  return (
    <div className="navbar">
      <div className="navbarTitle">
        <Link to="/" style={{ textDecoration: 'none', color: 'inherit' }}>
          <h1>🛍️ ShopHub</h1>
        </Link>
      </div>
      <div className="navbarLinks">
        {isAuthenticated && (
          <>
            <Link to="/">Shop</Link>
            <Link to="/wishlist" className="wishlist-link">
              <FontAwesomeIcon icon={faHeart} />
              {wishlistCount > 0 && (
                <span className="cart-badge">{wishlistCount}</span>
              )}
            </Link>
            <Link to="/purchased-items">Purchases</Link>
            <Link to="/checkout" className="cart-link">
              <FontAwesomeIcon icon={faShoppingCart} />
              {totalCartItems > 0 && (
                <span className="cart-badge">{totalCartItems}</span>
              )}
            </Link>
            <Link to="/auth" onClick={logout}>
              Logout
            </Link>
            {/* <span> ${availableMoney.toFixed(2)} </span> */}
          </>
        )}
      </div>
    </div>
  );
};
