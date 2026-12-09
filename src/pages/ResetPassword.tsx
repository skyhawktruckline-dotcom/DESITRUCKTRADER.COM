import { useEffect, useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AuthShell, inputClass } from "@/components/AuthShell";
import { trpc } from "@/providers/trpc";

export default function ResetPassword() {
  const [params] = useSearchParams();
  // Keep the token in memory and take it out of the address bar so it isn't left in history or sent as a referrer.
  const [token] = useState(() => params.get("token") ?? "");
  useEffect(() => {
    if (window.location.search) window.history.replaceState(null, "", window.location.pathname);
  }, []);

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const check = trpc.auth.checkResetToken.useQuery({ token }, { enabled: token.length > 0, retry: false });
  const reset = trpc.auth.resetPassword.useMutation({
    onSuccess: () => setDone(true),
    onError: (problem) => setError(problem.message),
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setError("");
    if (password.length < 10) return setError("Use at least 10 characters.");
    if (password !== confirm) return setError("The two passwords don't match.");
    reset.mutate({ token, password });
  };

  const invalid = !token || (check.isSuccess && !check.data.valid) || check.isError;

  if (done) {
    return (
      <AuthShell title="Password updated">
        <p role="status" className="rounded-md bg-[var(--color-surface)] p-4 text-sm leading-6">Your password has been changed. You've been signed out everywhere else.</p>
        <Link to="/login" className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-[var(--color-brand)] px-4 font-semibold text-white">Sign in <ArrowRight className="size-4" /></Link>
      </AuthShell>
    );
  }

  if (invalid) {
    return (
      <AuthShell title="Link not valid">
        <p role="alert" className="rounded-md bg-red-50 p-4 text-sm leading-6 text-red-700">This reset link is invalid or has expired. Reset links work once and for 30 minutes.</p>
        <Link to="/forgot-password" className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-[var(--color-brand)] px-4 font-semibold text-white">Request a new link <ArrowRight className="size-4" /></Link>
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Choose a new password" intro="Pick a password you don't use anywhere else.">
      <form onSubmit={submit} className="flex flex-col gap-4">
        <label className="grid gap-1.5 text-sm font-semibold">New password<input className={inputClass} type="password" autoComplete="new-password" required minLength={10} maxLength={72} value={password} onChange={(event) => setPassword(event.target.value)} /><span className="text-xs font-normal text-[var(--color-muted)]">At least 10 characters.</span></label>
        <label className="grid gap-1.5 text-sm font-semibold">Confirm new password<input className={inputClass} type="password" autoComplete="new-password" required minLength={10} maxLength={72} value={confirm} onChange={(event) => setConfirm(event.target.value)} /></label>
        {error && <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <Button type="submit" className="min-h-12 w-full gap-2" size="lg" disabled={reset.isPending || check.isLoading}>{reset.isPending ? "Please wait…" : "Update password"}<ArrowRight className="size-4" /></Button>
      </form>
    </AuthShell>
  );
}
