"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="grid min-h-[60vh] place-items-center px-6 text-center">
      <div>
        <h1 className="font-display text-4xl">Something went wrong</h1>
        <p className="mt-3 text-sm text-muted-foreground">Please try that again.</p>
        <button type="button" onClick={reset} className="mt-8 h-11 rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground">Try again</button>
      </div>
    </div>
  );
}
