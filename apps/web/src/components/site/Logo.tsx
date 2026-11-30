import Link from "next/link";

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2">
      <span className="grid size-9 place-items-center rounded-xl bg-brand text-primary-foreground shadow-soft">
        <svg viewBox="0 0 24 24" className="size-5" fill="currentColor"><path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z" /></svg>
      </span>
      <span className="text-xl font-extrabold tracking-tight text-primary">Med<span className="text-accent">Store</span></span>
    </Link>
  );
}
