import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ethics of War · Art Review",
  description: "Review board for the Ethics of War asset library.",
};

const NAV = [
  ["/", "Overview"],
  ["/assets/huerfano-45", "Huerfano .45"],
  ["/assets/hollowed-townie", "Townie"],
  ["/references", "References"],
  ["/docs/art-direction", "Art direction"],
  ["/docs/standards", "Contract"],
  ["/docs/report", "A0 report"],
];

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#141517] text-stone-300 antialiased">
        <header className="border-b border-stone-800">
          <div className="mx-auto flex max-w-6xl flex-wrap items-baseline gap-x-6 gap-y-2 px-4 py-4">
            <Link href="/" className="font-mono text-sm font-bold uppercase tracking-[0.25em] text-[#c49a58]">
              Walsen Arms · Art Desk
            </Link>
            <nav className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
              {NAV.map(([href, label]) => (
                <Link key={href} href={href} className="text-stone-400 hover:text-white">
                  {label}
                </Link>
              ))}
            </nav>
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
      </body>
    </html>
  );
}
