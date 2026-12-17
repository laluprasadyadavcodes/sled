"use client";

export default function AppError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="panel flex flex-col items-start gap-4 p-8" role="alert">
      <h1 className="text-[46px] font-semibold leading-none tracking-[-0.04em]">
        This did not load.
      </h1>
      <p>Sled could not reach its database just now. Your data is safe. Try again in a moment.</p>
      <button type="button" className="btn" onClick={reset}>
        Try again
      </button>
    </div>
  );
}
