import type { ReactNode } from "react";
import { Link } from "react-router";
import { Truck } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// Shared frame for the password reset pages, matching the Login page.
export function AuthShell({ title, intro, children }: { title: string; intro?: string; children: ReactNode }) {
  return (
    <div className="min-h-screen bg-[var(--color-page)] px-4 py-10">
      <div className="mx-auto flex max-w-md flex-col gap-6">
        <Link to="/" className="flex items-center justify-center gap-3 font-extrabold text-[var(--color-brand)]"><Truck className="size-8" /> DESI TRUCK TRADER</Link>
        <Card className="w-full border-[var(--color-line)] shadow-xl">
          <CardHeader className="text-center">
            <span className="mono-label text-[var(--color-muted)]">SELLER ACCOUNT</span>
            <CardTitle className="text-2xl">{title}</CardTitle>
            {intro && <p className="text-sm text-[var(--color-muted)]">{intro}</p>}
          </CardHeader>
          <CardContent>{children}</CardContent>
        </Card>
        <Link to="/login" className="text-center text-sm font-semibold text-[var(--color-brand)]">← Back to sign in</Link>
      </div>
    </div>
  );
}

export const inputClass = "min-h-12 rounded-md border border-[var(--color-line)] bg-white px-3";
