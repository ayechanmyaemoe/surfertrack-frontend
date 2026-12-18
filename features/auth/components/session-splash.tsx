import Image from "next/image";

export function SessionSplash() {
  return (
    <main
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="relative flex min-h-screen flex-col items-center justify-center gap-8 overflow-hidden bg-[#1B2F5A] px-6 py-12"
    >
      <div className="relative flex items-center rounded-2xl bg-[#1B2F5A] px-6 py-3">
        <Image
          src="/images/logo_white.png"
          alt="SURFERTrack"
          width={1041}
          height={240}
          sizes="176px"
          priority
          className="h-auto w-44"
        />
      </div>

      <div className="relative flex flex-col items-center gap-4 text-center">
        <span aria-hidden="true" className="flex h-8 items-center gap-2">
          <span className="size-2.5 rounded-full bg-[#F04444] motion-safe:animate-bounce [animation-delay:-0.3s]" />
          <span className="size-2.5 rounded-full bg-white/70 motion-safe:animate-bounce [animation-delay:-0.15s]" />
          <span className="size-2.5 rounded-full bg-white motion-safe:animate-bounce" />
        </span>
        <div className="space-y-1.5">
          <p className="text-[15px] font-semibold text-white">
            Checking your session…
          </p>
          <p className="text-[12px] text-[#D1D5DB]">Securing your workspace.</p>
        </div>
      </div>
    </main>
  );
}
