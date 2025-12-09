import React, { useState, useRef } from "react";
import axiosInstance from "../config/axios";
import "./modal.css"

interface ProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onProductCreated: () => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({ isOpen, onClose, onProductCreated }) => {
  const [productData, setProductData] = useState({
    productName: "",
    description: "",
    price: "",
    stockQuantity: "",
    imageURL: "",
    category: "Electronics"
  });
  const [imageInputType, setImageInputType] = useState<"url" | "upload">("url");
  const [uploadedImage, setUploadedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProductData((prev) => ({ ...prev, [name]: value }));
    
    // Update preview when URL changes
    if (name === "imageURL" && imageInputType === "url") {
      setImagePreview(value);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith("image/")) {
        alert("Please select an image file");
        return;
      }
      
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert("Image size should be less than 5MB");
        return;
      }

      setUploadedImage(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setImagePreview(result);
        setProductData((prev) => ({ ...prev, imageURL: result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleImageInputTypeChange = (type: "url" | "upload") => {
    setImageInputType(type);
    if (type === "url") {
      setUploadedImage(null);
      setImagePreview("");
      setProductData((prev) => ({ ...prev, imageURL: "" }));
    } else {
      setProductData((prev) => ({ ...prev, imageURL: "" }));
    }
  };

  const handleCreateProduct = async () => {
    // Validate
    if (!productData.productName || !productData.description || !productData.price || !productData.stockQuantity) {
      alert("Please fill in all required fields");
      return;
    }

    // Validate image
    let finalImageURL = productData.imageURL;
    if (imageInputType === "upload" && !uploadedImage && !productData.imageURL) {
      alert("Please upload an image or provide an image URL");
      return;
    }

    if (imageInputType === "upload" && uploadedImage && !productData.imageURL) {
      // If file is uploaded but no URL set, use the base64 preview
      finalImageURL = imagePreview;
    }

    if (!finalImageURL) {
      alert("Please provide an image URL or upload an image");
      return;
    }

    try {
      await axiosInstance.post("/products", {
        ...productData,
        imageURL: finalImageURL,
        price: Number(productData.price),
        stockQuantity: Number(productData.stockQuantity),
        category: productData.category || "Electronics",
      });
      onProductCreated(); // Refresh product list
      handleClose(); // Close modal
    } catch (error) {
      console.error("Error creating product:", error);
      alert("Failed to create product: " + (error.message || "Unknown error"));
    }
  };

  const handleClose = () => {
    // Reset form
    setProductData({
      productName: "",
      description: "",
      price: "",
      stockQuantity: "",
      imageURL: "",
      category: "Electronics"
    });
    setImagePreview("");
    setImageInputType("url");
    setUploadedImage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="modalBackdrop">
      <div className="modalContent">
        <h2>Create Product</h2>
        <input
          type="text"
          name="productName"
          placeholder="Product Name"
          value={productData.productName}
          onChange={handleChange}
        />
        <textarea
          name="description"
          placeholder="Description"
          value={productData.description}
          onChange={handleChange}
        />
        <input
          type="number"
          name="price"
          placeholder="Price"
          value={productData.price}
          onChange={handleChange}
        />
        <input
          type="number"
          name="stockQuantity"
          placeholder="Stock Quantity"
          value={productData.stockQuantity}
          onChange={handleChange}
        />
        <select
          name="category"
          value={productData.category}
          onChange={handleChange}
        >
          <option value="Electronics">Electronics</option>
          <option value="Clothing">Clothing</option>
          <option value="Home & Garden">Home & Garden</option>
          <option value="Sports & Outdoors">Sports & Outdoors</option>
          <option value="Books">Books</option>
          <option value="Toys & Games">Toys & Games</option>
          <option value="Health & Beauty">Health & Beauty</option>
          <option value="Automotive">Automotive</option>
          <option value="Food & Beverages">Food & Beverages</option>
          <option value="Audio">Audio</option>
          <option value="Wearables">Wearables</option>
          <option value="Accessories">Accessories</option>
          <option value="Peripherals">Peripherals</option>
          <option value="Storage">Storage</option>
          <option value="Other">Other</option>
        </select>
        <div className="edit-modal-field">
          <label>Product Image</label>
          <div className="image-input-toggle">
            <button
              type="button"
              className={`toggle-btn ${imageInputType === "url" ? "active" : ""}`}
              onClick={() => handleImageInputTypeChange("url")}
            >
              📎 Image URL
            </button>
            <button
              type="button"
              className={`toggle-btn ${imageInputType === "upload" ? "active" : ""}`}
              onClick={() => handleImageInputTypeChange("upload")}
            >
              📤 Upload Image
            </button>
          </div>

          {imageInputType === "url" ? (
            <input
              type="url"
              name="imageURL"
              placeholder="https://example.com/image.jpg"
              value={productData.imageURL}
              onChange={handleChange}
            />
          ) : (
            <div className="file-upload-section">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                style={{ display: "none" }}
              />
              <button
                type="button"
                className="upload-btn"
                onClick={() => fileInputRef.current?.click()}
              >
                {uploadedImage ? "Change Image" : "Choose Image"}
              </button>
              {uploadedImage && (
                <span className="uploaded-file-name">{uploadedImage.name}</span>
              )}
            </div>
          )}

          {imagePreview && (
            <div className="image-preview">
              <img src={imagePreview} alt="Preview" onError={(e) => {
                e.currentTarget.style.display = "none";
              }} />
            </div>
          )}
        </div>
        <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
          <button 
            onClick={handleCreateProduct} 
            style={{ 
              flex: 1,
              background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
              color: '#ffffff',
              border: 'none',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
            }}
          >
            Create
          </button>
          <button 
            onClick={handleClose} 
            style={{ 
              flex: 1,
              background: '#f8fafc',
              color: '#1e293b',
              border: '2px solid #e2e8f0'
            }}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
