import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { ArrowRight, Truck } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { trpc } from "@/providers/trpc";

export default function Login() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [adminCode, setAdminCode] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const utils = trpc.useUtils();
  const onSuccess = async () => {
    await utils.auth.me.invalidate();
    navigate("/dashboard");
  };
  const login = trpc.auth.login.useMutation({ onSuccess });
  const register = trpc.auth.register.useMutation({ onSuccess });
  const pending = login.isPending || register.isPending;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setError("");
    const onError = (problem: { message: string }) => setError(problem.message);
    if (mode === "login") login.mutate({ email, password }, { onError });
    else register.mutate({ name, email, password, adminCode: adminCode || undefined }, { onError });
  };

  return (
    <div className="min-h-screen bg-[var(--color-page)] px-4 py-10">
      <div className="mx-auto flex max-w-md flex-col gap-6">
        <Link to="/" className="flex items-center justify-center gap-3 font-extrabold text-[var(--color-brand)]"><Truck className="size-8" /> DESI TRUCK TRADER</Link>
        <Card className="w-full border-[var(--color-line)] shadow-xl">
          <CardHeader className="text-center">
            <span className="mono-label text-[var(--color-muted)]">SELLER ACCOUNT</span>
            <CardTitle className="text-2xl">{mode === "login" ? "Welcome back" : "Create your account"}</CardTitle>
            <p className="text-sm text-[var(--color-muted)]">{mode === "login" ? "Sign in to manage listings and buyer messages." : "Register to post a vehicle or equipment listing."}</p>
          </CardHeader>
          <CardContent>
            <div className="mb-6 grid grid-cols-2 rounded-lg bg-[var(--color-surface)] p-1">
              <button type="button" onClick={() => { setMode("login"); setError(""); }} className={`rounded-md px-3 py-2 text-sm font-semibold ${mode === "login" ? "bg-white shadow-sm" : ""}`}>Sign in</button>
              <button type="button" onClick={() => { setMode("register"); setError(""); }} className={`rounded-md px-3 py-2 text-sm font-semibold ${mode === "register" ? "bg-white shadow-sm" : ""}`}>Create account</button>
            </div>
            <form onSubmit={submit} className="flex flex-col gap-4">
              {mode === "register" && <label className="grid gap-1.5 text-sm font-semibold">Your name or business<input className="min-h-12 rounded-md border border-[var(--color-line)] bg-white px-3" autoComplete="name" required minLength={2} maxLength={120} value={name} onChange={(event) => setName(event.target.value)} /></label>}
              <label className="grid gap-1.5 text-sm font-semibold">Email address<input className="min-h-12 rounded-md border border-[var(--color-line)] bg-white px-3" type="email" autoComplete="email" required maxLength={320} value={email} onChange={(event) => setEmail(event.target.value)} /></label>
              <label className="grid gap-1.5 text-sm font-semibold">Password<input className="min-h-12 rounded-md border border-[var(--color-line)] bg-white px-3" type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} required minLength={10} maxLength={72} value={password} onChange={(event) => setPassword(event.target.value)} /><span className="text-xs font-normal text-[var(--color-muted)]">At least 10 characters.</span></label>
              {mode === "login" && <Link to="/forgot-password" className="-mt-2 self-end text-sm font-semibold text-[var(--color-brand)] underline-offset-4 hover:underline">Forgot password?</Link>}
              {mode === "register" && <label className="grid gap-1.5 text-sm font-semibold">Owner setup code <span className="font-normal text-[var(--color-muted)]">(site owner only; leave blank for a seller account)</span><input className="min-h-12 rounded-md border border-[var(--color-line)] bg-white px-3" type="password" autoComplete="off" maxLength={200} value={adminCode} onChange={(event) => setAdminCode(event.target.value)} /></label>}
              {error && <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>}
              <Button type="submit" className="min-h-12 w-full gap-2" size="lg" disabled={pending}>{pending ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}<ArrowRight className="size-4" /></Button>
            </form>
            <p className="mt-5 text-center text-xs leading-5 text-[var(--color-muted)]">Use a unique password. Never send your password or card details to a seller, buyer, or site administrator.</p>
          </CardContent>
        </Card>
        <Link to="/" className="text-center text-sm font-semibold text-[var(--color-brand)]">← Back to marketplace</Link>
      </div>
    </div>
  );
}
