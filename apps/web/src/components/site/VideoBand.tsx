"use client";
import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

export function VideoBand() {
  const ref = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) v.play().catch(() => {});
        else v.pause();
      },
      { threshold: 0.35 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);

  function toggleSound() {
    const v = ref.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
    if (v.paused) v.play().catch(() => {});
  }

  return (
    <section aria-label="Présentation MedStore" className="border-y border-border bg-secondary/40 py-10 sm:py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="relative overflow-hidden rounded-[1.5rem] border border-border bg-card shadow-soft sm:rounded-[2rem]">
          <video
            ref={ref}
            src="/videos/medstore-accueil.mp4"
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            className="aspect-video w-full object-cover"
          />
          <button
            type="button"
            onClick={toggleSound}
            aria-label={muted ? "Activer le son" : "Couper le son"}
            aria-pressed={!muted}
            className="absolute bottom-3 right-3 inline-flex items-center gap-2 rounded-full bg-primary/90 px-4 py-2.5 text-sm font-bold text-primary-foreground shadow-soft backdrop-blur transition hover:bg-primary sm:bottom-5 sm:right-5"
          >
            {muted ? <VolumeX className="size-5" /> : <Volume2 className="size-5" />}
            <span className="hidden sm:inline">{muted ? "Activer le son" : "Son activé"}</span>
          </button>
        </div>
      </div>
    </section>
  );
}