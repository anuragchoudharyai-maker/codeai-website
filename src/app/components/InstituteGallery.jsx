"use client";

import { useEffect, useState } from "react";

const photos = [
  "WhatsApp Image 2026-11-29 at 7.48.50 PM (1).jpeg",
  "WhatsApp Image 2026-11-29 at 7.48.50 PM.jpeg",
  "WhatsApp Image 2026-11-29 at 7.48.51 PM (1).jpeg",
  "WhatsApp Image 2026-11-29 at 7.48.51 PM.jpeg",
  "WhatsApp Image 2026-11-29 at 7.48.52 PM (1).jpeg",
  "WhatsApp Image 2026-11-29 at 7.48.52 PM.jpeg",
  "WhatsApp Image 2026-11-29 at 7.48.53 PM.jpeg",
  "WhatsApp Image 2026-11-29 at 7.48.54 PM.jpeg",
  "WhatsApp Image 2026-11-29 at 7.48.55 PM.jpeg",
  "WhatsApp Image 2026-11-29 at 7.48.56 PM (1).jpeg",
  "WhatsApp Image 2026-11-29 at 7.48.56 PM.jpeg",
  "WhatsApp Image 2026-11-29 at 7.48.57 PM (1).jpeg",
  "WhatsApp Image 2026-11-29 at 7.48.57 PM (2).jpeg",
  "WhatsApp Image 2026-11-29 at 7.48.57 PM.jpeg",
  "WhatsApp Image 2026-11-29 at 7.48.58 PM (1).jpeg",
  "WhatsApp Image 2026-11-29 at 7.48.58 PM.jpeg",
];

const imagePath = (name) => `/images/${encodeURIComponent(name)}`;

export default function InstituteGallery() {
  const [active, setActive] = useState(0);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % photos.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (selected === null) return;
    const onKeyDown = (event) => {
      if (event.key === "Escape") setSelected(null);
      if (event.key === "ArrowRight") setSelected((current) => (current + 1) % photos.length);
      if (event.key === "ArrowLeft") setSelected((current) => (current - 1 + photos.length) % photos.length);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selected]);

  return (
    <>
      <section id="campus-highlights" className="bg-slate-950 py-20 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-10 max-w-3xl text-center">
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.25em] text-sky-400">Life at CodeAI</p>
            <h2 className="text-3xl font-bold text-white sm:text-4xl">Inside <span className="gradient-text">CodeAI Institute</span></h2>
            <p className="mt-4 text-slate-300">A glimpse of our learning environment, activities and institute moments.</p>
          </div>

          <div className="relative overflow-hidden rounded-3xl border border-blue-500/30 bg-slate-900 shadow-2xl shadow-blue-950/40">
            <button type="button" onClick={() => setSelected(active)} aria-label="Open featured photo" className="block w-full text-left">
              <img src={imagePath(photos[active])} alt={`CodeAI Institute highlight ${active + 1}`} className="h-[260px] w-full object-cover sm:h-[420px] lg:h-[520px]" />
            </button>
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 bg-gradient-to-t from-slate-950/95 via-slate-950/45 to-transparent p-5 sm:p-8">
              <div>
                <p className="text-sm font-medium text-sky-300">CodeAI Institute • Korba</p>
                <p className="mt-1 text-xl font-bold text-white sm:text-2xl">Learning, building and growing together</p>
              </div>
              <div className="flex shrink-0 gap-2">
                <button type="button" onClick={() => setActive((active - 1 + photos.length) % photos.length)} aria-label="Previous photo" className="grid h-10 w-10 place-items-center rounded-full border border-white/30 bg-slate-900/70 text-xl text-white hover:bg-blue-600">‹</button>
                <button type="button" onClick={() => setActive((active + 1) % photos.length)} aria-label="Next photo" className="grid h-10 w-10 place-items-center rounded-full border border-white/30 bg-slate-900/70 text-xl text-white hover:bg-blue-600">›</button>
              </div>
            </div>
          </div>
          <div className="mt-4 flex justify-center gap-2" aria-label="Choose featured photo">
            {photos.map((photo, index) => (
              <button key={photo} type="button" onClick={() => setActive(index)} aria-label={`Show photo ${index + 1}`} className={`h-2.5 rounded-full transition-all ${active === index ? "w-8 bg-sky-400" : "w-2.5 bg-slate-600 hover:bg-slate-400"}`} />
            ))}
          </div>
        </div>
      </section>

      <section id="gallery" className="bg-slate-900 px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 text-center">
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.25em] text-sky-400">Photo Gallery</p>
            <h2 className="text-3xl font-bold text-white sm:text-4xl">Moments at <span className="gradient-text">CodeAI</span></h2>
            <p className="mt-4 text-slate-300">Explore all {photos.length} photos from our institute.</p>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
            {photos.map((photo, index) => (
              <button key={photo} type="button" onClick={() => setSelected(index)} className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-white/10 bg-slate-800 text-left shadow-lg">
                <img src={imagePath(photo)} alt={`CodeAI Institute gallery photo ${index + 1}`} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                <span className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-transparent to-transparent opacity-80" />
                <span className="absolute bottom-3 left-3 text-xs font-semibold text-white sm:text-sm">CodeAI Institute</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {selected !== null && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4" role="dialog" aria-modal="true" aria-label="Institute photo viewer" onClick={() => setSelected(null)}>
          <button type="button" onClick={() => setSelected(null)} aria-label="Close photo viewer" className="absolute right-5 top-5 z-10 grid h-11 w-11 place-items-center rounded-full bg-white/15 text-2xl text-white hover:bg-white/25">×</button>
          <button type="button" onClick={(event) => { event.stopPropagation(); setSelected((selected - 1 + photos.length) % photos.length); }} aria-label="Previous photo" className="absolute left-3 z-10 grid h-11 w-11 place-items-center rounded-full bg-white/15 text-3xl text-white hover:bg-white/25 sm:left-8">‹</button>
          <img src={imagePath(photos[selected])} alt={`CodeAI Institute photo ${selected + 1}`} onClick={(event) => event.stopPropagation()} className="max-h-[85vh] max-w-[85vw] rounded-xl object-contain" />
          <button type="button" onClick={(event) => { event.stopPropagation(); setSelected((selected + 1) % photos.length); }} aria-label="Next photo" className="absolute right-3 z-10 grid h-11 w-11 place-items-center rounded-full bg-white/15 text-3xl text-white hover:bg-white/25 sm:right-8">›</button>
          <p className="absolute bottom-4 text-sm text-white/80">{selected + 1} / {photos.length}</p>
        </div>
      )}
    </>
  );
}
