import { useState } from 'react';
import './App.css';

function App() {
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [dragActive, setDragActive] = useState(false);

  // Use relative path in production, and standard spring boot port in development
  const API_URL = import.meta.env.DEV ? 'http://localhost:8081/api/compress' : '/api/compress';

  const handleFile = (selectedFile) => {
    setError('');
    setResult(null);

    if (!selectedFile) return;

    if (!selectedFile.type.startsWith('image/')) {
      setError('Please upload a valid image file.');
      return;
    }

    if (selectedFile.size > 10 * 1024 * 1024) { // 10MB limit
      setError('File size exceeds 10MB limit.');
      return;
    }

    setFile(selectedFile);
    setPreviewUrl(URL.createObjectURL(selectedFile));
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleCompress = async () => {
    if (!file) {
      setError('Please select a file first.');
      return;
    }

    setLoading(true);
    setError('');

    const formData = new FormData();
    formData.append('image', file);

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        let errText;
        try {
            const errObj = await response.json();
            errText = errObj.message || errObj.error || JSON.stringify(errObj);
        } catch {
            errText = await response.text();
        }
        throw new Error(errText || 'Compression failed (HTTP ' + response.status + ')');
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError(err.message || 'An error occurred while connecting to the server. Ensure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const formatBytes = (bits) => {
    const bytes = bits / 8;
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleDownload = () => {
    if (!result || !result.downloadId) return;
    
    // Trigger download from backend API
    const downloadURL = API_URL.replace('/compress', '/download/') + result.downloadId;
    window.location.href = downloadURL;
  };

  return (
    <div className="app-container">
      <header className="header">
        <h1>Huffman Compress</h1>
        <p>Lossless image compression using custom Huffman Coding</p>
      </header>

      <main>
        {!result ? (
          <div className="upload-card">
            <div 
              className={`upload-area ${dragActive ? "drag-active" : ""}`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              <input type="file" className="file-input" onChange={handleChange} accept="image/*" />
              <div className="upload-icon">📁</div>
              <h3>Drag & Drop your image here</h3>
              <p>or click to browse from your device (Max: 10MB)</p>
            </div>

            {previewUrl && (
              <div className="preview-container">
                <img src={previewUrl} alt="Preview" className="image-preview" />
                <button 
                  className="btn" 
                  onClick={handleCompress} 
                  disabled={loading}
                >
                  {loading ? <span className="loader"></span> : 'Compress Now'}
                </button>
              </div>
            )}

            {error && <div className="error-message">{error}</div>}
          </div>
        ) : (
          <div className="results-container">
            <div className="metrics-grid">
              <div className="metric-card">
                <div className="metric-title">Original Size</div>
                <div className="metric-value">
                  {formatBytes(result.originalSize)}
                </div>
              </div>
              
              <div className="metric-card">
                <div className="metric-title">Compressed Size</div>
                <div className="metric-value" style={{ color: "var(--success-color)" }}>
                  {formatBytes(result.compressedSize)}
                </div>
              </div>

              <div className="metric-card">
                <div className="metric-title">Compression Ratio</div>
                <div className="metric-value">
                  {result.compressionRatio.toFixed(2)}<span className="metric-unit">x</span>
                </div>
              </div>
            </div>

            <div className="preview-card">
              <div className="preview-title">
                <span>Encoded Generated Bits (Preview)</span>
                <button className="btn" style={{ padding: '0.4rem 1rem', fontSize: '0.9rem', minWidth: 'auto'}} onClick={handleDownload}>
                  Download .bin
                </button>
              </div>
              <div className="code-preview">
                {result.encodedPreview + (result.encodedPreview.length > 64 ? "..." : "")}
              </div>
            </div>

            <div style={{ textAlign: 'center', marginTop: '1rem' }}>
               <button className="btn" onClick={() => {
                 setResult(null);
                 setFile(null);
                 setPreviewUrl(null);
               }}>
                 Compress Another Image
               </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
