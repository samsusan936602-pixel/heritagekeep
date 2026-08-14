import { Check, ChevronRight } from "lucide-react";

const steps = ["Contact", "Shipping", "Payment", "Review"] as const;

export default function CheckoutProgress({ currentStep }: { currentStep: number }) {
  return (
    <nav aria-label="Checkout progress" className="mb-8 overflow-x-auto pb-1">
      <ol className="flex min-w-max items-center gap-2">
        {steps.map((step, index) => (
          <li
            key={step}
            aria-current={index === currentStep ? "step" : undefined}
            className="flex items-center gap-2"
          >
            <span
              aria-hidden="true"
              className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold transition-colors ${
                index <= currentStep
                  ? "bg-walnut text-paper"
                  : "bg-parchment text-warm-gray"
              }`}
            >
              {index < currentStep ? <Check size={16} /> : index + 1}
            </span>
            <span
              className={`text-sm font-medium ${
                index <= currentStep ? "text-walnut" : "text-warm-gray"
              }`}
            >
              {step}
            </span>
            {index < steps.length - 1 ? (
              <ChevronRight aria-hidden="true" size={16} className="text-warm-gray" />
            ) : null}
          </li>
        ))}
      </ol>
    </nav>
  );
}
