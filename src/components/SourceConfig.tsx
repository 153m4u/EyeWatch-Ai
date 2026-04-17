import React, { useState } from 'react';
import { Settings, Link as LinkIcon, Plus, Check, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { CameraSource } from '../types';

interface SourceConfigProps {
  currentSourceId: string;
  availableSources: CameraSource[];
  onSelect: (sourceId: string) => void;
  onUpdateSources: (sources: CameraSource[]) => void;
}

export default function SourceConfig({ 
  currentSourceId, 
  availableSources, 
  onSelect,
  onUpdateSources 
}: SourceConfigProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [newUrl, setNewUrl] = useState('');

  const currentSource = availableSources.find(s => s.id === currentSourceId);

  const handleAdd = () => {
    if (!newName.trim()) return;
    const newSource: CameraSource = {
      id: crypto.randomUUID(),
      name: newName.trim(),
      url: newUrl.trim() || undefined
    };
    const updated = [...availableSources, newSource];
    onUpdateSources(updated);
    onSelect(newSource.id);
    setNewName('');
    setNewUrl('');
    setIsAdding(false);
  };

  return (
    <div className="absolute top-4 right-4 z-30">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-2 py-1 bg-bento-bg/80 border border-bento-border rounded-lg hover:border-bento-accent/50 transition-all group backdrop-blur-sm"
      >
        <span className="text-[9px] font-mono text-bento-accent/70 group-hover:text-bento-accent uppercase tracking-tighter">
          {currentSource?.name || 'No Source'}
        </span>
        <Settings size={12} className="text-bento-text-dim group-hover:text-bento-accent transition-colors" />
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop for closing */}
            <div className="fixed inset-0 z-[-1]" onClick={() => setIsOpen(false)} />
            
            <motion.div 
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              className="absolute top-full right-0 mt-2 w-64 bg-bento-card border border-bento-border rounded-xl shadow-2xl p-4 overflow-hidden"
            >
              <div className="flex items-center justify-between mb-4 pb-2 border-b border-bento-border">
                <h3 className="text-[10px] font-bold text-white uppercase tracking-widest flex items-center gap-2">
                  <LinkIcon size={12} className="text-bento-accent" />
                  Source Config
                </h3>
                <button onClick={() => setIsOpen(false)} className="text-bento-text-dim hover:text-white">
                  <X size={14} />
                </button>
              </div>

              <div className="space-y-2 max-h-48 overflow-y-auto pr-1 mb-4 custom-scrollbar">
                {availableSources.map(source => (
                  <button
                    key={source.id}
                    onClick={() => { onSelect(source.id); setIsOpen(false); }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs flex items-center justify-between transition-colors ${
                      source.id === currentSourceId 
                        ? 'bg-bento-accent/10 border border-bento-accent/30 text-bento-accent' 
                        : 'bg-white/[0.02] border border-transparent text-bento-text-dim hover:bg-white/[0.05]'
                    }`}
                  >
                    <span className="truncate">{source.name}</span>
                    {source.id === currentSourceId && <Check size={10} />}
                  </button>
                ))}
              </div>

              {!isAdding ? (
                <button 
                  onClick={() => setIsAdding(true)}
                  className="w-full py-2 border border-dashed border-bento-border rounded-lg text-[10px] text-bento-text-dim hover:text-bento-accent hover:border-bento-accent/50 transition-all flex items-center justify-center gap-2"
                >
                  <Plus size={12} />
                  Add New Source
                </button>
              ) : (
                <div className="space-y-3 p-3 bg-white/[0.02] rounded-lg border border-bento-border animate-in fade-in slide-in-from-top-2">
                  <input 
                    autoFocus
                    value={newName}
                    onChange={e => setNewName(e.target.value)}
                    placeholder="Source Label (e.g. Lobby)"
                    className="w-full bg-bento-bg border border-bento-border rounded px-2 py-1.5 text-[11px] focus:outline-none focus:border-bento-accent"
                  />
                  <input 
                    value={newUrl}
                    onChange={e => setNewUrl(e.target.value)}
                    placeholder="URL/IP (Optional)"
                    className="w-full bg-bento-bg border border-bento-border rounded px-2 py-1.5 text-[11px] focus:outline-none focus:border-bento-accent"
                  />
                  <div className="flex gap-2">
                    <button 
                      onClick={handleAdd}
                      className="flex-1 py-1.5 bg-bento-accent text-black font-bold text-[10px] rounded hover:brightness-110"
                    >
                      SAVE
                    </button>
                    <button 
                      onClick={() => setIsAdding(false)}
                      className="px-3 py-1.5 bg-zinc-800 text-zinc-400 font-bold text-[10px] rounded hover:text-white"
                    >
                      CANCEL
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
