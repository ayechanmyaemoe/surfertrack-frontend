import Link from "next/link";
import {
  ArrowRight,
  Boxes,
  Check,
  CircleCheck,
  MapPin,
  PackageCheck,
  ScanLine,
  Truck,
} from "lucide-react";
import { BrandLogo } from "@/components/shared/brand-logo";
import { BrandWordmark } from "@/components/shared/brand-wordmark";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const highlights = [
  {
    icon: Boxes,
    title: "One parcel ledger",
    description: "Every shipment, status change and delivery attempt in a single live view for your whole team.",
  },
  {
    icon: Truck,
    title: "Fleet coordination",
    description: "Operators invite riders, hand over parcels and follow each handover down to the doorstep.",
  },
  {
    icon: ScanLine,
    title: "Scan once, stay informed",
    description: "Every parcel carries a QR code so pick-up and delivery events are recorded against the right order.",
  },
];

const journeySteps = [
  { title: "Parcel received", detail: "Added to the shipment ledger", complete: true },
  { title: "Handed to a rider", detail: "Every handoff stays visible", complete: true },
  { title: "Delivery confirmed", detail: "Close the loop with a scan", complete: false },
];

export default function Home() {
  return (
    <div className="flex min-h-svh flex-col bg-[#F8FAFC]">
      <header className="border-b border-[#E5E7EB] bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
          <Link href="/" aria-label="SURFERTrack home" className="flex items-center gap-2.5">
            <span className="flex size-10 items-center justify-center rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-1.5">
              <BrandLogo className="size-8" priority />
            </span>
            <span className="text-lg">
              <BrandWordmark />
            </span>
          </Link>
          <div className="ml-auto flex items-center gap-2">
            <Button variant="ghost" asChild>
              <Link href="/login">Sign in</Link>
            </Button>
            <Button asChild variant="brand" className="hidden sm:inline-flex">
              <Link href="/register">
                Create account
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-14">
        <section
          aria-labelledby="hero-title"
          className="grid items-center gap-10 overflow-hidden rounded-[2rem] border border-[#E5E7EB] bg-white p-6 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_18px_48px_rgba(27,47,90,0.08)] sm:p-9 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 lg:p-12"
        >
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-[#DDE4F5] bg-[#F2F5FF] px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#3D51A3]">
              <span className="size-1.5 rounded-full bg-[#10B981]" />
              Parcel operations, in sync
            </p>
            <h1
              id="hero-title"
              className="mt-6 text-4xl font-bold leading-[1.08] tracking-[-0.04em] text-[#1B2F5A] sm:text-5xl lg:text-[3.5rem]"
            >
              Every parcel.
              <br />
              Every handoff.
              <br />
              <span className="text-[#3D51A3]">One clear view.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-[#596579] sm:text-lg sm:leading-8">
              Keep sellers, operators and riders aligned from the first scan to the final delivery confirmation.
              Know where each parcel is—and what happens next.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild variant="brand" size="lg">
                <Link href="/register">
                  Create your workspace
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
              <Button variant="outline" size="lg" asChild>
                <Link href="/login">Sign in to your workspace</Link>
              </Button>
            </div>
            <p className="mt-4 text-xs text-[#6B7280]">
              A shared workspace for the people moving every delivery.
            </p>
          </div>

          <div
            aria-hidden="true"
            className="relative isolate overflow-hidden rounded-[1.5rem] bg-[#1B2F5A] p-4 text-white shadow-[0_20px_50px_rgba(27,47,90,0.22)] sm:p-6"
          >
            <div className="absolute -right-20 -top-24 -z-10 size-72 rounded-full bg-[#3D51A3]/55 blur-3xl" />
            <div className="absolute -bottom-28 -left-20 -z-10 size-64 rounded-full bg-[#0A63F5]/25 blur-3xl" />
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/60">
                  Shipment journey
                </p>
                <p className="mt-1 text-lg font-semibold">One connected delivery</p>
              </div>
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/10">
                <PackageCheck className="size-5 text-[#A5F3C7]" />
              </span>
            </div>

            <div className="mt-6 rounded-2xl border border-white/10 bg-white p-5 text-[#1B2F5A] shadow-xl shadow-[#101C39]/20 sm:p-6">
              <div className="flex items-start justify-between gap-3 border-b border-[#E5E7EB] pb-4">
                <div className="flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#3D51A3]">
                    <Boxes className="size-5" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold">Parcel timeline</p>
                    <p className="mt-0.5 text-xs text-[#6B7280]">From intake to doorstep</p>
                  </div>
                </div>
                <span className="flex items-center gap-1.5 rounded-full bg-[#ECFDF5] px-2.5 py-1 text-[11px] font-semibold text-[#047857]">
                  <span className="size-1.5 rounded-full bg-[#10B981]" />
                  Connected
                </span>
              </div>

              <div className="mt-5 space-y-0">
                {journeySteps.map((step, index) => (
                  <div key={step.title} className="relative flex gap-3 pb-5 last:pb-0">
                    {index < journeySteps.length - 1 && (
                      <span className="absolute left-[13px] top-7 h-[calc(100%-1.25rem)] w-px bg-[#DDE4F5]" />
                    )}
                    <span
                      className={`relative z-10 flex size-7 shrink-0 items-center justify-center rounded-full ${
                        step.complete
                          ? "bg-[#E8F8EF] text-[#059669]"
                          : "border border-[#DDE4F5] bg-white text-[#9CA3AF]"
                      }`}
                    >
                      {step.complete ? (
                        <Check className="size-4" strokeWidth={2.5} />
                      ) : (
                        <MapPin className="size-3.5" />
                      )}
                    </span>
                    <span className="min-w-0 pt-0.5">
                      <span className="block text-sm font-semibold">{step.title}</span>
                      <span className="mt-0.5 block text-xs text-[#6B7280]">{step.detail}</span>
                    </span>
                    {step.complete && (
                      <CircleCheck aria-hidden="true" className="ml-auto mt-1 size-4 shrink-0 text-[#10B981]" />
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 flex items-center justify-center gap-2 px-2 text-xs text-white/70">
              <ScanLine className="size-4 text-[#A5F3C7]" />
              <span>Scan updates keep every handoff in view</span>
            </div>
          </div>
        </section>

        <section aria-labelledby="highlights-title" className="mt-14 sm:mt-16">
          <div className="mb-6 flex flex-col gap-2 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#3D51A3]">
                A smoother delivery chain
              </p>
              <h2 id="highlights-title" className="mt-2 text-2xl font-bold tracking-tight text-[#1B2F5A] sm:text-3xl">
                Built for the whole team
              </h2>
            </div>
            <p className="max-w-md text-sm leading-6 text-[#6B7280]">
              Bring parcel records, rider coordination and delivery updates into one reliable workflow.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {highlights.map(({ icon: Icon, title, description }, index) => (
              <Card
                key={title}
                className="gap-4 rounded-2xl border-[#E5E7EB] p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-card sm:p-6"
              >
                <CardHeader className="gap-3 px-0">
                  <span
                    className={`flex size-11 items-center justify-center rounded-xl ${
                      index === 1 ? "bg-[#FFF1F0] text-[#E5484D]" : "bg-[#EEF2FF] text-[#3D51A3]"
                    }`}
                  >
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                  <CardTitle className="text-base font-semibold text-[#1B2F5A]">{title}</CardTitle>
                  <CardDescription className="text-sm leading-6 text-[#6B7280]">
                    {description}
                  </CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-[#E5E7EB] bg-white">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-2 px-4 py-6 text-xs text-[#6B7280] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>SURFERTrack — parcel operations for sellers, operators and riders.</p>
          <p>Sellers <span aria-hidden="true">·</span> Operators <span aria-hidden="true">·</span> Riders</p>
        </div>
      </footer>
    </div>
  );
}
