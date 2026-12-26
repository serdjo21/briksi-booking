"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import { updateProfileAction } from "@/app/(main)/profil/podaci/actions";

type DefaultValues = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
};

export function ProfileEditForm({
  defaultValues,
}: {
  defaultValues: DefaultValues;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [showSuccess, setShowSuccess] = useState(false);

  function handleSubmit(formData: FormData) {
    setGeneralError(null);
    setFieldErrors({});
    setShowSuccess(false);

    startTransition(async () => {
      const result = await updateProfileAction(formData);
      if (!result.success) {
        setGeneralError(result.error);
        if (result.fieldErrors) {
          setFieldErrors(result.fieldErrors);
        }
        return;
      }
      setShowSuccess(true);
      // Refresh sesije da bi nove vrednosti bile vidljive u sidebar/profil
      router.refresh();
      // Sakrij poruku posle 3s
      setTimeout(() => setShowSuccess(false), 3000);
    });
  }

  return (
    <form action={handleSubmit} className="px-6 space-y-4">
      {generalError && (
        <div className="bg-danger/10 border border-danger/30 px-4 py-3">
          <p className="text-sm text-danger">{generalError}</p>
        </div>
      )}

      {showSuccess && (
        <div className="bg-ok/10 border border-ok/30 px-4 py-3 flex items-center gap-2">
          <Check className="w-4 h-4 text-ok" />
          <p className="text-sm text-ok font-medium">
            Podaci su sačuvani.
          </p>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <Field
          name="firstName"
          label="Ime"
          defaultValue={defaultValues.firstName}
          error={fieldErrors.firstName}
          autoComplete="given-name"
          required
        />
        <Field
          name="lastName"
          label="Prezime"
          defaultValue={defaultValues.lastName}
          error={fieldErrors.lastName}
          autoComplete="family-name"
          required
        />
      </div>

      <Field
        name="email"
        type="email"
        label="Email adresa"
        defaultValue={defaultValues.email}
        error={fieldErrors.email}
        autoComplete="email"
        required
      />

      <Field
        name="phone"
        type="tel"
        label="Broj telefona"
        defaultValue={defaultValues.phone}
        error={fieldErrors.phone}
        autoComplete="tel"
        required
      />

      <button
        type="submit"
        disabled={isPending}
        className="w-full bg-ink text-canvas border border-ink hover:bg-transparent hover:text-ink py-4 mt-4 font-semibold uppercase tracking-[0.15em] text-xs transition-colors disabled:opacity-60 disabled:cursor-not-allowed disabled:pointer-events-none"
      >
        {isPending ? "Čuvanje..." : "Sačuvaj promene"}
      </button>
    </form>
  );
}

function Field({
  name,
  label,
  type = "text",
  defaultValue,
  error,
  autoComplete,
  required,
}: {
  name: string;
  label: string;
  type?: string;
  defaultValue?: string;
  error?: string;
  autoComplete?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label
        htmlFor={name}
        className="block text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-ink-dim mb-2"
      >
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        required={required}
        defaultValue={defaultValue}
        autoComplete={autoComplete}
        aria-invalid={Boolean(error)}
        className={`w-full px-4 py-3 bg-surface-elevated border text-ink placeholder:text-ink-dim focus:outline-none transition-colors ${
          error
            ? "border-danger focus:border-danger"
            : "border-line focus:border-ink"
        }`}
      />
      {error && (
        <p className="mt-1.5 text-xs text-danger">{error}</p>
      )}
    </div>
  );
}