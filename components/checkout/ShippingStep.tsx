import type { ShippingAddress } from "@/lib/commerce/types";

export type ShippingErrors = Partial<Record<keyof ShippingAddress, string>>;

type ShippingStepProps = {
  values: ShippingAddress;
  errors: ShippingErrors;
  onChange(values: ShippingAddress): void;
};

export const US_STATES = [
  "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "FL", "GA", "HI", "ID", "IL", "IN", "IA", "KS", "KY", "LA", "ME", "MD", "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH", "NJ", "NM", "NY", "NC", "ND", "OH", "OK", "OR", "PA", "RI", "SC", "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", "WI", "WY", "DC",
] as const;

function ErrorText({ field, message }: { field: string; message?: string }) {
  return message ? <p id={`shipping-${field}-error`} role="alert" className="mt-1 text-sm text-red-700">{message}</p> : null;
}

export default function ShippingStep({ values, errors, onChange }: ShippingStepProps) {
  const input = (field: keyof ShippingAddress, label: string, autoComplete: string) => (
    <div>
      <label htmlFor={`shipping-${field}`} className="mb-1 block text-sm font-medium text-espresso">{label}</label>
      <input
        id={`shipping-${field}`}
        autoComplete={autoComplete}
        value={values[field] ?? ""}
        onChange={(event) => onChange({ ...values, [field]: event.target.value })}
        aria-invalid={Boolean(errors[field])}
        aria-describedby={errors[field] ? `shipping-${field}-error` : undefined}
        className="input-field"
      />
      <ErrorText field={field} message={errors[field]} />
    </div>
  );

  return (
    <section aria-labelledby="shipping-heading" className="space-y-4">
      <h2 id="shipping-heading" className="font-display text-xl font-bold text-walnut">Shipping address</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {input("firstName", "First name", "shipping given-name")}
        {input("lastName", "Last name", "shipping family-name")}
      </div>
      {input("address", "Street address", "shipping address-line1")}
      {input("apartment", "Apartment, suite, etc. (optional)", "shipping address-line2")}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {input("city", "City", "shipping address-level2")}
        <div>
          <label htmlFor="shipping-state" className="mb-1 block text-sm font-medium text-espresso">State</label>
          <select
            id="shipping-state"
            autoComplete="shipping address-level1"
            value={values.state}
            onChange={(event) => onChange({ ...values, state: event.target.value })}
            aria-invalid={Boolean(errors.state)}
            aria-describedby={errors.state ? "shipping-state-error" : undefined}
            className="input-field"
          >
            <option value="">Select</option>
            {US_STATES.map((state) => <option key={state} value={state}>{state}</option>)}
          </select>
          <ErrorText field="state" message={errors.state} />
        </div>
        {input("zip", "ZIP code", "shipping postal-code")}
      </div>
      <div>
        <label htmlFor="shipping-country" className="mb-1 block text-sm font-medium text-espresso">Country</label>
        <input id="shipping-country" value="United States" autoComplete="shipping country-name" readOnly className="input-field bg-parchment/40" />
      </div>
    </section>
  );
}
