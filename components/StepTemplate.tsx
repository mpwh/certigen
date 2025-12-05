
import React, { useRef } from 'react';
import { Upload, Move, Image as ImageIcon, Type, Palette, AlignLeft, AlignCenter, AlignRight } from 'lucide-react';
import { TemplateConfig, TextAlign } from '../types';

interface StepTemplateProps {
  config: TemplateConfig;
  onConfigChange: (config: TemplateConfig) => void;
  certificateName: string;
  onCertificateNameChange: (name: string) => void;
  onNext: () => void;
}

// Portrait Templates
const PREDEFINED_TEMPLATES = [
  "https://images.unsplash.com/photo-1544377193-33dcf4d68fb5?q=80&w=800&auto=format&fit=crop", // Portrait Abstract
  "https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?q=80&w=800&auto=format&fit=crop", // Portrait Texture
  "https://images.unsplash.com/photo-1607346256330-dee7af15f7c5?q=80&w=800&auto=format&fit=crop", // Red/Gold Aesthetic
];

export const StepTemplate: React.FC<StepTemplateProps> = ({ config, onConfigChange, certificateName, onCertificateNameChange, onNext }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        onConfigChange({
          ...config,
          imageUrl: url,
          width: img.width,
          height: img.height,
        });
      };
      img.src = url;
    }
  };

  const handleImageClick = (e: React.MouseEvent<HTMLImageElement>) => {
    if (!imageRef.current || !config.imageUrl) return;

    // Get the bounding rectangle of the ACTUAL image element, not the container
    const rect = imageRef.current.getBoundingClientRect();
    
    // Calculate click position relative to the image top-left
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Convert to percentage of the image dimensions
    const percentX = (x / rect.width) * 100;
    const percentY = (y / rect.height) * 100;

    // Clamp values between 0-100 to prevent out of bounds
    const clampedX = Math.max(0, Math.min(100, percentX));
    const clampedY = Math.max(0, Math.min(100, percentY));

    onConfigChange({
      ...config,
      nameField: { ...config.nameField, x: clampedX, y: clampedY },
    });
  };

  const updateAlign = (align: TextAlign) => {
    onConfigChange({
        ...config,
        nameField: { ...config.nameField, textAlign: align }
    });
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Configuration Section */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Inputs */}
        <div className="lg:col-span-1 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Certificate Name</label>
            <input 
              type="text" 
              value={certificateName}
              onChange={(e) => onCertificateNameChange(e.target.value)}
              placeholder="e.g. Hackathon Participation"
              className="w-full px-4 py-2 rounded-lg border border-gray-300 bg-white text-gray-900 focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
            />
            <p className="text-xs text-gray-500 mt-1">Used for naming the generated files.</p>
          </div>

          <div>
             <label className="block text-sm font-medium text-gray-700 mb-2">Template Source</label>
             <div className="grid grid-cols-2 gap-2">
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="flex flex-col items-center justify-center h-24 border-2 border-dashed border-gray-300 rounded-lg hover:border-brand-500 hover:bg-brand-50 transition group bg-white"
                >
                  <Upload className="w-6 h-6 text-gray-400 group-hover:text-brand-500 mb-1" />
                  <span className="text-xs font-medium text-gray-600 group-hover:text-brand-600">Upload</span>
                  <input type="file" accept="image/*" ref={fileInputRef} className="hidden" onChange={handleFileUpload} />
                </button>
                {PREDEFINED_TEMPLATES.map((url, idx) => (
                  <button 
                  key={idx}
                  onClick={() => onConfigChange({...config, imageUrl: url})}
                  className={`h-24 rounded-lg overflow-hidden border-2 transition relative ${config.imageUrl === url ? 'border-brand-600 ring-2 ring-brand-100' : 'border-transparent hover:border-gray-200'} bg-white`}
                >
                  <img src={url} alt={`Template ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
                ))}
             </div>
          </div>

          {/* Style Controls */}
          <div className="space-y-4">
             <h4 className="font-semibold text-sm text-gray-900 flex items-center gap-2">
               <Palette className="w-4 h-4" />
               Text Style
             </h4>
             
             {/* Font Size */}
             <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-xs font-medium text-gray-600 flex items-center gap-1">
                    <Type className="w-3 h-3" /> Size
                  </label>
                  <span className="text-xs text-gray-500">{config.nameField.fontSize}pt</span>
                </div>
                <input 
                  type="range" 
                  min="12" 
                  max="120" 
                  value={config.nameField.fontSize}
                  onChange={(e) => onConfigChange({
                    ...config,
                    nameField: { ...config.nameField, fontSize: Number(e.target.value) }
                  })}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-brand-600"
                />
             </div>

             {/* Alignment */}
             <div>
                <label className="block text-xs font-medium text-gray-600 mb-2">Alignment</label>
                <div className="flex rounded-lg border border-gray-300 overflow-hidden divide-x divide-gray-300 bg-white">
                    <button 
                        onClick={() => updateAlign('left')}
                        className={`flex-1 p-2 flex justify-center hover:bg-gray-50 ${config.nameField.textAlign === 'left' ? 'bg-brand-50 text-brand-600' : 'text-gray-600'}`}
                        title="Align Left"
                    >
                        <AlignLeft className="w-4 h-4" />
                    </button>
                    <button 
                        onClick={() => updateAlign('center')}
                        className={`flex-1 p-2 flex justify-center hover:bg-gray-50 ${config.nameField.textAlign === 'center' ? 'bg-brand-50 text-brand-600' : 'text-gray-600'}`}
                        title="Align Center"
                    >
                        <AlignCenter className="w-4 h-4" />
                    </button>
                    <button 
                        onClick={() => updateAlign('right')}
                        className={`flex-1 p-2 flex justify-center hover:bg-gray-50 ${config.nameField.textAlign === 'right' ? 'bg-brand-50 text-brand-600' : 'text-gray-600'}`}
                        title="Align Right"
                    >
                        <AlignRight className="w-4 h-4" />
                    </button>
                </div>
             </div>

             {/* Font Color */}
             <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Color</label>
                <div className="flex gap-2 items-center">
                  <div className="relative w-10 h-10 rounded-full overflow-hidden border border-gray-300 shadow-sm bg-white">
                    <input 
                      type="color" 
                      value={config.nameField.fontColor}
                      onChange={(e) => onConfigChange({
                        ...config,
                        nameField: { ...config.nameField, fontColor: e.target.value }
                      })}
                      className="absolute -top-1/2 -left-1/2 w-[200%] h-[200%] cursor-pointer p-0 border-0"
                    />
                  </div>
                  <span className="text-xs font-mono text-gray-500 bg-white border border-gray-200 px-2 py-1 rounded">{config.nameField.fontColor}</span>
                </div>
             </div>
          </div>

          <div className="bg-blue-50 p-4 rounded-lg text-sm text-blue-800 border border-blue-100">
            <h4 className="font-semibold flex items-center gap-2 mb-1">
              <Move className="w-4 h-4" />
              Positioning
            </h4>
            <p>Click precisely on the line where you want the name to appear. The red marker shows the anchor point.</p>
          </div>

          <button
          onClick={onNext}
          disabled={!config.imageUrl || !certificateName}
          className="w-full bg-brand-600 hover:bg-brand-700 text-white px-8 py-3 rounded-lg font-medium shadow-lg shadow-brand-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center justify-center gap-2"
        >
          Next Step
          <Move className="w-4 h-4" />
        </button>
        </div>

        {/* Right Column: Large Preview */}
        <div className="lg:col-span-2 bg-gray-100 rounded-xl p-4 flex items-center justify-center min-h-[600px] border border-gray-200 overflow-hidden relative">
           {config.imageUrl ? (
             <div className="relative inline-block shadow-2xl">
               {/* 
                  IMPORTANT: The click handler must be on the IMAGE itself, not the container.
                  This ensures X/Y coordinates are relative to the image's dimensions.
               */}
               <img 
                 ref={imageRef}
                 src={config.imageUrl} 
                 alt="Certificate Preview" 
                 onClick={handleImageClick}
                 className="max-w-full max-h-[800px] object-contain cursor-crosshair block"
                 draggable={false}
               />
               
               {/* Marker: Positioned absolute relative to the wrapper div */}
               <div 
                 className="absolute transform -translate-y-1/2 pointer-events-none flex flex-col items-center justify-center"
                 style={{ 
                    left: `${config.nameField.x}%`, 
                    top: `${config.nameField.y}%`,
                    // Adjust translate based on alignment:
                    // Left align: no X translation (starts at X)
                    // Center align: -50% X translation (centered at X)
                    // Right align: -100% X translation (ends at X)
                    transform: `translate(${config.nameField.textAlign === 'center' ? '-50%' : config.nameField.textAlign === 'right' ? '-100%' : '0%'}, -50%)`
                 }}
               >
                 {/* Visual Anchor Indicator */}
                 <div className={`absolute w-4 h-4 border-2 border-red-500 rounded-full bg-white/20 
                    ${config.nameField.textAlign === 'left' ? '-left-2' : config.nameField.textAlign === 'right' ? '-right-2' : ''}
                 `}></div>

                 {/* Vertical/Horizontal lines centered on the Anchor point */}
                 <div className={`absolute w-0.5 h-8 bg-red-500 ${config.nameField.textAlign === 'left' ? 'left-0' : config.nameField.textAlign === 'right' ? 'right-0' : ''}`}></div>
                 <div className={`absolute w-8 h-0.5 bg-red-500 ${config.nameField.textAlign === 'left' ? 'left-0' : config.nameField.textAlign === 'right' ? 'right-0' : ''}`}></div>
                 
                 {/* Name Tag Preview */}
                 <div className={`absolute flex w-[500px] ${config.nameField.textAlign === 'left' ? 'justify-start' : config.nameField.textAlign === 'right' ? 'justify-end' : 'justify-center'}`}>
                    <span 
                      style={{ 
                        fontSize: `${config.nameField.fontSize}px`, 
                        color: config.nameField.fontColor,
                        textShadow: '0px 0px 2px rgba(255,255,255,0.5)',
                        textAlign: config.nameField.textAlign
                      }}
                      className="font-bold font-certificate whitespace-nowrap"
                    >
                        Name Here / الاسم هنا
                    </span>
                 </div>
               </div>
             </div>
           ) : (
             <div className="text-center text-gray-400">
                <ImageIcon className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p>Select or upload a template to begin</p>
             </div>
           )}
        </div>
      </div>
    </div>
  );
};
