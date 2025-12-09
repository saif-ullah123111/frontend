import React, { useState, useEffect, useRef } from "react";
import axiosInstance from "../config/axios";
import "./EditProductModal.css";

interface EditProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: {
    _id: string;
    productName: string;
    description: string;
    price: number;
    stockQuantity: number;
    imageURL: string;
  };
  onProductUpdated: () => void;
}

export const EditProductModal: React.FC<EditProductModalProps> = ({
  isOpen,
  onClose,
  product,
  onProductUpdated,
}) => {
  const [formData, setFormData] = useState({
    productName: product.productName,
    description: product.description,
    price: product.price.toString(),
    stockQuantity: product.stockQuantity.toString(),
    imageURL: product.imageURL,
  });
  const [imageInputType, setImageInputType] = useState<"url" | "upload">("url");
  const [uploadedImage, setUploadedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>(product.imageURL);

  const modalRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Update form data when product changes
  useEffect(() => {
    if (isOpen) {
      setFormData({
        productName: product.productName,
        description: product.description,
        price: product.price.toString(),
        stockQuantity: product.stockQuantity.toString(),
        imageURL: product.imageURL,
      });
      setImagePreview(product.imageURL);
      setImageInputType("url");
      setUploadedImage(null);
    }
  }, [isOpen, product]);

  // Prevent any event propagation from modal content
  const handleContentInteraction = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    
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
        setFormData((prev) => ({ ...prev, imageURL: result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleImageInputTypeChange = (type: "url" | "upload") => {
    setImageInputType(type);
    if (type === "url") {
      setUploadedImage(null);
      setImagePreview(formData.imageURL || product.imageURL);
      setFormData((prev) => ({ ...prev, imageURL: product.imageURL }));
    } else {
      setFormData((prev) => ({ ...prev, imageURL: "" }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate
    if (!formData.productName || !formData.description || !formData.price || !formData.stockQuantity) {
      alert("Please fill in all required fields");
      return;
    }

    // Validate image
    let finalImageURL = formData.imageURL;
    if (imageInputType === "upload" && !uploadedImage && !formData.imageURL) {
      alert("Please upload an image or provide an image URL");
      return;
    }

    if (imageInputType === "upload" && uploadedImage && !formData.imageURL) {
      // If file is uploaded but no URL set, use the base64 preview
      finalImageURL = imagePreview;
    }

    if (!finalImageURL) {
      alert("Please provide an image URL or upload an image");
      return;
    }

    try {
      await axiosInstance.put(`/products/${product._id}`, {
        productName: formData.productName,
        description: formData.description,
        price: Number(formData.price),
        stockQuantity: Number(formData.stockQuantity),
        imageURL: finalImageURL,
      });
      
      alert("Product updated successfully!");
      onProductUpdated();
      handleClose();
    } catch (error) {
      console.error("Error updating product:", error);
      alert("Failed to update product: " + (error.message || "Unknown error"));
    }
  };

  const handleClose = () => {
    // Reset form to original values
    setFormData({
      productName: product.productName,
      description: product.description,
      price: product.price.toString(),
      stockQuantity: product.stockQuantity.toString(),
      imageURL: product.imageURL,
    });
    setImagePreview(product.imageURL);
    setImageInputType("url");
    setUploadedImage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    onClose();
  };

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="edit-modal-backdrop"
      ref={modalRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-modal-title"
    >
      <div
        className="edit-modal-content"
        ref={contentRef}
        onClick={handleContentInteraction}
        onMouseDown={handleContentInteraction}
        onMouseMove={handleContentInteraction}
        onMouseUp={handleContentInteraction}
        role="document"
      >
        <div className="edit-modal-header">
          <h2 id="edit-modal-title">Edit Product</h2>
          <button className="edit-modal-close-btn" onClick={handleClose} aria-label="Close">
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="edit-modal-form">
          <div className="edit-modal-field">
            <label htmlFor="productName">Product Name</label>
            <input
              type="text"
              id="productName"
              name="productName"
              value={formData.productName}
              onChange={handleChange}
              required
            />
          </div>

          <div className="edit-modal-field">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={4}
              required
            />
          </div>

          <div className="edit-modal-field-row">
            <div className="edit-modal-field">
              <label htmlFor="price">Price ($)</label>
              <input
                type="number"
                id="price"
                name="price"
                value={formData.price}
                onChange={handleChange}
                step="0.01"
                min="0"
                required
              />
            </div>

            <div className="edit-modal-field">
              <label htmlFor="stockQuantity">Stock Quantity</label>
              <input
                type="number"
                id="stockQuantity"
                name="stockQuantity"
                value={formData.stockQuantity}
                onChange={handleChange}
                min="0"
                required
              />
            </div>
          </div>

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
                id="imageURL"
                name="imageURL"
                value={formData.imageURL}
                onChange={handleChange}
                placeholder="https://example.com/image.jpg"
                required
              />
            ) : (
              <div className="file-upload-section">
                <input
                  ref={fileInputRef}
                  type="file"
                  id="imageUpload"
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

          <div className="edit-modal-actions">
            <button type="button" className="edit-modal-btn-cancel" onClick={handleClose}>
              Cancel
            </button>
            <button type="submit" className="edit-modal-btn-submit">
              Update Product
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

