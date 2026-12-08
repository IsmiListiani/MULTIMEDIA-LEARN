import React from 'react';
import { HelpCircle, Sparkles } from 'lucide-react';
import { GUIDE_FAQS, GUIDE_STEPS } from '../data/multimediaData';

export function PetunjukPage({ onBackToDashboard }: { onBackToDashboard: () => void }) {
  return (
    <div className="p-3 min-[375px]:p-4 space-y-3 min-[375px]:space-y-4">
      <section className="rounded-2xl bg-gradient-to-br from-[#071A36] to-[#1677FF] text-white p-3.5 min-[375px]:p-4 shadow-md">
        <div className="flex items-center gap-2 text-[#38D6FF] text-[10px] font-extrabold uppercase tracking-wider">
          <Sparkles className="w-4 h-4 shrink-0" />
          Panduan Aplikasi
        </div>
        <h2 className="text-base min-[375px]:text-lg font-extrabold mt-1">Cara Menggunakan MULTIMEDIA LEARN</h2>
        <p className="text-xs text-[#A7DEFF] mt-1 leading-relaxed">
          Ikuti langkah ringkas berikut untuk menguasai materi multimedia, menonton video, mengikuti kuis, dan memainkan game edukasi.
        </p>
      </section>

      <div className="space-y-2.5">
        {GUIDE_STEPS.map((s) => (
          <div
            key={s.step}
            className="rounded-2xl bg-white border border-[#1677FF]/15 p-3 min-[375px]:p-3.5 shadow-sm flex items-start gap-2.5 min-[375px]:gap-3"
          >
            <span className="w-8 h-8 min-[375px]:w-9 min-[375px]:h-9 rounded-xl bg-[#071A36] text-[#38D6FF] text-xs font-extrabold flex items-center justify-center shrink-0">
              {s.step}
            </span>
            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-extrabold text-[#102B55]">{s.title}</h3>
              <p className="text-xs text-[#102B55]/75 mt-0.5 leading-relaxed">{s.desc}</p>
            </div>
          </div>
        ))}
      </div>

      <section className="rounded-2xl bg-white border border-[#1677FF]/15 p-3.5 min-[375px]:p-4 space-y-3 shadow-sm">
        <h3 className="text-sm font-extrabold text-[#102B55] flex items-center gap-1.5">
          <HelpCircle className="w-4 h-4 text-[#1677FF] shrink-0" />
          Pertanyaan Umum (FAQ)
        </h3>
        {GUIDE_FAQS.map((faq, idx) => (
          <div key={idx} className="border-t border-slate-100 pt-2.5 first:border-t-0 first:pt-0">
            <p className="text-xs font-extrabold text-[#102B55]">{faq.q}</p>
            <p className="text-xs text-[#102B55]/75 mt-1 leading-relaxed">{faq.a}</p>
          </div>
        ))}
      </section>

      <button
        type="button"
        onClick={onBackToDashboard}
        className="w-full min-h-[44px] rounded-xl bg-[#071A36] text-white text-xs font-extrabold"
      >
        Kembali ke Beranda
      </button>
    </div>
  );
}
