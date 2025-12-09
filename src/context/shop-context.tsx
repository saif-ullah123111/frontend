import { ReactNode, createContext, useEffect, useState } from "react";
import { useGetProducts } from "../hooks/useGetProducts";
import { IProduct } from "../models/interfaces";
import axiosInstance from "../config/axios";
import { ProductErrors } from "../models/errors";
import { useNavigate } from "react-router-dom";
import { useCookies } from "react-cookie";
import { useGetToken } from "../hooks/useGetToken";

export interface IShopContext {
  getCartItemCount: (itemId: string) => number;
  addToCart: (itemId: string) => void;
  updateProduct: (id: string, updates: any) => Promise<void>; // Updated signature
  deleteProduct: (itemId: string) => Promise<void>; // <-- Add this line
  updateCartItemCount: (newAmount: number, itemId: string) => void;
  getTotalCartAmount: () => number;
  removeFromCart: (itemId: string) => void;
  checkout: () => Promise<void>;
  cartItems: { [key: string]: number };
  availableMoney: number;
  fetchAvailableMoney: () => void;
  purchasedItems: IProduct[];
  isAuthenticated: boolean;
  setIsAuthenticated: (isAuthenticated: boolean) => void;
}


export const ShopContext = createContext<IShopContext | null>(null);

export const ShopContextProvider = (props) => {
  const [cookies, setCookies] = useCookies(["access_token"]);
  const [cartItems, setCartItems] = useState<{ string: number } | {}>({}); // { itemID: amount }
  const [availableMoney, setAvailableMoney] = useState<number>(0);
  const [purchasedItems, setPurchaseItems] = useState<IProduct[]>([]); // [itemID: amount]
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(
    cookies.access_token !== null
  );

  const { products, fetchProducts } = useGetProducts(1, 1000); // Get all products for cart context
  const { headers } = useGetToken();
  const navigate = useNavigate();

  const fetchAvailableMoney = async () => {
    try {
      const userID = localStorage.getItem("userID");
      if (!userID) return;
      
      const res = await axiosInstance.get(
        `/auth/available-money/${userID}`,
        { headers }
      );
      setAvailableMoney(res.data.availableMoney);
    } catch (error) {
      // Silently handle 401 errors - user is not authenticated
      if (error.response?.status === 401 || error.isHandled) {
        setIsAuthenticated(false);
      } else {
        console.error("Error fetching available money:", error);
      }
    }
  };

  const fetchPurchasedItems = async () => {
    try {
      const userID = localStorage.getItem("userID");
      if (!userID) return;
      
      const res = await axiosInstance.get(
        `/products/purchased-items/${userID}`,
        { headers }
      );  
      console.log(res.data);
      setPurchaseItems(res?.data?.purchasedItems || []);
    } catch (error) {
      // Silently handle 401 errors - user is not authenticated
      if (error.response?.status === 401 || error.isHandled) {
        setIsAuthenticated(false);
        setPurchaseItems([]);
      } else {
        console.error("Error fetching purchased items:", error);
      }
    }
  };

  


  useEffect(() => {
    if (isAuthenticated && cookies.access_token) {
      fetchAvailableMoney();
      fetchPurchasedItems();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, cookies.access_token]);

  useEffect(() => {
    if (!isAuthenticated) {
      localStorage.clear();
      setCookies("access_token", null);
    }
  }, [isAuthenticated]);

  const getCartItemCount = (itemId: string): number => {
    if (itemId in cartItems) {
      return cartItems[itemId];
    }

    return 0;
  };

  const getTotalCartAmount = () => {
    if (products.length === 0) return 0;

    let totalAmount = 0;
    for (const item in cartItems) {
      if (cartItems[item] > 0) {
        let itemInfo: IProduct = products.find(
          (product) => product._id === item
        );

        totalAmount += cartItems[item] * itemInfo?.price;
      }
    }
    return Number(totalAmount.toFixed(2));
  };

  const addToCart = (itemId: string) => {
    if (!cartItems[itemId]) {
      setCartItems((prev) => ({ ...prev, [itemId]: 1 }));
    } else {
      setCartItems((prev) => ({ ...prev, [itemId]: prev[itemId] + 1 }));
    }
  };


  const updateProduct = async (id: string, updates: any) => {
    try {
      const response = await axiosInstance.put(`/products/${id}`, updates, { headers });
      console.log("Product updated:", response.data);
      // Optionally refetch products here
    } catch (error) {
      console.error("Error updating product:", error);
    }
  };
  
  const deleteProduct = async (id: string) => {
    try {
      const response = await axiosInstance.delete(`/products/${id}`, { headers });
      console.log("Product deleted:", response.data);
      // Optionally refetch products here
    } catch (error) {
      console.error("Error deleting product:", error);
    }
  };

  const removeFromCart = (itemId: string) => {
    if (!cartItems[itemId]) return;
    setCartItems((prev) => ({ ...prev, [itemId]: prev[itemId] - 1 }));
  };

  const updateCartItemCount = (newAmount: number, itemId: string) => {
    setCartItems((prev) => ({ ...prev, [itemId]: newAmount }));
  };

  const checkout = async () => {
    const body = { customerID: localStorage.getItem("userID"), cartItems };
    try {
      const res = await axiosInstance.post(
        "/products/checkout",
        body,
        { headers }
      );
      setPurchaseItems(res.data.purchasedItems);
      setCartItems({}); // Clear cart after successful checkout
      fetchAvailableMoney();
      fetchProducts();
      navigate("/");
    } catch (err) {
      let errorMessage: string = "";
      if (err.response?.data?.type) {
        switch (err.response.data.type) {
          case ProductErrors.NO_PRODUCT_FOUND:
            errorMessage = "No product found";
            break;
          case ProductErrors.NO_AVAILABLE_MONEY:
            errorMessage = "Not enough money";
            break;
          case ProductErrors.NOT_ENOUGH_STOCK:
            errorMessage = "Not enough stock";
            break;
          default:
            errorMessage = "Something went wrong";
        }
      } else {
        errorMessage = err.message || "Something went wrong";
      }

      alert("ERROR: " + errorMessage);
      throw err; // Re-throw to allow caller to handle
    }
  };

  const contextValue: IShopContext = {
    getCartItemCount,
    updateProduct,
    deleteProduct,
    addToCart,
    updateCartItemCount,
    removeFromCart,
    getTotalCartAmount,
    checkout,
    cartItems,
    availableMoney,
    fetchAvailableMoney,
    purchasedItems,
    isAuthenticated,
    setIsAuthenticated,
  };

  return (
    <ShopContext.Provider value={contextValue}>
      {props.children}
    </ShopContext.Provider>
  );
};
