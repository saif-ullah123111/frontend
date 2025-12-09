
import React, { useState, useMemo, useEffect } from "react";
import { useCookies } from "react-cookie";
import { Navigate } from "react-router-dom";
import { useGetProducts } from "../../hooks/useGetProducts";
import { Product } from "./product";
import { ProductModal } from "../../modal/ProductModal";
import { EditProductModal } from "../../components/EditProductModal";
import { SearchBar } from "../../components/SearchBar";
import { FilterBar } from "../../components/FilterBar";
import { Toast } from "../../components/Toast";
import { LoadingSkeleton } from "../../components/LoadingSkeleton";
import { Pagination } from "../../components/Pagination";
import { useToast } from "../../hooks/useToast";
import { IProduct } from "../../models/interfaces";
import axiosInstance from "../../config/axios";

import "./styles.css";

export const ShopPage = () => {
  const [cookies, _] = useCookies(["access_token"]);
  const [currentPage, setCurrentPage] = useState(1);
  const productsPerPage = 12;
  const { products, fetchProducts, isLoading, pagination } = useGetProducts(currentPage, productsPerPage);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSeeding, setIsSeeding] = useState(false);
  const [editingProduct, setEditingProduct] = useState<IProduct | null>(null);
  
  // Search and filter states
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [priceRange, setPriceRange] = useState({ min: 0, max: 10000 });
  
  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedCategory, priceRange, sortBy]);
  
  const { toast, showToast, hideToast } = useToast();

  const handleModalToggle = () => setIsModalOpen((prev) => !prev);

  const handleEditProduct = (product: IProduct) => {
    setEditingProduct(product);
  };

  const handleCloseEditModal = () => {
    setEditingProduct(null);
  };

  // Get unique categories
  const categories = useMemo(() => {
    const cats = products
      .map((p) => p.category || "Electronics")
      .filter((cat, index, self) => self.indexOf(cat) === index);
    return cats.sort();
  }, [products]);

  // Get max price
  const maxPrice = useMemo(() => {
    if (products.length === 0) return 10000;
    return Math.max(...products.map((p) => p.price));
  }, [products]);

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    let filtered = [...products];

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.productName.toLowerCase().includes(query) ||
          p.description.toLowerCase().includes(query) ||
          (p.category && p.category.toLowerCase().includes(query)) ||
          (p.brand && p.brand.toLowerCase().includes(query))
      );
    }

    // Category filter
    if (selectedCategory) {
      filtered = filtered.filter(
        (p) => (p.category || "Electronics") === selectedCategory
      );
    }

    // Price range filter
    filtered = filtered.filter(
      (p) => p.price >= priceRange.min && p.price <= priceRange.max
    );

    // Sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "price-low":
          return a.price - b.price;
        case "price-high":
          return b.price - a.price;
        case "name-asc":
          return a.productName.localeCompare(b.productName);
        case "name-desc":
          return b.productName.localeCompare(a.productName);
        case "rating":
          return (b.rating || 0) - (a.rating || 0);
        case "newest":
        default:
          return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
      }
    });

    return filtered;
  }, [products, searchQuery, selectedCategory, priceRange, sortBy]);

  const handleSeedProducts = async () => {
    setIsSeeding(true);
    try {
      await axiosInstance.post("/products/seed");
      showToast("Default products added successfully!", "success");
      fetchProducts(currentPage, productsPerPage);
    } catch (error) {
      console.error("Error seeding products:", error);
      showToast("Failed to seed products. They may already exist.", "error");
    } finally {
      setIsSeeding(false);
    }
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!cookies.access_token) {
    return <Navigate to="/auth" />;
  }

  return (
    <div className="shop">
      <div className="shop-header">
        <h1 className="shop-title">Discover Our Products</h1>
        <p className="shop-subtitle">Find everything you need in one place</p>
        <div className="shop-actions">
          <button className="createProductBttn" onClick={handleModalToggle}>
            <span>+</span> Create New Product
          </button>
          {products.length === 0 && (
            <button 
              className="seedProductsBttn" 
              onClick={handleSeedProducts}
              disabled={isSeeding}
            >
              {isSeeding ? "Loading..." : "🌱 Load Sample Products"}
            </button>
          )}
        </div>
      </div>

      <div className="shop-filters-section">
        <SearchBar onSearch={setSearchQuery} />
        <FilterBar
          categories={categories}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          sortBy={sortBy}
          onSortChange={setSortBy}
          priceRange={priceRange}
          onPriceRangeChange={(min, max) => setPriceRange({ min, max })}
          maxPrice={maxPrice}
        />
      </div>

      <div className="products-info">
        <p className="products-count">
          {searchQuery || selectedCategory || priceRange.min > 0 || priceRange.max < 10000 ? (
            <>
              Showing {filteredProducts.length} of {products.length} products
              {searchQuery && ` for "${searchQuery}"`}
            </>
          ) : (
            <>
              Showing {((currentPage - 1) * productsPerPage) + 1} - {Math.min(currentPage * productsPerPage, pagination?.totalProducts || 0)} of {pagination?.totalProducts || 0} products
            </>
          )}
        </p>
      </div>

      <ProductModal
        isOpen={isModalOpen}
        onClose={handleModalToggle}
        onProductCreated={() => {
          fetchProducts(currentPage, productsPerPage);
          showToast("Product created successfully!", "success");
        }}
      />

      {editingProduct && (
        <EditProductModal
          isOpen={!!editingProduct}
          onClose={handleCloseEditModal}
          product={editingProduct}
          onProductUpdated={() => {
            fetchProducts(currentPage, productsPerPage);
            showToast("Product updated successfully!", "success");
          }}
        />
      )}

      {isLoading ? (
        <LoadingSkeleton />
      ) : (
        <>
          <div className="products">
            {filteredProducts.map((product) => (
              <Product 
                key={product?._id} 
                product={product} 
                fetchProducts={() => fetchProducts(currentPage, productsPerPage)}
                onEditProduct={handleEditProduct}
              />
            ))}
          </div>
          
          {/* Show pagination only when not filtering */}
          {!searchQuery && !selectedCategory && priceRange.min === 0 && priceRange.max === 10000 && pagination && pagination.totalPages > 1 && (
            <Pagination
              currentPage={currentPage}
              totalPages={pagination.totalPages}
              onPageChange={handlePageChange}
            />
          )}
          
          {filteredProducts.length === 0 && products.length > 0 && (
            <div className="empty-state">
              <h2>No products found</h2>
              <p>Try adjusting your search or filters</p>
            </div>
          )}

          {products.length === 0 && !isLoading && (
            <div className="empty-state">
              <h2>No products yet</h2>
              <p>Create your first product to get started!</p>
            </div>
          )}
        </>
      )}

      <Toast
        message={toast.message}
        type={toast.type}
        isVisible={toast.isVisible}
        onClose={hideToast}
      />
    </div>
  );
};
