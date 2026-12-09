import { useState, type FormEvent } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AuthShell, inputClass } from "@/components/AuthShell";
import { trpc } from "@/providers/trpc";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const request = trpc.auth.requestPasswordReset.useMutation({
    onSuccess: () => setDone(true),
    onError: (problem) => setError(problem.data?.code === "TOO_MANY_REQUESTS" ? problem.message : "Enter a valid email address."),
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setError("");
    request.mutate({ email });
  };

  return (
    <AuthShell title="Forgot your password?" intro="Enter your account email and we'll send you a link to choose a new one.">
      {done ? (
        <p role="status" className="rounded-md bg-[var(--color-surface)] p-4 text-sm leading-6">If an account exists, we've emailed a link. It works for 30 minutes. Check your spam folder if you don't see it.</p>
      ) : (
        <form onSubmit={submit} className="flex flex-col gap-4">
          <label className="grid gap-1.5 text-sm font-semibold">Email address<input className={inputClass} type="email" autoComplete="email" required maxLength={320} value={email} onChange={(event) => setEmail(event.target.value)} /></label>
          {error && <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          <Button type="submit" className="min-h-12 w-full gap-2" size="lg" disabled={request.isPending}>{request.isPending ? "Please wait…" : "Email me a reset link"}<ArrowRight className="size-4" /></Button>
        </form>
      )}
    </AuthShell>
  );
}
