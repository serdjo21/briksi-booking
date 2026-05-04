"use client";

import { useState, useTransition, useRef } from "react";
import { Check, Eye, EyeOff } from "lucide-react";
import { changePasswordAction } from "@/app/(main)/profil/lozinka/actions";

export function ChangePasswordForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [isPending, startTransition] = useTransition();
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [showSuccess, setShowSuccess] = useState(false);

  function handleSubmit(formData: FormData) {
    setGeneralError(null);
    setFieldErrors({});
    setShowSuccess(false);

    startTransition(async () => {
      const result = await changePasswordAction(formData);
      if (!result.success) {
        setGeneralError(result.error);
        if (result.fieldErrors) {
          setFieldErrors(result.fieldErrors);
        }
        return;
      }
      setShowSuccess(true);
      formRef.current?.reset();
      setTimeout(() => setShowSuccess(false), 4000);
    });
  }

  return (
    <form
      ref={formRef}
      action={handleSubmit}
      className="px-6 space-y-4"
    >
      {generalError && (
        <div className="bg-ferrari/10 border border-ferrari/30 rounded-lg px-4 py-3">
          <p className="text-sm text-ferrari">{generalError}</p>
        </div>
      )}

      {showSuccess && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-lg px-4 py-3 flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-700" />
          <p className="text-sm text-emerald-900 font-medium">
            Lozinka je uspešno promenjena.
          </p>
        </div>
      )}

      <PasswordField
        name="currentPassword"
        label="Trenutna lozinka"
        autoComplete="current-password"
        error={fieldErrors.currentPassword}
      />

      <PasswordField
        name="newPassword"
        label="Nova lozinka"
        autoComplete="new-password"
        error={fieldErrors.newPassword}
        hint="Najmanje 8 karaktera"
      />

      <PasswordField
        name="confirmPassword"
        label="Potvrda nove lozinke"
        autoComplete="new-password"
        error={fieldErrors.confirmPassword}
      />

      <button
        type="submit"
        disabled={isPending}
        className="w-full bg-ferrari hover:bg-ferrari-dark text-white py-4 mt-4 font-semibold uppercase tracking-[0.15em] text-xs transition-colors rounded-full disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:bg-ferrari"
      >
        {isPending ? "Čuvanje..." : "Promeni lozinku"}
      </button>
    </form>
  );
}

function PasswordField({
  name,
  label,
  autoComplete,
  error,
  hint,
}: {
  name: string;
  label: string;
  autoComplete: string;
  error?: string;
  hint?: string;
}) {
  const [show, setShow] = useState(false);

  return (
    <div>
      <label
        htmlFor={name}
        className="block text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-ink-dim mb-2"
      >
        {label}
      </label>
      <div className="relative">
        <input
          id={name}
          name={name}
          type={show ? "text" : "password"}
          required
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          className={`w-full px-4 py-3 pr-12 bg-surface-elevated border rounded-xl text-ink placeholder:text-ink-dim focus:outline-none transition-colors ${
            error
              ? "border-ferrari focus:border-ferrari"
              : "border-line focus:border-ferrari"
          }`}
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          tabIndex={-1}
          aria-label={show ? "Sakrij lozinku" : "Prikaži lozinku"}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-dim hover:text-ink transition-colors p-1"
        >
          {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
      {error ? (
        <p className="mt-1.5 text-xs text-ferrari">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-ink-dim">{hint}</p>
      ) : null}
    </div>
  );
}