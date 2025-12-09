import React, { useContext, useState } from "react";
import { ShopContext } from "../../context/shop-context";
import { CartItem } from "./cart-item";
import { useNavigate } from "react-router-dom";
import { Elements } from "@stripe/react-stripe-js";
import { StripeCheckout } from "../../components/StripeCheckout";
import axiosInstance from "../../config/axios";
import { useGetToken } from "../../hooks/useGetToken";

import "./styles.css";
import { useGetProducts } from "../../hooks/useGetProducts";
import { IProduct } from "../../models/interfaces";
import { stripePromise } from "../../config/stripe";

export const CheckoutPage = () => {
  const { getCartItemCount, getTotalCartAmount, checkout, cartItems: contextCartItems } =
    useContext(ShopContext);
  const totalAmount = getTotalCartAmount();
  const { headers } = useGetToken();

  const { products } = useGetProducts(1, 1000); // Get all products for cart
  const navigate = useNavigate();

  const [showPayment, setShowPayment] = useState(false);
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cartItems = products.filter((product: IProduct) => getCartItemCount(product._id) !== 0);

  const handleProceedToPayment = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const customerID = localStorage.getItem("userID");
      if (!customerID) {
        setError("Please login to continue");
        setIsLoading(false);
        return;
      }

      // Create payment intent
      const response = await axiosInstance.post(
        "/payment/create-payment-intent",
        {
          customerID,
          cartItems: contextCartItems,
        },
        { headers }
      );

      setClientSecret(response.data.clientSecret);
      setShowPayment(true);
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || "Failed to initialize payment");
      console.error("Error creating payment intent:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePaymentSuccess = async (paymentIntentId: string) => {
    try {
      const customerID = localStorage.getItem("userID");
      if (!customerID) {
        throw new Error("User not found");
      }

      // Confirm payment on backend (this completes the purchase)
      const response = await axiosInstance.post(
        "/payment/confirm-payment",
        {
          paymentIntentId,
          customerID,
          cartItems: contextCartItems,
        },
        { headers }
      );

      // Payment confirmed - navigate to home
      setShowPayment(false);
      alert("Payment successful! Thank you for your purchase.");
      navigate("/");
      
      // Refresh the page to update cart and purchases
      window.location.reload();
    } catch (err: any) {
      console.error("Error confirming payment:", err);
      setError(err.response?.data?.error || "Failed to complete payment");
    }
  };

  const handlePaymentError = (errorMessage: string) => {
    setError(errorMessage);
  };

  const handlePaymentCancel = () => {
    setShowPayment(false);
    setClientSecret(null);
    setError(null);
  };

  if (totalAmount === 0) {
    return (
      <div className="cart">
        <h1 className="empty-cart-message">Your Shopping Cart is Empty</h1>
      </div>
    );
  }

  return (
    <div className="cart">
      <div>
        <h1>Your Cart Items</h1>
      </div>
      <div className="cart-items-container">
        {cartItems.map((product: IProduct) => (
          <CartItem key={product._id} data={product} />
        ))}
      </div>

      {!showPayment ? (
        <div className="checkout">
          <p className="subtotal">Subtotal: ${totalAmount.toFixed(2)}</p>
          {error && <div className="error-message">{error}</div>}
          <div className="checkout-buttons">
            <button onClick={() => navigate("/")}>Continue Shopping</button>
            <button
              onClick={handleProceedToPayment}
              disabled={isLoading}
              className="checkout-button"
            >
              {isLoading ? "Loading..." : "Proceed to Payment"}
            </button>
          </div>
        </div>
      ) : (
        <div className="payment-section">
          {error && <div className="error-message">{error}</div>}
          {clientSecret && (
            <Elements
              stripe={stripePromise}
              options={{
                clientSecret,
                appearance: {
                  theme: "stripe",
                },
              }}
            >
              <StripeCheckout
                amount={totalAmount}
                onSuccess={handlePaymentSuccess}
                onError={handlePaymentError}
                onCancel={handlePaymentCancel}
              />
            </Elements>
          )}
        </div>
      )}
    </div>
  );
};
