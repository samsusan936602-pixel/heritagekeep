import type { CheckoutContact } from "@/lib/commerce/types";

export type ContactErrors = Partial<Record<"email" | "phone", string>>;

type ContactStepProps = {
  values: CheckoutContact;
  errors: ContactErrors;
  onChange(values: CheckoutContact): void;
};

function FieldError({ id, message }: { id: string; message?: string }) {
  return message ? <p id={id} role="alert" className="mt-1 text-sm text-red-700">{message}</p> : null;
}

export default function ContactStep({ values, errors, onChange }: ContactStepProps) {
  return (
    <section aria-labelledby="contact-heading" className="space-y-4">
      <h2 id="contact-heading" className="font-display text-xl font-bold text-walnut">Contact information</h2>
      <div>
        <label htmlFor="checkout-email" className="mb-1 block text-sm font-medium text-espresso">Email address</label>
        <input
          id="checkout-email"
          type="email"
          autoComplete="email"
          value={values.email}
          onChange={(event) => onChange({ ...values, email: event.target.value })}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "checkout-email-error" : undefined}
          className="input-field"
        />
        <FieldError id="checkout-email-error" message={errors.email} />
      </div>
      <div>
        <label htmlFor="checkout-phone" className="mb-1 block text-sm font-medium text-espresso">Phone number</label>
        <input
          id="checkout-phone"
          type="tel"
          autoComplete="tel"
          value={values.phone ?? ""}
          onChange={(event) => onChange({ ...values, phone: event.target.value })}
          aria-invalid={Boolean(errors.phone)}
          aria-describedby={errors.phone ? "checkout-phone-error" : undefined}
          className="input-field"
        />
        <FieldError id="checkout-phone-error" message={errors.phone} />
      </div>
    </section>
  );
}
