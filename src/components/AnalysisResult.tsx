import React from 'react';
import { ShieldCheck, ShieldAlert, Clock, Info, User, AlertTriangle } from 'lucide-react';
import { motion } from 'motion/react';
import { CCTVNotification } from '../types';

interface AnalysisResultProps {
  notification: CCTVNotification;
}

export default function AnalysisResult({ notification }: AnalysisResultProps) {
  const { result, imageUrl, timestamp } = notification;
  if (!result) return null;

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bento-card h-full p-0 flex-row flex-wrap lg:flex-nowrap"
    >
      <div className="relative w-full lg:w-3/5 min-h-[300px] bg-black">
        <img 
          src={imageUrl} 
          alt="Security Scan" 
          className="w-full h-full object-contain opacity-90"
          referrerPolicy="no-referrer"
        />
        
        {/* SVG Overlay for Bounding Boxes */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none">
          {result.bounds?.map((bound, i) => (
            <g key={i}>
              <rect
                x={`${bound.box_2d[1] / 10}%`}
                y={`${bound.box_2d[0] / 10}%`}
                width={`${(bound.box_2d[3] - bound.box_2d[1]) / 10}%`}
                height={`${(bound.box_2d[2] - bound.box_2d[0]) / 10}%`}
                fill="none"
                stroke={bound.label.toLowerCase().includes('human') ? '#00ff88' : '#e2e8f0'}
                strokeWidth="2"
                className="drop-shadow-[0_0_8px_rgba(0,255,136,0.5)]"
              />
              <text
                x={`${bound.box_2d[1] / 10}%`}
                y={`${(bound.box_2d[0] / 10) - 1}%`}
                className="text-[9px] font-mono fill-white"
                style={{ textShadow: '1px 1px 4px black' }}
              >
                {bound.label.toUpperCase()} ({(result.confidence * 100).toFixed(0)}%)
              </text>
            </g>
          ))}
        </svg>

        <div className="absolute top-4 left-4">
          <div className={`px-4 py-1 flex items-center gap-2 rounded-lg backdrop-blur-md border ${
            result.isHumanDetected 
              ? 'bg-bento-danger/20 border-bento-danger/50 text-bento-danger' 
              : 'bg-bento-accent/20 border-bento-accent/50 text-bento-accent'
          }`}>
            <div className={`w-2 h-2 rounded-full animate-pulse ${result.isHumanDetected ? 'bg-bento-danger shadow-[0_0_8px_var(--color-bento-danger)]' : 'bg-bento-accent shadow-[0_0_8px_var(--color-bento-accent)]'}`} />
            <span className="text-[10px] font-extrabold uppercase tracking-[0.2em]">
              {result.isHumanDetected ? 'POSITIVE_DETECT' : 'SYSTEM_SECURE'}
            </span>
          </div>
        </div>
      </div>

      <div className="w-full lg:w-2/5 p-8 flex flex-col gap-8 bg-gradient-to-br from-white/[0.02] to-transparent">
        <div className="flex justify-between items-start">
          <div className="space-y-1">
            <h2 className="text-bento-text-dim text-[10px] font-mono uppercase tracking-[0.3em]">Neural Analytics</h2>
            <div className={`text-xl font-black uppercase tracking-tight ${result.isHumanDetected ? 'text-bento-danger' : 'text-bento-accent'}`}>
              {result.isHumanDetected ? 'Human Integrity Validated' : 'Object Signature: Noise'}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="p-5 bg-white/[0.03] rounded-xl border border-bento-border relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-1 h-full bg-bento-accent opacity-40" />
            <div className="flex items-center gap-2 mb-3">
              <Info size={12} className="text-bento-accent" />
              <span className="text-[10px] font-bold text-bento-text-dim uppercase tracking-widest">Logic Stream</span>
            </div>
            <p className="text-bento-text-main text-xs leading-relaxed italic opacity-80">
              "{result.reasoning}"
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-white/[0.03] rounded-xl border border-bento-border">
              <span className="text-bento-text-dim text-[9px] uppercase font-mono tracking-widest block mb-2">Signal Strength</span>
              <div className="flex items-end gap-1">
                <span className="text-2xl font-mono text-white font-bold">{(result.confidence * 100).toFixed(0)}</span>
                <span className="text-bento-text-dim text-[10px] mb-1.5">%</span>
              </div>
            </div>
            <div className="p-4 bg-white/[0.03] rounded-xl border border-bento-border">
              <span className="text-bento-text-dim text-[9px] uppercase font-mono tracking-widest block mb-2">Model Version</span>
              <span className="text-xs font-bold text-white">GEN-3.1 PRO</span>
            </div>
          </div>

          <div>
            <span className="text-bento-text-dim text-[9px] uppercase font-mono tracking-widest block mb-3">Signature Tags</span>
            <div className="flex flex-wrap gap-2">
              {result.objectsFound.map((obj, i) => (
                <span key={i} className="px-3 py-1 bg-white/[0.05] border border-bento-border text-bento-text-dim text-[10px] font-mono rounded-md hover:border-bento-accent/30 transition-colors">
                  {obj.toUpperCase()}
                </span>
              ))}
            </div>
          </div>
        </div>
        
        <div className="mt-auto pt-6 border-t border-bento-border/50 flex justify-between items-center">
            <div className="text-[10px] font-mono text-bento-text-dim">{timestamp.toLocaleTimeString()} UTC</div>
            <div className="text-[10px] font-mono text-bento-text-dim uppercase">Security Node: 0xF24A</div>
        </div>
      </div>
    </motion.div>
  );
}
