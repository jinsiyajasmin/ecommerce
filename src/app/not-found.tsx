import Link from "next/link";

export default function NotFound() {
  return (
    <div className="grid min-h-[60vh] place-items-center px-6 text-center">
      <div>
        <p className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">404</p>
        <h1 className="mt-3 font-serif text-5xl">This page has left the edit.</h1>
        <Link href="/" className="mt-8 inline-flex h-11 items-center bg-foreground px-6 text-[11px] uppercase tracking-[0.16em] text-primary-foreground">Back home</Link>
      </div>
    </div>
  );
}
