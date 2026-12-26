"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  deleteAccountAction,
  signOutAfterDelete,
} from "@/app/(main)/profil/obrisi/actions";

export function DeleteAccountForm() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [confirmText, setConfirmText] = useState("");
  const [password, setPassword] = useState("");

  const canSubmit =
    confirmText === "OBRIŠI" && password.length > 0 && !isPending;

  function handleSubmit(formData: FormData) {
    setError(null);

    startTransition(async () => {
      const result = await deleteAccountAction(formData);
      if (!result.success) {
        setError(result.error);
        return;
      }
      // Uspeh — sign out i redirect (ne vraća se na klijenta jer redirect prekida)
      await signOutAfterDelete();
    });
  }

  return (
    <form action={handleSubmit} className="px-6 space-y-4">
      {error && (
        <div className="bg-danger/10 border border-danger/30 px-4 py-3">
          <p className="text-sm text-danger">{error}</p>
        </div>
      )}

      <div>
        <label
          htmlFor="password"
          className="block text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-ink-dim mb-2"
        >
          Vaša lozinka
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full px-4 py-3 bg-surface-elevated border border-line text-ink focus:border-ink focus:outline-none transition-colors"
        />
      </div>

      <div>
        <label
          htmlFor="confirmation"
          className="block text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-ink-dim mb-2"
        >
          Ukucajte <span className="text-danger">OBRIŠI</span> da potvrdite
        </label>
        <input
          id="confirmation"
          name="confirmation"
          type="text"
          required
          autoComplete="off"
          value={confirmText}
          onChange={(e) => setConfirmText(e.target.value)}
          placeholder="OBRIŠI"
          className="w-full px-4 py-3 bg-surface-elevated border border-line text-ink placeholder:text-ink-dim/50 focus:border-ink focus:outline-none transition-colors font-mono"
        />
      </div>

      <button
        type="submit"
        disabled={!canSubmit}
        className="w-full border border-danger text-danger hover:bg-danger hover:text-canvas py-4 mt-4 font-semibold uppercase tracking-[0.15em] text-xs transition-colors disabled:opacity-40 disabled:cursor-not-allowed disabled:pointer-events-none"
      >
        {isPending ? "Brisanje..." : "Trajno obriši nalog"}
      </button>

      <button
        type="button"
        onClick={() => router.push("/profil")}
        disabled={isPending}
        className="w-full py-3 border border-line text-ink font-semibold uppercase tracking-[0.15em] text-xs hover:bg-surface transition-colors disabled:opacity-60"
      >
        Odustani
      </button>
    </form>
  );
}