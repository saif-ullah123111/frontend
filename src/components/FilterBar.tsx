import React from "react";
import "./FilterBar.css";

interface FilterBarProps {
  categories: string[];
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
  sortBy: string;
  onSortChange: (sort: string) => void;
  priceRange: { min: number; max: number };
  onPriceRangeChange: (min: number, max: number) => void;
  maxPrice: number;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  categories,
  selectedCategory,
  onCategoryChange,
  sortBy,
  onSortChange,
  priceRange,
  onPriceRangeChange,
  maxPrice,
}) => {
  // Comprehensive list of all available categories
  const allCategories = [
    "Electronics",
    "Clothing",
    "Home & Garden",
    "Sports & Outdoors",
    "Books",
    "Toys & Games",
    "Health & Beauty",
    "Automotive",
    "Food & Beverages",
    "Audio",
    "Wearables",
    "Accessories",
    "Peripherals",
    "Storage",
    "Other"
  ];

  // Combine existing categories from products with the full list, remove duplicates
  const availableCategories = Array.from(new Set([...allCategories, ...categories])).sort();

  return (
    <div className="filter-bar">
      <div className="filter-section">
        <label className="filter-label">Category</label>
        <select
          className="filter-select"
          value={selectedCategory}
          onChange={(e) => onCategoryChange(e.target.value)}
        >
          <option value="">All Categories</option>
          {availableCategories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-section">
        <label className="filter-label">Sort By</label>
        <select
          className="filter-select"
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value)}
        >
          <option value="newest">Newest First</option>
          <option value="price-low">Price: Low to High</option>
          <option value="price-high">Price: High to Low</option>
          <option value="name-asc">Name: A to Z</option>
          <option value="name-desc">Name: Z to A</option>
          <option value="rating">Highest Rated</option>
        </select>
      </div>

      <div className="filter-section">
        <label className="filter-label">Price Range</label>
        <div className="price-range">
          <input
            type="number"
            className="price-input"
            placeholder="Min"
            value={priceRange.min || ""}
            onChange={(e) =>
              onPriceRangeChange(Number(e.target.value) || 0, priceRange.max)
            }
            min="0"
            max={maxPrice}
          />
          <span className="price-separator">-</span>
          <input
            type="number"
            className="price-input"
            placeholder="Max"
            value={priceRange.max || ""}
            onChange={(e) =>
              onPriceRangeChange(priceRange.min, Number(e.target.value) || maxPrice)
            }
            min="0"
            max={maxPrice}
          />
        </div>
      </div>
    </div>
  );
};




