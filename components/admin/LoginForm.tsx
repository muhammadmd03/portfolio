"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginForm({ configError }: { configError: string | null }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (res.ok) {
        setPassword("");
        router.refresh();
        return;
      }
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Login failed.");
    } catch {
      setError("Network error. Try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full max-w-sm rounded-lg border border-border bg-surface p-8"
    >
      <p className="text-xs font-body font-medium tracking-widest uppercase text-accent mb-4">
        Admin
      </p>
      <h1 className="font-display font-bold text-2xl text-text-primary mb-6">Log in</h1>

      {configError && (
        <p className="mb-4 text-sm font-body text-red-400" role="alert">
          {configError}
        </p>
      )}

      <label htmlFor="admin-password" className="block text-xs font-body font-medium text-text-secondary mb-2">
        Password
      </label>
      <input
        id="admin-password"
        type="password"
        autoComplete="current-password"
        autoFocus
        required
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className="w-full rounded border border-border bg-surface-2 px-4 py-3 text-sm font-body text-text-primary placeholder:text-text-muted outline-none focus:border-accent/60 transition-colors"
      />

      {error && (
        <p className="mt-3 text-sm font-body text-red-400" role="alert">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting || !password}
        className="mt-6 w-full px-7 py-3.5 rounded bg-accent text-black font-display font-semibold text-sm hover:bg-accent-dim transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {submitting ? "Checking…" : "Log in"}
      </button>
    </form>
  );
}
