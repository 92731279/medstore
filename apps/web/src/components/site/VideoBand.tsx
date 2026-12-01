"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Play, Volume2, VolumeX } from "lucide-react";
import { useI18n } from "@/lib/i18n-client";

const SRC = "/videos/medstore-accueil.mp4";

/**
 * Bande vidéo d'accueil, SON ACTIVÉ PAR DÉFAUT, avec bouton son on/off.
 *
 * Les navigateurs n'autorisent la lecture avec son qu'après un geste de l'utilisateur (ou si le site est déjà
 * « familier » au navigateur). On essaie donc d'abord avec le son ; si le navigateur refuse, la vidéo démarre
 * quand même, en muet, et le son s'active tout seul au premier clic / touche / toucher n'importe où sur la page.
 * La vidéo se met en pause hors écran. Une image d'aperçu évite le rectangle noir pendant le chargement.
 */
export function VideoBand() {
  const { t } = useI18n();
  const ref = useRef<HTMLVideoElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const userChose = useRef(false); // le visiteur a utilisé le bouton : on ne touche plus au son
  const disarm = useRef<(() => void) | null>(null);
  const [muted, setMuted] = useState(true);
  const [blocked, setBlocked] = useState(false);
  const [failed, setFailed] = useState(false);

  // Active le son dès le premier geste de l'utilisateur (hors bouton son, qui gère son propre clic).
  const armUnmute = useCallback(() => {
    if (disarm.current || userChose.current) return;
    const onGesture = (e: Event) => {
      if (btn.current?.contains(e.target as Node)) return;
      const v = ref.current;
      if (v && !userChose.current) {
        v.muted = false;
        setMuted(false);
        if (v.paused) v.play().catch(() => {});
      }
      disarm.current?.();
    };
    const events = ["pointerdown", "keydown", "touchend"] as const;
    events.forEach((ev) => window.addEventListener(ev, onGesture, { passive: true }));
    disarm.current = () => { events.forEach((ev) => window.removeEventListener(ev, onGesture)); disarm.current = null; };
  }, []);

  // Lecture : avec le son si possible, sinon en muet + son à la première interaction.
  const tryPlay = useCallback(async () => {
    const v = ref.current;
    if (!v) return;
    try {
      await v.play();
      setMuted(v.muted);
      setBlocked(false);
    } catch {
      if (!v.muted) {
        v.muted = true;
        setMuted(true);
        armUnmute();
        try { await v.play(); setBlocked(false); } catch { setBlocked(true); }
      } else {
        setBlocked(true);
      }
    }
  }, [armUnmute]);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = false; // objectif : son activé par défaut
    v.volume = 1;
    const io = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) void tryPlay(); else v.pause(); },
      { threshold: 0.35 },
    );
    io.observe(v);
    return () => { io.disconnect(); disarm.current?.(); };
  }, [tryPlay]);

  function toggleSound() {
    const v = ref.current;
    if (!v) return;
    userChose.current = true;
    disarm.current?.();
    v.muted = !v.muted;
    setMuted(v.muted);
    if (v.paused) void tryPlay();
  }

  return (
    <section aria-label={t.videoLabel} className="border-y border-border bg-secondary/40 py-10 sm:py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="relative overflow-hidden rounded-[1.5rem] border border-border bg-card shadow-soft sm:rounded-[2rem]">
          <video
            ref={ref}
            src={SRC}
            poster="/videos/poster.jpg"
            loop
            playsInline
            preload="auto"
            onPlaying={() => setBlocked(false)}
            onError={() => { console.error(`VideoBand : impossible de charger ${SRC} (fichier absent de apps/web/public/videos ?)`); setFailed(true); }}
            className="aspect-video w-full object-cover"
          />

          {failed && (
            <div className="absolute inset-0 grid place-items-center bg-card/90 p-6 text-center text-sm font-semibold text-muted-foreground">
              Vidéo indisponible. Vérifiez que le fichier existe : apps/web/public{SRC}
            </div>
          )}

          {blocked && !failed && (
            <button type="button" onClick={() => void tryPlay()} aria-label={t.playVideo} className="absolute inset-0 grid place-items-center bg-foreground/20">
              <span className="grid size-20 place-items-center rounded-full bg-primary text-primary-foreground shadow-soft"><Play className="size-9 translate-x-0.5" /></span>
            </button>
          )}

          <button
            ref={btn}
            type="button"
            onClick={toggleSound}
            aria-label={muted ? t.soundOn : t.soundOff}
            aria-pressed={!muted}
            className={`absolute bottom-3 end-3 inline-flex items-center gap-2 rounded-full bg-primary/90 px-4 py-2.5 text-sm font-bold text-primary-foreground shadow-soft backdrop-blur transition hover:bg-primary sm:bottom-5 sm:end-5 ${muted ? "animate-pulse" : ""}`}
          >
            {muted ? <VolumeX className="size-5" /> : <Volume2 className="size-5" />}
            <span className="hidden sm:inline">{muted ? t.soundOn : t.soundActive}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
