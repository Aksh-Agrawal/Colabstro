import { useState, useEffect } from "react";
import { FaUpload, FaTrash, FaSpinner } from "react-icons/fa";
import api from "../utils/api";
import "./ImageUpload.css";

const ImageUpload = ({ currentImage, onImageUpload, onImageRemove }) => {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(currentImage || "");

  // Sync preview when currentImage prop changes (e.g. story loaded for editing)
  useEffect(() => {
    if (currentImage) {
      setPreview(currentImage);
    }
  }, [currentImage]);

  const handleFileSelect = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      alert("Please select an image file");
      return;
    }

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert("Image size should be less than 5MB");
      return;
    }

    try {
      setUploading(true);

      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(file);

      // Upload to server
      const formData = new FormData();
      formData.append("image", file);

      const response = await api.post("/upload/image", formData);

      onImageUpload(response.data.url);
    } catch (error) {
      console.error("Upload error:", error);
      const errorMsg =
        error.response?.data?.message || "Failed to upload image";

      // Show detailed error for ImgBB issues
      if (errorMsg.includes("not configured") || errorMsg.includes("API key")) {
        alert(
          "⚠️ Image Upload Setup Required\n\n" +
            errorMsg +
            "\n\nPlease:\n1. Go to https://api.imgbb.com/\n2. Get your free API key\n3. Add it to backend/.env file\n4. Restart backend server\n5. Try again\n\nSee IMGBB_SETUP.md for detailed instructions",
        );
      } else if (errorMsg.includes("timeout")) {
        alert(
          "⏱️ Upload Timeout\n\nThe upload took too long. Please:\n1. Try a smaller image\n2. Check your internet connection\n3. Try again",
        );
      } else {
        alert("❌ Upload Failed\n\n" + errorMsg);
      }

      setPreview(currentImage || "");
    } finally {
      setUploading(false);
    }
  };

  const handleRemove = () => {
    setPreview("");
    onImageRemove();
  };

  return (
    <div className="image-upload-container">
      <label className="image-upload-label">Cover Image</label>

      {preview ? (
        <div className="image-preview-container">
          <img src={preview} alt="Preview" className="image-preview" />
          <div className="image-overlay">
            <button
              type="button"
              onClick={handleRemove}
              className="btn btn-danger btn-sm"
              disabled={uploading}
            >
              <FaTrash /> Remove
            </button>
          </div>
        </div>
      ) : (
        <label className="image-upload-box">
          <input
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            disabled={uploading}
            style={{ display: "none" }}
          />
          <div className="upload-content">
            {uploading ? (
              <>
                <FaSpinner className="spin" />
                <p>Uploading...</p>
              </>
            ) : (
              <>
                <FaUpload size={32} />
                <p>Click to upload cover image</p>
                <small>PNG, JPG, GIF up to 5MB</small>
              </>
            )}
          </div>
        </label>
      )}
    </div>
  );
};

export default ImageUpload;
