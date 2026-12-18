"use client";

export default function AppError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="wrap flex flex-col items-start gap-8 pt-[4vh]" role="alert">
      <h1 className="big t1">This did not load.</h1>
      <p className="text-[20px]">
        Sled could not reach its database just now. Your data is safe. Try again in a moment.
      </p>
      <button type="button" className="btn" onClick={reset}>
        Try again
      </button>
    </div>
  );
}
