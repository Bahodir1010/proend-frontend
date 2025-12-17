import React, { useState } from 'react';
import { DocumentEditor } from "@onlyoffice/document-editor-react";
import { Save, ChevronDown, Calendar, Search } from 'lucide-react';

const OrderCreationPage = () => {
  // State for form fields
  const [formData, setFormData] = useState({
    fio: 'Ali Valiyev',
    orderType: "Lavozim o'zgarishi to'g'risida",
    position: 'Dasturchi',
    salary: '3000000',
    rate: '0.25',
    date: '',
    bookNumber: '',
    signers: 'Ketma-ket hamma',
    content: ''
  });

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col font-sans text-sm">
      {/* Top Header */}
      <div className="bg-white border-b border-gray-300 p-3 text-center shadow-sm">
        <h1 className="text-gray-700 font-medium">Buyruq yaratish</h1>
      </div>

      <div className="flex flex-1 overflow-hidden p-2 gap-2">
        
        {/* LEFT SIDEBAR: Form Inputs */}
        <div className="w-1/3 bg-white border border-gray-300 rounded shadow-sm flex flex-col overflow-y-auto custom-scrollbar">
          <div className="p-4 space-y-4">
            
            {/* Field: FIO */}
            <FormSelect label="FIO" value={formData.fio} />

            {/* Field: Order Type */}
            <FormSelect label="Buyruq turi" value={formData.orderType} />

            {/* Field: New Position */}
            <FormSelect label="Yangi lavozim" value={formData.position} />

            {/* Field: Salary */}
            <FormInput label="Yangi oylik miqdori" value={formData.salary} />

            {/* Field: Rate */}
            <FormSelect label="Yangi stavka" value={formData.rate} />

            {/* Field: Date */}
            <div className="flex flex-col gap-1">
              <label className="text-gray-600 text-xs">Buyruq sanasi</label>
              <div className="relative">
                <input type="text" placeholder="Sanani tanlang" className="w-full border border-gray-300 rounded p-2 text-gray-700 focus:outline-blue-500" />
                <Calendar className="absolute right-2 top-2 text-gray-400 w-4 h-4" />
              </div>
            </div>

            {/* Field: Book Number */}
            <FormInput label="Buyruqni kitobdagi raqami" placeholder="Buyruq raqamini kiriting" />

            {/* Field: Signers */}
            <FormInput label="Imzolovchilar" placeholder="Tanlang" />

            {/* Field: Signing Type */}
            <FormSelect label="Imzolash turi" value={formData.signers} />

            {/* Field: Observers */}
            <FormInput label="Tanishuvchilar" placeholder="Tanlang" />

            {/* Field: Content */}
            <div className="flex flex-col gap-1">
              <label className="text-gray-600 text-xs">Buyruq mazmuni</label>
              <textarea 
                className="w-full border border-gray-300 rounded p-2 h-24 resize-none focus:outline-blue-500"
                placeholder="Buyruq mazmunini kiriting"
              ></textarea>
            </div>
          </div>

          {/* Sidebar Footer Buttons */}
          <div className="mt-auto p-4 border-t border-gray-200 bg-gray-50 flex gap-2 sticky bottom-0">
            <button className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded text-xs font-medium flex-1">
              Jarayonni boshlash
            </button>
            <button className="bg-gray-500 hover:bg-gray-600 text-white py-2 px-4 rounded text-xs font-medium flex items-center justify-center gap-2">
              <Save size={14} />
              Qoralama sifatida saqlash
            </button>
          </div>
        </div>

        {/* RIGHT SIDE: REAL ONLYOFFICE EDITOR */}
        <div className="flex-1 bg-white border border-gray-300 rounded shadow-sm flex flex-col overflow-hidden relative">
          
          <DocumentEditor
            id="docxEditor"
            documentServerUrl="http://localhost/"
            config={{
              document: {
                fileType: "docx",
                // Generate a unique key so it doesn't cache an old version
                key: "doc-" + Date.now(), 
                title: "Buyruq-Shablon.docx",
                // IMPORTANT: This URL must be accessible by the Docker container.
                // We use a public test file here. Later, replace this with your backend URL.
                url: "https://file-examples.com/storage/fe8c7eef0c6364f6c95046c/2017/02/file-sample_100kB.docx",
              },
              documentType: "word",
              editorConfig: {
                mode: 'edit',
                lang: "uz-Latn-UZ", // Uzbek Latin Interface
                customization: {
                    zoom: 100,
                    // Hides the "About" section to make it look cleaner
                    compactHeader: true, 
                    toolbarNoTabs: false,
                }
              }
            }}
            events_onDocumentReady={(event) => {
               console.log("ONLYOFFICE Editor is Ready!");
            }}
            events_onError={(event) => {
               console.error("ONLYOFFICE Error:", event);
            }}
          />

        </div>

      </div>
    </div>
  );
};

// --- Helper Components ---

const FormInput = ({ label, value, placeholder }) => (
  <div className="flex flex-col gap-1">
    <label className="text-gray-600 text-xs">{label}</label>
    <input 
      type="text" 
      defaultValue={value} 
      placeholder={placeholder}
      className="w-full border border-gray-300 rounded p-2 text-gray-700 focus:outline-blue-500 focus:ring-1 focus:ring-blue-500" 
    />
  </div>
);

const FormSelect = ({ label, value }) => (
  <div className="flex flex-col gap-1">
    <label className="text-gray-600 text-xs">{label}</label>
    <div className="relative">
      <select 
        className="w-full border border-gray-300 rounded p-2 text-gray-700 appearance-none bg-white focus:outline-blue-500"
        defaultValue={value}
      >
        <option>{value || "Tanlang"}</option>
        <option>Boshqa variant...</option>
      </select>
      <ChevronDown className="absolute right-2 top-2.5 text-gray-400 w-4 h-4 pointer-events-none" />
    </div>
  </div>
);

export default OrderCreationPage;