"use client";

import { Eye, EyeOff, Lock } from "lucide-react";
import { useState } from "react";

type PasswordFieldProps = {
  autoComplete: "current-password" | "new-password";
  error?: string;
  hint?: string;
  id: string;
  label: string;
  name: string;
  onChange(value: string): void;
  value: string;
};

export default function PasswordField({
  autoComplete,
  error,
  hint,
  id,
  label,
  name,
  onChange,
  value,
}: PasswordFieldProps) {
  const [revealed, setRevealed] = useState(false);
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;
  const accessibleLabel = label.replace(/\b\w/g, (character) => character.toUpperCase());

  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-semibold text-espresso">
        {label}
      </label>
      <div className="relative">
        <Lock
          aria-hidden="true"
          size={18}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-warm-gray"
        />
        <input
          id={id}
          name={name}
          type={revealed ? "text" : "password"}
          autoComplete={autoComplete}
          required
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={error ? "true" : undefined}
          aria-describedby={describedBy}
          className="input-field min-h-12 pl-11 pr-12 aria-[invalid=true]:border-brick"
        />
        <button
          type="button"
          aria-label={`${revealed ? "Hide" : "Show"} ${accessibleLabel}`}
          aria-pressed={revealed}
          onClick={() => setRevealed((current) => !current)}
          className="absolute right-2 top-1/2 flex min-h-10 min-w-10 -translate-y-1/2 items-center justify-center rounded-md text-warm-gray transition-colors hover:text-gold"
        >
          {revealed ? <EyeOff aria-hidden="true" size={18} /> : <Eye aria-hidden="true" size={18} />}
        </button>
      </div>
      {hint && (
        <p id={hintId} className="mt-1.5 text-xs leading-relaxed text-warm-gray">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} role="alert" className="mt-1.5 text-sm text-brick">
          {error}
        </p>
      )}
    </div>
  );
}
