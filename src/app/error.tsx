"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="grid min-h-[60vh] place-items-center px-6 text-center">
      <div>
        <h1 className="font-serif text-5xl">Something went wrong</h1>
        <p className="mt-3 text-sm text-muted-foreground">Please try that again.</p>
        <button type="button" onClick={reset} className="mt-8 h-11 bg-foreground px-6 text-[11px] uppercase tracking-[0.16em] text-primary-foreground">Try again</button>
      </div>
    </div>
  );
}
