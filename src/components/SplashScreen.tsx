import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Camera, Headphones, Laptop, Sparkles } from 'lucide-react';
import futuristicComputerImg from '../assets/images/futuristic_computer_1796726135470.jpg';
import { MultimediaLearnLogo, ResilientImage } from './BrandVisuals';
import { ParticleField } from './FxLayer';

export function SplashScreen({ onStart }: { onStart: () => void }) {
  return (
    <div className="h-[100dvh] w-full bg-[#051226] flex items-center justify-center min-[601px]:p-3 lg:p-4 overflow-hidden">
      <div className="relative w-full h-[100dvh] min-[601px]:max-w-[460px] min-[601px]:h-[min(94dvh,844px)] min-[601px]:rounded-[32px] overflow-y-auto overflow-x-hidden bg-gradient-to-b from-[#071A36] via-[#0D2752] to-[#1677FF] text-white min-[601px]:border-[3px] min-[601px]:border-[#38D6FF]/30 shadow-[0_24px_80px_rgba(7,26,54,0.85)] flex flex-col px-4 min-[375px]:px-6 pt-4 min-[375px]:pt-6 pb-5 safe-bottom-nav">
        {/* Background Neon Glow Orbs & Particles */}
        <div
          className="pointer-events-none absolute -top-24 -left-16 w-72 h-72 rounded-full bg-[#1677FF]/30 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute top-1/3 -right-20 w-72 h-72 rounded-full bg-[#38D6FF]/20 blur-3xl"
          aria-hidden="true"
        />
        <ParticleField />

        {/* Top Animated 3D Logo & Brand Identity */}
        <motion.div
          initial={{ opacity: 0, y: -18, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 flex flex-col items-center text-center shrink-0"
        >
          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
            className="mb-2 min-[375px]:mb-3 p-1.5 min-[375px]:p-2 rounded-[20px] bg-white/10 border border-[#38D6FF]/35 shadow-[0_0_32px_rgba(56,214,255,0.3)]"
          >
            <MultimediaLearnLogo size={56} />
          </motion.div>
          <span className="inline-flex items-center gap-1.5 text-[10px] min-[375px]:text-[11px] font-bold tracking-[0.2em] uppercase text-[#38D6FF]">
            <Sparkles className="w-3.5 h-3.5" />
            Futuristic Multimedia Play
          </span>
          <h1 className="mt-1.5 text-[24px] min-[375px]:text-[28px] font-extrabold tracking-tight leading-none text-white">
            MULTIMEDIA LEARN
          </h1>
          <p className="mt-1 text-xs min-[375px]:text-sm font-semibold text-[#A7DEFF] tracking-wide">
            Created By Ismi Listiani
          </p>
          <img
            src="/assets/aistudio/cropped-LOGO-UNUHA__1_-removebg-preview_4d21a441.png"
            alt="Logo Universitas Nurul Huda"
            className="mt-2 h-[84px] min-[375px]:h-[100px] w-auto object-contain drop-shadow-[0_2px_12px_rgba(255,215,0,0.28)]"
          />
        </motion.div>

        {/* Center 3D Multimedia Showcase + Floating Device Nodes */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.14, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 mt-2 mb-3 shrink-0"
        >
          <div className="relative rounded-3xl overflow-hidden border border-[#38D6FF]/40 bg-[#071A36]/75 shadow-[0_20px_50px_rgba(7,26,54,0.75)]">
            <ResilientImage
              src={futuristicComputerImg}
              alt="Komputer workstation multimedia futuristik dengan monitor ultrawide, PC tower bercahaya cyan, dan perangkat desain digital"
              fallbackTitle="Komputer Multimedia 3D"
              className="w-full aspect-[16/9] min-[375px]:aspect-[16/10] object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#071A36] via-transparent to-transparent opacity-80" />
            <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[10.5px] min-[375px]:text-[11px] font-bold text-[#F4F9FF]">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#38D6FF] shadow-[0_0_8px_#38D6FF]" />
                7 Bab Visual · 4 Mode Game
              </span>
              <span className="text-[#A7DEFF]">XP & Trofi 3D</span>
            </div>
          </div>

          {/* Floating Glass Hardware Chips */}
          <div className="mt-2.5 min-[375px]:mt-3.5 grid grid-cols-3 gap-2 min-[375px]:gap-2.5">
            <div className="animate-float-slow glass-dark rounded-2xl px-2 py-2 flex flex-col items-center text-center">
              <Camera className="w-4 h-4 text-[#38D6FF] mb-1" />
              <span className="text-[10px] min-[375px]:text-[11px] font-bold text-white leading-tight">Video & Foto</span>
            </div>
            <div className="animate-float-reverse glass-dark rounded-2xl px-2 py-2 flex flex-col items-center text-center">
              <Headphones className="w-4 h-4 text-[#A7DEFF] mb-1" />
              <span className="text-[10px] min-[375px]:text-[11px] font-bold text-white leading-tight">Audio Studio</span>
            </div>
            <div className="animate-float-slow glass-dark rounded-2xl px-2 py-2 flex flex-col items-center text-center">
              <Laptop className="w-4 h-4 text-[#38D6FF] mb-1" />
              <span className="text-[10px] min-[375px]:text-[11px] font-bold text-white leading-tight">Animasi 3D</span>
            </div>
          </div>
        </motion.div>

        {/* Bottom Primary Action */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.24, duration: 0.5 }}
          className="relative z-10 mt-auto pt-2 space-y-2 shrink-0"
        >
          <button
            type="button"
            data-start="true"
            onClick={onStart}
            className="animate-neon-pulse w-full min-h-[50px] min-[375px]:min-h-[54px] rounded-2xl bg-gradient-to-r from-[#38D6FF] via-[#1677FF] to-[#38D6FF] text-white font-extrabold text-sm min-[375px]:text-base tracking-wide flex items-center justify-center gap-2.5 active:scale-[0.98] transition-transform border border-white/30"
          >
            <span>START LEARNING</span>
            <ArrowRight className="w-5 h-5" />
          </button>
          <p className="text-center text-[11px] min-[375px]:text-xs text-[#A7DEFF]/90 font-medium">
            Pelajari konsep multimedia, tonton video, dan taklukkan quest!
          </p>
        </motion.div>
      </div>
    </div>
  );
}
