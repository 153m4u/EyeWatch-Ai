import React, { useRef, useState } from 'react';
import { Upload, X, ShieldAlert, ShieldCheck, Search, Loader2, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { CCTVNotification, DetectionResult } from '../types';
import { analyzeSecuritySnapshot } from '../lib/gemini';

interface ImageScannerProps {
  onScanComplete: (notification: CCTVNotification) => void;
}

export default function ImageScanner({ onScanComplete }: ImageScannerProps) {
  const [image, setImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('Please upload an image file.');
      return;
    }
    setError(null);
    const reader = new FileReader();
    reader.onload = (e) => setImage(e.target?.result as string);
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const triggerScan = async () => {
    if (!image) return;
    setIsAnalyzing(true);
    setError(null);

    try {
      const base64Data = image.split(',')[1];
      const result = await analyzeSecuritySnapshot(base64Data);
      
      const newNotification: CCTVNotification = {
        id: crypto.randomUUID(),
        timestamp: new Date(),
        imageUrl: image,
        result,
        status: 'completed'
      };
      
      onScanComplete(newNotification);
      setImage(null);
    } catch (err) {
      setError('Analysis failed. Please check your connection and try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="w-full h-full">
      <div 
        className={`relative h-full flex items-center justify-center transition-all duration-500 ${
          image ? 'bg-black' : 'bg-black/20 hover:bg-white/[0.02]'
        }`}
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
      >
        {!image ? (
          <div 
            className="p-12 text-center cursor-pointer group"
            onClick={() => fileInputRef.current?.click()}
          >
            <div className="w-16 h-16 bg-bento-card border border-bento-border rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 group-hover:border-bento-accent/50 transition-all duration-300">
              <Upload className="w-8 h-8 text-bento-text-dim group-hover:text-bento-accent" />
            </div>
            <h3 className="text-white font-bold mb-2 tracking-tight uppercase">Upload Security Snapshot</h3>
            <p className="text-bento-text-dim text-[11px] font-mono tracking-widest uppercase opacity-60">Drag and drop or click to ingest feed</p>
          </div>
        ) : (
          <div className="relative w-full h-full flex items-center justify-center p-8 bg-[radial-gradient(var(--color-bento-accent-soft)_1px,transparent_1px)] bg-[size:32px_32px]">
            <div className="relative max-w-full max-h-full aspect-video shadow-[0_0_50px_rgba(0,0,0,0.5)] border border-bento-border">
              <img 
                src={image} 
                alt="Preview" 
                className="w-full h-full object-contain"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 border border-white/5 pointer-events-none" />
              
              {/* Scan Line effect */}
              {isAnalyzing && (
                <motion.div 
                  initial={{ top: 0 }}
                  animate={{ top: '100%' }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  className="absolute left-0 right-0 h-0.5 bg-bento-accent shadow-[0_0_15px_var(--color-bento-accent)] z-10 opacity-60"
                />
              )}
            </div>
            
            <button 
              onClick={() => setImage(null)}
              className="absolute top-4 right-4 p-2 bg-bento-card hover:bg-bento-danger/20 hover:text-bento-danger border border-bento-border rounded-lg text-bento-text-dim transition-all z-20"
            >
              <X size={18} />
            </button>

            <div className="absolute bottom-10 left-1/2 -translate-x-1/2 w-[90%] flex items-center justify-between p-4 bg-bento-card/90 backdrop-blur-md border border-bento-border rounded-xl shadow-2xl z-20">
              <div className="flex flex-col gap-0.5">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-bento-accent rounded-full" />
                  <span className="text-[10px] uppercase tracking-widest font-mono text-bento-text-dim">Source: STATIC_INGEST</span>
                </div>
                <div className="text-[10px] uppercase font-mono text-bento-accent/80 tracking-tighter">Ready for neural analysis</div>
              </div>
              <button
                onClick={triggerScan}
                disabled={isAnalyzing}
                className="px-8 py-2.5 bg-bento-accent hover:brightness-110 disabled:grayscale text-black font-extrabold rounded-lg transition-all flex items-center gap-3 uppercase text-[11px] tracking-tight overflow-hidden relative"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Search className="w-3.5 h-3.5" />
                    Expose Detection
                  </>
                )}
              </button>
            </div>
          </div>
        )}
        <input 
          type="file" 
          ref={fileInputRef} 
          className="hidden" 
          accept="image/*" 
          onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
        />
      </div>

      {error && (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute bottom-4 left-4 p-3 bg-bento-danger/10 border border-bento-danger/20 rounded-lg flex items-center gap-3 text-bento-danger text-[10px] font-mono uppercase tracking-wider z-30"
        >
          <AlertTriangle className="w-3.5 h-3.5" />
          {error}
        </motion.div>
      )}
    </div>
  );
}
