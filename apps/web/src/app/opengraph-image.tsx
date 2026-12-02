import { ImageResponse } from "next/og";
import { site } from "@/lib/site";

// Image affichée quand on partage le lien du site (WhatsApp, Facebook, LinkedIn…).
export const alt = `${site.name} — ${site.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 80, color: "white", background: "linear-gradient(135deg, #1f4fb3 0%, #1fb5b0 100%)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <div style={{ width: 96, height: 96, borderRadius: 24, background: "white", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 72, fontWeight: 800, color: "#1f4fb3" }}>+</div>
          <div style={{ fontSize: 84, fontWeight: 800 }}>{site.name}</div>
        </div>
        <div style={{ marginTop: 40, fontSize: 52, fontWeight: 700, lineHeight: 1.2 }}>Le matériel médical de confiance, livré chez vous.</div>
        <div style={{ marginTop: 28, fontSize: 32, opacity: 0.9 }}>Diagnostic · Mobilier · Mobilité · Consommables — Livraison en Tunisie</div>
      </div>
    ),
    size,
  );
}
