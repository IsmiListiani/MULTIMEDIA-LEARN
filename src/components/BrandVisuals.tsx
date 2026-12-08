import React, { useState } from 'react';
import {
  Box,
  Camera,
  Cpu,
  Film,
  Layers,
  Mic,
  Monitor,
  Music,
  Palette,
  PenTool,
  Sparkles,
  Video,
} from 'lucide-react';
import type { MatchIconKey } from '../types/app';

export function MultimediaLearnLogo({ size = 36 }: { size?: number }) {
  return (
    <div
      style={{ width: size, height: size }}
      className="rounded-xl bg-gradient-to-br from-[#38D6FF] via-[#1677FF] to-[#071A36] p-1.5 flex items-center justify-center shadow-[0_0_18px_rgba(56,214,255,0.45)] border border-white/25 shrink-0"
    >
      <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
        <rect x="3" y="5" width="26" height="22" rx="6" fill="#071A36" stroke="#38D6FF" strokeWidth="1.8" />
        <polygon points="13,11 22,16 13,21" fill="#38D6FF" />
        <circle cx="9" cy="11" r="1.5" fill="#A7DEFF" />
      </svg>
    </div>
  );
}

export function ResilientImage({
  src,
  alt,
  fallbackTitle,
  className = '',
}: {
  src: string;
  alt: string;
  fallbackTitle: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`bg-gradient-to-br from-[#071A36] via-[#102B55] to-[#1677FF] flex items-center justify-center text-center p-3 ${className}`}
      >
        <span className="text-xs font-extrabold text-[#A7DEFF] leading-snug">
          {fallbackTitle}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
      className={className}
      loading="lazy"
    />
  );
}

export function MatchItemIcon({
  iconKey,
  className = 'w-5 h-5',
}: {
  iconKey: MatchIconKey;
  className?: string;
}) {
  switch (iconKey) {
    case 'camera':
      return <Camera className={className} />;
    case 'mic':
      return <Mic className={className} />;
    case 'video':
      return <Video className={className} />;
    case 'layers':
      return <Layers className={className} />;
    case 'pen':
      return <PenTool className={className} />;
    case 'sparkles':
      return <Sparkles className={className} />;
    case 'cpu':
      return <Cpu className={className} />;
    case 'monitor':
      return <Monitor className={className} />;
    case 'palette':
      return <Palette className={className} />;
    case 'music':
      return <Music className={className} />;
    case 'film':
      return <Film className={className} />;
    case 'box':
      return <Box className={className} />;
    default:
      return <Sparkles className={className} />;
  }
}
