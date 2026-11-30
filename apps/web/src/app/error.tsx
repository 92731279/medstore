"use client";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="text-xl font-bold">Cette page n'a pas pu se charger</h1>
      <p className="mt-2 text-sm text-muted-foreground">Un problème est survenu de notre côté. Réessayez dans un instant.</p>
      <button onClick={reset} className="mt-6 rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-foreground">Réessayer</button>
    </div>
  );
}
