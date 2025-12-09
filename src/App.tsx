import "./App.css";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { ShopPage } from "./pages/shop";
import { AuthPage } from "./pages/auth";
import { CheckoutPage } from "./pages/checkout";
import { ProductDetailPage } from "./pages/product-detail";
import { WishlistPage } from "./pages/wishlist";
import { ShopContextProvider } from "./context/shop-context";
import { Navbar } from "./components/navbar";
import { Footer } from "./components/Footer";
import { PurchasedItemsPage } from "./pages/purchased-items";
import { RegisterPage } from "./components/RegisterPage";
import { LoginPage } from "./components/LoginPage";
import ErrorBoundary from "./components/ErrorBoundary";

function App() {
  return (
    <ErrorBoundary>
      <div className="App">
        <Router>
          {" "}
          <ShopContextProvider>
            <Navbar />
            <Routes>
              <Route path="/" element={<ShopPage />} />
              <Route path="/product/:id" element={<ProductDetailPage />} />
              <Route path="/wishlist" element={<WishlistPage />} />
              <Route path="/auth" element={<AuthPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/purchased-items" element={<PurchasedItemsPage />} />
            </Routes>
            <Footer />
          </ShopContextProvider>
        </Router>
      </div>
    </ErrorBoundary>
  );
}

export default App;
