import React, { useState, useEffect } from "react";
import { useGetProducts } from "../../hooks/useGetProducts";
import { IProduct } from "../../models/interfaces";
import { Product } from "../shop/product";
import "./styles.css";

export const WishlistPage = () => {
  const { products } = useGetProducts(1, 1000); // Get all products for wishlist
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);

  useEffect(() => {
    const wishlist = JSON.parse(localStorage.getItem("wishlist") || "[]");
    setWishlistIds(wishlist);
  }, []);

  const wishlistProducts = products.filter((p: IProduct) =>
    wishlistIds.includes(p._id)
  );

  return (
    <div className="wishlist-page">
      <h1 className="wishlist-title">My Wishlist</h1>
      
      {wishlistProducts.length > 0 ? (
        <>
          <p className="wishlist-count">{wishlistProducts.length} item(s) in your wishlist</p>
          <div className="products">
            {wishlistProducts.map((product: IProduct) => (
              <Product
                key={product._id}
                product={product}
                fetchProducts={() => {}}
                onEditProduct={() => {}}
              />
            ))}
          </div>
        </>
      ) : (
        <div className="empty-wishlist">
          <h2>Your wishlist is empty</h2>
          <p>Start adding products you love to your wishlist!</p>
        </div>
      )}
    </div>
  );
};




