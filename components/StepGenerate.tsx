
import React, { useEffect, useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { Download, CheckCircle, Loader2, ArrowLeft, RefreshCw, AlertCircle } from 'lucide-react';
import { TemplateConfig, Recipient, GeneratedFile, A4_WIDTH_PT, A4_HEIGHT_PT } from '../types';

interface StepGenerateProps {
  config: TemplateConfig;
  recipients: Recipient[];
  certificateName: string;
  onBack: () => void;
  onReset: () => void;
}

// Utility to detect Arabic characters
const isArabic = (text: string) => {
    const arabicPattern = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
    return arabicPattern.test(text);
};

// Basic RTL Reverser for Arabic visualization
const reverseString = (str: string) => {
    return str.split('').reverse().join('');
};

export const StepGenerate: React.FC<StepGenerateProps> = ({ config, recipients, certificateName, onBack, onReset }) => {
  const [files, setFiles] = useState<GeneratedFile[]>([]);
  const [progress, setProgress] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const generateAll = async () => {
      // Initialize state
      const initialFiles = recipients.map(r => ({
        recipientId: r.id,
        fileName: `${certificateName} (${r.name.replace(/\s+/g, '_')}).pdf`,
        url: '',
        status: 'pending' as const
      }));
      setFiles(initialFiles);
      setError(null);

      try {
        // 1. Wait for fonts to load (Simonetta & Amiri)
        await document.fonts.ready;

        // 2. Fetch template bytes
        const imageResponse = await fetch(config.imageUrl);
        if (!imageResponse.ok) throw new Error("Failed to fetch template image");
        let imageBytes = await imageResponse.arrayBuffer();
        
        // 3. Detect Image Type via Magic Bytes
        const header = new Uint8Array(imageBytes.slice(0, 4));
        let isPng = false;
        let isJpg = false;

        // PNG: 89 50 4E 47
        if (header[0] === 0x89 && header[1] === 0x50 && header[2] === 0x4E && header[3] === 0x47) {
            isPng = true;
        } 
        // JPEG: FF D8 FF
        else if (header[0] === 0xFF && header[1] === 0xD8 && header[2] === 0xFF) {
            isJpg = true;
        }

        // 4. Convert if unsupported format (e.g. WebP)
        if (!isPng && !isJpg) {
            imageBytes = await new Promise<ArrayBuffer>((resolve, reject) => {
                const img = new Image();
                img.crossOrigin = "anonymous";
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    canvas.width = img.width;
                    canvas.height = img.height;
                    const ctx = canvas.getContext('2d');
                    if (!ctx) return reject(new Error("Failed to get canvas context"));
                    ctx.drawImage(img, 0, 0);
                    canvas.toBlob((blob) => {
                        if (blob) {
                            blob.arrayBuffer().then(resolve).catch(reject);
                        } else {
                            reject(new Error("Canvas to Blob failed"));
                        }
                    }, 'image/png');
                };
                img.onerror = () => reject(new Error("Failed to load image for conversion"));
                img.src = config.imageUrl;
            });
            isPng = true;
        }

        let completed = 0;

        // Create an offscreen canvas for text rendering
        const textCanvas = document.createElement('canvas');
        const ctx = textCanvas.getContext('2d');
        if (!ctx) throw new Error("Could not create canvas context");

        for (let i = 0; i < recipients.length; i++) {
          if (!isMounted) break;
          
          const recipient = recipients[i];
          setFiles(prev => prev.map((f, idx) => idx === i ? { ...f, status: 'generating' } : f));

          try {
            const pdfDoc = await PDFDocument.create();
            const page = pdfDoc.addPage([A4_WIDTH_PT, A4_HEIGHT_PT]);
            
            let embeddedImage;
            if (isPng) {
                embeddedImage = await pdfDoc.embedPng(imageBytes);
            } else {
                embeddedImage = await pdfDoc.embedJpg(imageBytes);
            }
            
            // Draw template
            page.drawImage(embeddedImage, {
              x: 0,
              y: 0,
              width: A4_WIDTH_PT,
              height: A4_HEIGHT_PT,
            });

            // --- TEXT RENDERING VIA CANVAS ---
            // This is the "Magic" step to support Arabic/Mixed fonts correctly
            // 1. Configure High-Res Canvas
            const scaleFactor = 4; // Render at 4x resolution for crisp text
            
            // Use configured font size
            const fontSizePt = config.nameField.fontSize; 
            const fontSizePx = fontSizePt * 1.33; // Approx pt to px conversion
            
            // Smart Font Selection
            const isNameArabic = isArabic(recipient.name);
            const fontFamily = isNameArabic ? "Amiri" : "Simonetta";
            const fontSpec = `900 ${fontSizePx * scaleFactor}px "${fontFamily}", serif`; // 900 weight = Black/Bold
            
            ctx.font = fontSpec;
            const textMetrics = ctx.measureText(recipient.name);
            
            // Add padding to avoid clipping ascenders/descenders
            const textWidth = textMetrics.width;
            const textHeight = (fontSizePx * scaleFactor) * 2.0; // Generous height

            textCanvas.width = textWidth + 40; // Slight padding
            textCanvas.height = textHeight;

            // Clear and Draw Text
            ctx.clearRect(0, 0, textCanvas.width, textCanvas.height);
            ctx.font = fontSpec; // Reset font after resize
            
            // Use configured font color
            ctx.fillStyle = config.nameField.fontColor;
            
            ctx.textBaseline = 'middle'; 
            ctx.textAlign = 'center'; // We always draw center IN THE CANVAS, then position the canvas on PDF
            
            // Handle RTL if Arabic
            // Note: Canvas supports basic RTL but for "Simonetta" (if mixed) or ensuring explicit direction:
            // For this specific request we are relying on standard canvas text rendering which handles Arabic ligatures well.
            // However, browsers sometimes render LTR by default.
            // Using dir="rtl" on canvas isn't direct, but we can set context direction.
            if (isNameArabic) {
                ctx.direction = 'rtl';
            } else {
                ctx.direction = 'ltr';
            }

            // Draw in center of canvas
            ctx.fillText(recipient.name, textCanvas.width / 2, textCanvas.height / 2);

            // Convert Canvas to PNG Blob
            const textBlob = await new Promise<Blob | null>(resolve => textCanvas.toBlob(resolve, 'image/png'));
            if (!textBlob) throw new Error("Failed to render text to image");
            
            const textArrayBuffer = await textBlob.arrayBuffer();
            const embeddedText = await pdfDoc.embedPng(textArrayBuffer);

            // --- POSITIONING ---
            // Calculate dimensions in PDF points (scaling down by the factor we scaled up)
            const pdfTextWidth = textCanvas.width / scaleFactor;
            const pdfTextHeight = textCanvas.height / scaleFactor;

            // config.x/y are percentages of the PAGE/IMAGE
            const anchorX = (config.nameField.x / 100) * A4_WIDTH_PT;
            
            // Determine Draw X based on Alignment
            let drawX = 0;
            if (config.nameField.textAlign === 'left') {
                drawX = anchorX;
            } else if (config.nameField.textAlign === 'center') {
                drawX = anchorX - (pdfTextWidth / 2);
            } else if (config.nameField.textAlign === 'right') {
                drawX = anchorX - pdfTextWidth;
            }

            // Center Y (Convert from Top-Down % to Bottom-Up PDF Point)
            const targetY = A4_HEIGHT_PT - ((config.nameField.y / 100) * A4_HEIGHT_PT);
            const drawY = targetY - (pdfTextHeight / 2);

            page.drawImage(embeddedText, {
                x: drawX,
                y: drawY,
                width: pdfTextWidth,
                height: pdfTextHeight,
            });

            const pdfBytes = await pdfDoc.save();
            const blob = new Blob([pdfBytes], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);

            setFiles(prev => prev.map((f, idx) => idx === i ? { ...f, status: 'completed', url } : f));
          } catch (err) {
            console.error("Error generating single PDF:", err);
            setFiles(prev => prev.map((f, idx) => idx === i ? { ...f, status: 'error' } : f));
          }

          completed++;
          setProgress(Math.round((completed / recipients.length) * 100));
        }
        setIsComplete(true);

      } catch (err) {
        console.error("Fatal generation error:", err);
        setError(`Fatal error: ${err instanceof Error ? err.message : String(err)}`);
      }
    };

    generateAll();

    return () => {
        isMounted = false;
    };
  }, []);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl mx-auto">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            {error ? (
                 <AlertCircle className="w-6 h-6 text-red-500" />
            ) : isComplete ? (
                <CheckCircle className="w-6 h-6 text-green-500" />
            ) : (
                <Loader2 className="w-6 h-6 text-brand-600 animate-spin" />
            )}
            
            {error ? 'Generation Failed' : isComplete ? 'Generation Complete' : 'Generating PDFs...'}
          </h2>
          {!error && <span className="text-sm font-medium text-gray-500">{progress}%</span>}
        </div>

        {error ? (
            <div className="p-4 bg-red-50 text-red-700 rounded-lg border border-red-100 mb-6">
                {error}
            </div>
        ) : (
            <div className="w-full bg-gray-100 rounded-full h-2.5 mb-8">
            <div 
                className="bg-brand-600 h-2.5 rounded-full transition-all duration-300" 
                style={{ width: `${progress}%` }}
            ></div>
            </div>
        )}

        {/* File List */}
        <div className="grid grid-cols-1 gap-3 max-h-[400px] overflow-y-auto">
          {files.map((file) => (
            <div key={file.recipientId} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-100 hover:border-brand-200 transition">
              <div className="flex items-center gap-3">
                 <div className={`w-2 h-2 rounded-full ${file.status === 'completed' ? 'bg-green-500' : file.status === 'error' ? 'bg-red-500' : 'bg-gray-300'}`} />
                 <span className="font-medium text-gray-700 truncate max-w-[200px] sm:max-w-md font-certificate" dir="auto">{file.fileName.replace('.pdf', '').replace(`${certificateName} (`, '').replace(')', '').replace(/_/g, ' ')}</span>
              </div>
              
              {file.status === 'completed' && (
                <a 
                  href={file.url} 
                  download={file.fileName}
                  className="flex items-center gap-2 text-sm text-brand-600 hover:text-brand-800 font-medium px-3 py-1.5 bg-white border border-gray-200 rounded-md shadow-sm hover:shadow transition"
                >
                  <Download className="w-4 h-4" />
                  Download
                </a>
              )}
               {file.status === 'error' && (
                <span className="text-xs text-red-500 font-medium">Failed</span>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-between">
        <button
          onClick={onBack}
          className="text-gray-500 hover:text-gray-800 font-medium flex items-center gap-2 px-4 py-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        {(isComplete || error) && (
           <button
           onClick={onReset}
           className="bg-gray-900 text-white px-6 py-3 rounded-lg font-medium shadow-lg flex items-center gap-2 hover:bg-gray-800 transition"
         >
           <RefreshCw className="w-4 h-4" />
           Create New Batch
         </button>
        )}
      </div>
    </div>
  );
};
