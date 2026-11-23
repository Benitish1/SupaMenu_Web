import type { ReactNode } from "react";
import { Logo } from "../../components/ui";

export default function AuthLayout({ title, subtitle, children, image = "/images/venue-1.webp" }: { title: string; subtitle: string; children: ReactNode; image?: string }) {
  return (
    <div className="grid min-h-screen bg-ivory-50 lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-ink-950 lg:block">
        <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover opacity-60" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/40 to-ink-950/60" />
        <div className="relative flex h-full flex-col justify-between p-12">
          <Logo light />
          <div>
            <div className="hairline mb-8 w-24" />
            <blockquote className="max-w-md font-display text-4xl italic leading-tight text-ivory-50">
              “Hospitality is making your guests feel at home — even when you wish they were.”
            </blockquote>
            <p className="mt-4 text-xs uppercase tracking-[0.25em] text-gold-400">An old maître d's proverb</p>
          </div>
        </div>
      </div>
      <div className="flex flex-col px-5 py-8 sm:px-12">
        <div className="lg:hidden">
          <Logo />
        </div>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          <h1 className="font-display text-5xl font-semibold">{title}</h1>
          <p className="mt-2 text-ink-500">{subtitle}</p>
          <div className="mt-10">{children}</div>
        </div>
      </div>
    </div>
  );
}
