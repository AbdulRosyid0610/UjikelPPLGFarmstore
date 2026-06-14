import React, { useState, useEffect } from "react";
import { FaTimes, FaUpload, FaChevronDown, FaPaw, FaDollarSign, FaWeightHanging, FaHourglassHalf, FaClipboardList, FaSpinner } from "react-icons/fa";
import { createProduct, updateProduct } from "../../Services/api";
import { toast } from "react-hot-toast";

const ProductModal = ({ product, categories, closeModal, onSave }) => {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [weight, setWeight] = useState("");
  const [age, setAge] = useState("");
  const [description, setDescription] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [loading, setLoading] = useState(false);

  // Jika mengedit, set values awal dari data produk yang di-pass
  useEffect(() => {
    if (product) {
      setName(product.name || "");
      setPrice(product.price || "");
      setStock(product.stock || "");
      setCategoryId(product.categoryId || "");
      setWeight(product.weight || "");
      setAge(product.age || "");
      setDescription(product.description || "");
      if (product.image) {
        setImagePreview(product.image.startsWith("http") ? product.image : `http://localhost:5000${product.image}`);
      }
    }
  }, [product]);

  // Handler untuk preview upload gambar
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Submit handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("price", price);
      formData.append("stock", stock);
      formData.append("categoryId", categoryId);
      formData.append("weight", weight);
      formData.append("age", age);
      formData.append("description", description);
      if (imageFile) {
        formData.append("image", imageFile);
      }

      let res;
      if (product && product.id) {
        // Mode Update/Edit
        res = await updateProduct(product.id, formData);
        toast.success("Hewan ternak berhasil diperbarui!");
      } else {
        // Mode Create/Tambah Baru
        res = await createProduct(formData);
        toast.success("Hewan ternak berhasil ditambahkan!");
      }

      onSave(); // Refresh data utama
      closeModal(); // Tutup modal
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Gagal menyimpan data hewan.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modern-modal-overlay">
      <div className="modern-modal-card">
        
        {/* Header Modal */}
        <div className="modal-header">
          <div className="title-wrapper">
            <div className="icon-badge">
              <FaPaw />
            </div>
            <div>
              <h3>{product ? "Perbarui Data Ternak" : "Tambah Hewan Ternak"}</h3>
              <p>{product ? "Ubah detail informasi hewan" : "Masukkan hewan ternak baru ke dalam katalog"}</p>
            </div>
          </div>
          <button className="btn-close" onClick={closeModal}>
            <FaTimes />
          </button>
        </div>

        {/* Form Content */}
        <form onSubmit={handleSubmit} className="modal-form-content">
          
          <div className="form-grid">
            
            {/* SISI KIRI: Input fields */}
            <div className="form-inputs-pane">
              
              <div className="input-group">
                <label>Nama Hewan <span className="required">*</span></label>
                <div className="input-with-icon">
                  <FaPaw className="field-icon" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Sapi Limousin Unggul / Kambing Etawa Jantan"
                    required
                  />
                </div>
              </div>

              <div className="form-row-2">
                <div className="input-group">
                  <label>Kategori <span className="required">*</span></label>
                  <div className="input-with-icon select-wrapper">
                    <FaClipboardList className="field-icon" />
                    <select
                      value={categoryId}
                      onChange={(e) => setCategoryId(e.target.value)}
                      required
                    >
                      <option value="">Pilih Kategori</option>
                      {categories
                        .filter(cat => cat.id !== undefined && cat.name !== "Semua")
                        .map(cat => (
                          <option key={cat.id} value={cat.id}>{cat.name}</option>
                        ))
                      }
                    </select>
                    <FaChevronDown className="select-arrow" />
                  </div>
                </div>

                <div className="input-group">
                  <label>Harga (IDR) <span className="required">*</span></label>
                  <div className="input-with-icon">
                    <input
                      type="number"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      placeholder="Contoh: 15000000"
                      required
                      min="0"
                    />
                  </div>
                </div>
              </div>

              <div className="form-row-3">
                <div className="input-group">
                  <label>Stok (Ekor) <span className="required">*</span></label>
                  <input
                    type="number"
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    placeholder="10"
                    required
                    min="0"
                  />
                </div>

                <div className="input-group">
                  <label>Berat (Kg)</label>
                  <div className="input-with-icon">
                    <input
                      type="number"
                      step="0.01"
                      value={weight}
                      onChange={(e) => setWeight(e.target.value)}
                      placeholder="65.5"
                    />
                  </div>
                </div>

                <div className="input-group">
                  <label>Umur (Bulan/Tahun)</label>
                  <div className="input-with-icon">
                    <FaHourglassHalf className="field-icon" />
                    <input
                      type="text"
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      placeholder="1.5 Tahun"
                    />
                  </div>
                </div>
              </div>

              <div className="input-group">
                <label>Deskripsi Detail</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Jelaskan karakteristik, riwayat kesehatan, pakan, atau keunggulan hewan ternak ini..."
                  rows={4}
                />
              </div>

            </div>

            {/* SISI KANAN: Upload Foto Preview */}
            <div className="form-image-pane">
              <label>Foto Hewan Ternak</label>
              
              <div className="image-upload-card">
                {imagePreview ? (
                  <div className="image-preview-container">
                    <img src={imagePreview} alt="Preview" />
                    <div className="preview-overlay">
                      <label htmlFor="file-upload-input" className="btn-change-image">
                        <FaUpload /> Ubah Gambar
                      </label>
                    </div>
                  </div>
                ) : (
                  <label htmlFor="file-upload-input" className="upload-placeholder">
                    <FaUpload className="upload-icon" />
                    <span className="upload-title">Unggah Foto Hewan</span>
                    <span className="upload-subtitle">Format JPG, PNG (Maks. 5MB)</span>
                  </label>
                )}
                <input
                  id="file-upload-input"
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  style={{ display: "none" }}
                />
              </div>

            </div>

          </div>

          {/* Form Actions Footer */}
          <div className="modal-actions-footer">
            <button
              type="button"
              className="btn-modal-action cancel"
              onClick={closeModal}
              disabled={loading}
            >
              Batal
            </button>
            <button
              type="submit"
              className="btn-modal-action submit"
              disabled={loading}
            >
              {loading ? (
                <>
                  <FaSpinner className="animate-spin" /> Menyimpan...
                </>
              ) : (
                product ? "Perbarui Hewan" : "Tambahkan Hewan"
              )}
            </button>
          </div>

        </form>

      </div>

      <style>{`
        .modern-modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          width: 100vw;
          height: 100vh;
          background: rgba(15, 23, 42, 0.4);
          backdrop-filter: blur(12px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 999;
          padding: 24px;
        }

        .modern-modal-card {
          width: 100%;
          max-width: 900px;
          background: #ffffff;
          border-radius: 28px;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
          overflow: hidden;
          animation: slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          border: 1px solid rgba(241, 245, 249, 0.8);
        }

        @keyframes slideUp {
          from {
            transform: translateY(30px);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }

        .modal-header {
          padding: 24px 32px;
          border-bottom: 1px solid #f1f5f9;
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: #f8fafc;
        }

        .title-wrapper {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .icon-badge {
          width: 48px;
          height: 48px;
          border-radius: 16px;
          background: #1b3d2b;
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 20px;
        }

        .title-wrapper h3 {
          margin: 0;
          font-size: 1.25rem;
          font-weight: 800;
          color: #0f172a;
        }

        .title-wrapper p {
          margin: 2px 0 0 0;
          font-size: 0.825rem;
          color: #64748b;
        }

        .btn-close {
          border: none;
          background: none;
          color: #94a3b8;
          font-size: 20px;
          cursor: pointer;
          transition: all 0.2s;
          width: 36px;
          height: 36px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .btn-close:hover {
          background: #f1f5f9;
          color: #0f172a;
          transform: rotate(90deg);
        }

        .modal-form-content {
          padding: 32px;
        }

        .form-grid {
          display: grid;
          grid-template-columns: 1.6fr 1fr;
          gap: 32px;
          margin-bottom: 28px;
        }

        @media (max-width: 768px) {
          .form-grid {
            grid-template-columns: 1fr;
          }
        }

        .form-inputs-pane {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .form-row-2 {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
        }

        .form-row-3 {
          display: grid;
          grid-template-columns: 1fr 1.2fr 1.2fr;
          gap: 16px;
        }

        .input-group {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .input-group label {
          font-size: 0.825rem;
          font-weight: 700;
          color: #475569;
        }

        .required {
          color: #ef4444;
        }

        .input-with-icon {
          position: relative;
        }

        .field-icon {
          position: absolute;
          left: 14px;
          top: 50%;
          transform: translateY(-50%);
          color: #94a3b8;
          font-size: 14px;
        }

        .field-currency-icon {
          position: absolute;
          left: 14px;
          top: 50%;
          transform: translateY(-50%);
          color: #475569;
          font-size: 13px;
          font-weight: 700;
        }

        .input-with-icon input,
        .input-with-icon select,
        .input-group textarea {
          width: 100%;
          border: 1px solid #cbd5e1;
          border-radius: 14px;
          font-size: 0.9rem;
          transition: all 0.2s;
          color: #0f172a;
          background: #ffffff;
        }

        .input-with-icon input,
        .input-with-icon select {
          padding: 12px 16px 12px 40px;
        }

        .input-with-icon input:focus,
        .input-with-icon select:focus,
        .input-group textarea:focus {
          outline: none;
          border-color: #1b3d2b;
          box-shadow: 0 0 0 3px rgba(27, 61, 43, 0.08);
        }

        /* Khusus input rupiah */
        .input-with-icon input[type="number"] {
          padding-left: 38px;
        }

        /* Input standar tanpa ikon */
        .input-group input[type="number"] {
          padding: 12px 16px;
          border: 1px solid #cbd5e1;
          border-radius: 14px;
          font-size: 0.9rem;
        }
        .input-group input[type="number"]:focus {
          outline: none;
          border-color: #1b3d2b;
          box-shadow: 0 0 0 3px rgba(27, 61, 43, 0.08);
        }

        .input-group textarea {
          padding: 12px 16px;
          resize: none;
          font-family: inherit;
        }

        /* Select styling */
        .select-wrapper {
          position: relative;
        }

        .select-wrapper select {
          appearance: none;
          -webkit-appearance: none;
        }

        .select-arrow {
          position: absolute;
          right: 14px;
          top: 50%;
          transform: translateY(-50%);
          color: #94a3b8;
          font-size: 12px;
          pointer-events: none;
        }

        /* Sisi Kanan: Upload Image */
        .form-image-pane {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .form-image-pane label {
          font-size: 0.825rem;
          font-weight: 700;
          color: #475569;
        }

        .image-upload-card {
          border: 2px dashed #cbd5e1;
          border-radius: 20px;
          overflow: hidden;
          background: #f8fafc;
          aspect-ratio: 1 / 1;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s;
          cursor: pointer;
        }

        .image-upload-card:hover {
          border-color: #1b3d2b;
          background: #f1f5f9;
        }

        .upload-placeholder {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 20px;
          width: 100%;
          height: 100%;
          cursor: pointer;
        }

        .upload-icon {
          font-size: 36px;
          color: #94a3b8;
          margin-bottom: 12px;
          transition: transform 0.2s;
        }

        .image-upload-card:hover .upload-icon {
          transform: translateY(-4px);
          color: #1b3d2b;
        }

        .upload-title {
          font-size: 0.875rem;
          font-weight: 700;
          color: #334155;
          margin-bottom: 4px;
        }

        .upload-subtitle {
          font-size: 0.75rem;
          color: #94a3b8;
        }

        .image-preview-container {
          position: relative;
          width: 100%;
          height: 100%;
        }

        .image-preview-container img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .preview-overlay {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(15, 23, 42, 0.6);
          opacity: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: opacity 0.2s;
        }

        .image-preview-container:hover .preview-overlay {
          opacity: 1;
        }

        .btn-change-image {
          background: #ffffff;
          color: #0f172a;
          padding: 8px 16px;
          border-radius: 30px;
          font-size: 0.8rem;
          font-weight: 700;
          display: flex;
          align-items: center;
          gap: 6px;
          cursor: pointer;
          transition: transform 0.2s;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
        }

        .btn-change-image:hover {
          transform: scale(1.05);
        }

        /* Footer Actions */
        .modal-actions-footer {
          border-top: 1px solid #f1f5f9;
          padding-top: 24px;
          display: flex;
          justify-content: flex-end;
          gap: 12px;
        }

        .btn-modal-action {
          padding: 12px 28px;
          border-radius: 40px;
          font-size: 0.875rem;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          gap: 8px;
          border: none;
        }

        .btn-modal-action.cancel {
          background: #f1f5f9;
          color: #475569;
        }

        .btn-modal-action.cancel:hover {
          background: #e2e8f0;
          color: #0f172a;
        }

        .btn-modal-action.submit {
          background: #1b3d2b;
          color: #ffffff;
        }

        .btn-modal-action.submit:hover {
          background: #122c1f;
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(27, 61, 43, 0.2);
        }

        .btn-modal-action.submit:disabled {
          opacity: 0.6;
          cursor: not-allowed;
          transform: none;
          box-shadow: none;
        }

        .animate-spin {
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>

    </div>
  );
};

export default ProductModal;