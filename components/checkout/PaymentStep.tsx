import PaymentIcons from "@/components/payment/PaymentIcons";
import type { ShippingAddress } from "@/lib/commerce/types";
import type { ShippingErrors } from "@/components/checkout/ShippingStep";
import { US_STATES } from "@/components/checkout/us-states";

export type PaymentValues = {
  nameOnCard: string;
  cardNumber: string;
  expiry: string;
  securityCode: string;
  billingSameAsShipping: boolean;
  billingAddress: ShippingAddress;
};

export type PaymentErrors = Partial<Record<"nameOnCard" | "cardNumber" | "expiry" | "securityCode", string>> & {
  billing?: ShippingErrors;
};

type PaymentStepProps = {
  values: PaymentValues;
  errors: PaymentErrors;
  onChange(values: PaymentValues): void;
};

function PaymentField({ id, label, value, error, autoComplete, inputMode, onChange }: {
  id: string; label: string; value: string; error?: string; autoComplete: string;
  inputMode?: "numeric"; onChange(value: string): void;
}) {
  return <div>
    <label htmlFor={id} className="mb-1 block text-sm font-medium text-espresso">{label}</label>
    <input id={id} value={value} autoComplete={autoComplete} inputMode={inputMode} onChange={(event) => onChange(event.target.value)} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} className="input-field" />
    {error ? <p id={`${id}-error`} role="alert" className="mt-1 text-sm text-red-700">{error}</p> : null}
  </div>;
}

export default function PaymentStep({ values, errors, onChange }: PaymentStepProps) {
  const setBilling = (field: keyof ShippingAddress, value: string) => onChange({
    ...values,
    billingAddress: { ...values.billingAddress, [field]: value },
  });

  return (
    <section aria-labelledby="payment-heading" className="space-y-4">
      <div>
        <h2 id="payment-heading" className="font-display text-xl font-bold text-walnut">Payment</h2>
        <p className="mt-1 text-sm text-warm-gray">Your card details are used only to complete this checkout.</p>
      </div>
      <PaymentIcons variant="checkout" />
      <PaymentField id="payment-name" label="Name on card" value={values.nameOnCard} error={errors.nameOnCard} autoComplete="cc-name" onChange={(nameOnCard) => onChange({ ...values, nameOnCard })} />
      <PaymentField id="payment-card" label="Card number" value={values.cardNumber} error={errors.cardNumber} autoComplete="cc-number" inputMode="numeric" onChange={(cardNumber) => onChange({ ...values, cardNumber })} />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <PaymentField id="payment-expiry" label="Expiration date" value={values.expiry} error={errors.expiry} autoComplete="cc-exp" inputMode="numeric" onChange={(expiry) => onChange({ ...values, expiry })} />
        <PaymentField id="payment-security" label="Security code" value={values.securityCode} error={errors.securityCode} autoComplete="cc-csc" inputMode="numeric" onChange={(securityCode) => onChange({ ...values, securityCode })} />
      </div>
      <label className="flex items-start gap-3 text-sm text-espresso">
        <input type="checkbox" checked={values.billingSameAsShipping} onChange={(event) => onChange({ ...values, billingSameAsShipping: event.target.checked })} className="mt-1" />
        Billing address is the same as shipping
      </label>
      {!values.billingSameAsShipping ? (
        <fieldset className="grid grid-cols-1 gap-4 rounded-xl border border-parchment p-4 sm:grid-cols-2">
          <legend className="px-1 text-sm font-semibold text-walnut">Billing address</legend>
          {([ ["firstName", "First name", "billing given-name"], ["lastName", "Last name", "billing family-name"], ["address", "Street address", "billing address-line1"], ["city", "City", "billing address-level2"], ["state", "State", "billing address-level1"], ["zip", "ZIP code", "billing postal-code"] ] as const).map(([field, label, autocomplete]) => (
            <div key={field}>
              <label htmlFor={`billing-${field}`} className="mb-1 block text-sm font-medium text-espresso">{label}</label>
              {field === "state" ? (
                <select
                  id="billing-state"
                  value={values.billingAddress.state}
                  autoComplete="billing address-level1"
                  onChange={(event) => setBilling("state", event.target.value)}
                  aria-invalid={Boolean(errors.billing?.state)}
                  aria-describedby={errors.billing?.state ? "billing-state-error" : undefined}
                  className="input-field"
                >
                  <option value="">Select</option>
                  {US_STATES.map((state) => <option key={state} value={state}>{state}</option>)}
                </select>
              ) : (
                <input
                  id={`billing-${field}`}
                  value={values.billingAddress[field]}
                  autoComplete={autocomplete}
                  onChange={(event) => setBilling(field, event.target.value)}
                  aria-invalid={Boolean(errors.billing?.[field])}
                  aria-describedby={errors.billing?.[field] ? `billing-${field}-error` : undefined}
                  className="input-field"
                />
              )}
              {errors.billing?.[field] ? <p id={`billing-${field}-error`} role="alert" className="mt-1 text-sm text-red-700">{errors.billing[field]}</p> : null}
            </div>
          ))}
          <input type="hidden" value="United States" autoComplete="billing country-name" />
        </fieldset>
      ) : null}
    </section>
  );
}
