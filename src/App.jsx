import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { renderAsync } from 'docx-preview';
import { Save, FileDown, AlertCircle } from 'lucide-react';

// --- Configuration ---
// PRODUCTION PREP:
// In development, this uses localhost.
// In production (Render), this uses the VITE_API_URL environment variable.
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

function App() {
  // --- State ---
  const [templates, setTemplates] = useState([]);
  const [documentId, setDocumentId] = useState(null);
  
  // State for form data
  const [formData, setFormData] = useState({
    fio: '',
    lavozim: '',
    oylik: '',
    stavka: '',
    username: '',
    order_type: '',
  });

  const [isLoading, setIsLoading] = useState(false);
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Ref for the div where the document will be drawn
  const previewContainerRef = useRef(null);

  // --- Initial Data Fetch ---
  useEffect(() => {
    const fetchTemplates = async () => {
      try {
        setError('');
        const response = await axios.get(`${API_BASE_URL}/templates`);
        setTemplates(response.data || []);
      } catch (err) {
        console.error("Backend Error:", err);
        setError('Backend is offline. Could not fetch templates.');
      }
    };
    fetchTemplates();
  }, []);

  // --- Core Function: Load the DOCX Blob and Render it ---
  const loadDocumentPreview = async (docId) => {
    if (!docId) return;
    
    setIsPreviewLoading(true);
    try {
      // 1. Fetch the raw file from the Go Backend as a "Blob" (Binary object)
      const response = await axios.get(`${API_BASE_URL}/documents/${docId}/file`, {
        responseType: 'blob'
      });

      // 2. Render the Blob into the container div
      if (previewContainerRef.current) {
        previewContainerRef.current.innerHTML = ''; // Clear previous content
        await renderAsync(response.data, previewContainerRef.current, previewContainerRef.current, {
            inWrapper: false, // Don't add extra CSS wrappers
            ignoreWidth: false, // Respect document width
            experimental: true  // Better rendering
        });
      }
    } catch (err) {
      console.error("Preview error:", err);
      setError('Could not load the document preview.');
    } finally {
      setIsPreviewLoading(false);
    }
  };

  // --- Handlers ---

  const handleTemplateSelect = async (templateId) => {
    if (!templateId) {
        setDocumentId(null);
        if (previewContainerRef.current) previewContainerRef.current.innerHTML = '';
        return;
    }
    
    setIsLoading(true);
    setError('');

    try {
      // Initialize the document in DB
      const response = await axios.post(`${API_BASE_URL}/documents/init`, { template_id: templateId });
      const { document_id } = response.data;

      if (document_id) {
        setDocumentId(document_id);
        // Load the visual preview
        await loadDocumentPreview(document_id);
      }
    } catch (err) {
      setError('Failed to initialize document.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleGenerateDocument = async () => {
    if (!documentId) return;
    
    setIsLoading(true);
    setError('');

    try {
      // 1. Send data to backend to update placeholders
      await axios.post(`${API_BASE_URL}/documents/${documentId}/generate/`, formData);
      
      // 2. Refresh the preview to show the new text
      await loadDocumentPreview(documentId);
      
      alert('Document updated successfully!');
    } catch (err) {
      setError('Failed to save data.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  // Helper to download the real file
  const handleDownload = () => {
    if (documentId) {
        window.open(`${API_BASE_URL}/documents/${documentId}/file`, '_blank');
    }
  };

  return (
    <div className="h-screen bg-gray-100 flex flex-col font-sans text-sm overflow-hidden">
      <div className="bg-white border-b border-gray-300 p-3 text-center shadow-sm h-12 flex items-center justify-center">
        <h1 className="text-gray-700 font-medium">Hujjat Yaratish</h1>
      </div>

      {error && (
        <div className="bg-red-500 text-white text-center p-2 flex items-center justify-center gap-2">
            <AlertCircle size={16} /> {error}
        </div>
      )}

      <div className="flex flex-1 overflow-hidden p-2 gap-2 h-[calc(100vh-48px)]">
        
        {/* --- LEFT: FORM --- */}
        <div className="w-[400px] bg-white border border-gray-300 rounded shadow-sm flex flex-col">
          <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-4">
            
            <div>
              <label className="text-gray-600 text-xs font-bold">Shablonni tanlang</label>
              <select 
                onChange={(e) => handleTemplateSelect(e.target.value)}
                className="w-full border border-gray-300 rounded p-2 mt-1 bg-white focus:outline-blue-500"
                disabled={isLoading}
              >
                <option value="">-- Tanlang --</option>
                {templates.map(template => (
                  <option key={template.id} value={template.id}>{template.name}</option>
                ))}
              </select>
            </div>

            {documentId && (
              <>
                <FormInput label="FIO" name="fio" value={formData.fio} onChange={handleInputChange} />
                <FormInput label="Lavozim" name="lavozim" value={formData.lavozim} onChange={handleInputChange} />
                <FormInput label="Oylik miqdori" name="oylik" value={formData.oylik} onChange={handleInputChange} />
                <FormInput label="Stavka" name="stavka" value={formData.stavka} onChange={handleInputChange} />
                <FormInput label="Foydalanuvchi nomi" name="username" value={formData.username} onChange={handleInputChange} />
                <FormInput label="Buyruq turi" name="order_type" value={formData.order_type} onChange={handleInputChange} />
              </>
            )}

            {isLoading && <div className="text-center p-4 text-blue-600">Ishlanmoqda...</div>}
          </div>

          <div className="p-4 border-t border-gray-200 bg-gray-50 flex gap-2">
            <button 
              onClick={handleGenerateDocument}
              disabled={!documentId || isLoading}
              className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded text-xs font-medium flex-1 flex items-center justify-center gap-2 disabled:bg-gray-400"
            >
              <Save size={14} />
              Saqlash va Yaratish
            </button>
          </div>
        </div>

        {/* --- RIGHT: PREVIEW (Client-Side Rendering) --- */}
        <div className="flex-1 bg-gray-200 border border-gray-300 rounded shadow-sm overflow-hidden relative flex flex-col">
            {/* Toolbar for Preview */}
            <div className="bg-white border-b p-2 flex justify-end">
                <button 
                    onClick={handleDownload}
                    disabled={!documentId}
                    className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1 rounded border text-xs"
                >
                    <FileDown size={14} /> Faylni Yuklash
                </button>
            </div>

            {/* Scrollable Container */}
            <div className="flex-1 overflow-auto p-8 flex justify-center bg-gray-100 relative">
                
                {/* Loader Overlay */}
                {isPreviewLoading && (
                    <div className="absolute inset-0 bg-white/80 z-10 flex items-center justify-center">
                        <span className="text-gray-500 font-medium">Hujjat yuklanmoqda...</span>
                    </div>
                )}

                {/* The Paper */}
                {documentId ? (
                    <div 
                        ref={previewContainerRef} 
                        className="bg-white shadow-xl min-h-[800px] w-[900px] p-10" // Simulates A4 paper look
                    >
                        {/* docx-preview will render content here */}
                    </div>
                ) : (
                    <div className="text-gray-400 self-center">Shablon tanlang.</div>
                )}
            </div>
        </div>
      </div>
    </div>
  );
}

const FormInput = ({ label, name, value, onChange, placeholder }) => (
  <div className="flex flex-col gap-1">
    <label className="text-gray-600 text-xs">{label}</label>
    <input 
      type="text" 
      name={name}
      value={value} 
      onChange={onChange}
      placeholder={placeholder || `...`}
      className="w-full border border-gray-300 rounded p-2 text-gray-700 focus:outline-blue-500" 
    />
  </div>
);

export default App;