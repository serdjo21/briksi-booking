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
        <div className="bg-ferrari/10 border border-ferrari/30 rounded-lg px-4 py-3">
          <p className="text-sm text-ferrari">{generalError}</p>
        </div>
      )}

      {showSuccess && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-lg px-4 py-3 flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-700" />
          <p className="text-sm text-emerald-900 font-medium">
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
        className="w-full bg-ferrari hover:bg-ferrari-dark text-white py-4 mt-4 font-semibold uppercase tracking-[0.15em] text-xs transition-colors rounded-full disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:bg-ferrari"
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
        className={`w-full px-4 py-3 bg-surface-elevated border rounded-xl text-ink placeholder:text-ink-dim focus:outline-none transition-colors ${
          error
            ? "border-ferrari focus:border-ferrari"
            : "border-line focus:border-ferrari"
        }`}
      />
      {error && (
        <p className="mt-1.5 text-xs text-ferrari">{error}</p>
      )}
    </div>
  );
}