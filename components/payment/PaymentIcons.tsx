import type { IconType } from "react-icons";
import {
  SiAmericanexpress,
  SiApplepay,
  SiDiscover,
  SiGooglepay,
  SiMastercard,
  SiPaypal,
  SiVisa,
} from "react-icons/si";

import { cn } from "@/lib/utils";

type PaymentIconsProps = {
  variant?: "compact" | "checkout";
  className?: string;
};

type PaymentBrand = {
  name: string;
  colorClass: string;
  Icon: IconType;
};

const paymentBrands: PaymentBrand[] = [
  { name: "Visa", colorClass: "text-[#1A1F71]", Icon: SiVisa },
  { name: "Mastercard", colorClass: "text-[#EB001B]", Icon: SiMastercard },
  { name: "American Express", colorClass: "text-[#2E77BC]", Icon: SiAmericanexpress },
  { name: "PayPal", colorClass: "text-[#003087]", Icon: SiPaypal },
  { name: "Apple Pay", colorClass: "text-[#000000]", Icon: SiApplepay },
  { name: "Google Pay", colorClass: "text-[#4285F4]", Icon: SiGooglepay },
  { name: "Discover", colorClass: "text-[#FF6000]", Icon: SiDiscover },
];

export default function PaymentIcons({
  variant = "compact",
  className,
}: PaymentIconsProps) {
  const isCheckout = variant === "checkout";
  const cardClassName = cn(
    "flex shrink-0 items-center justify-center rounded-md border border-parchment bg-white shadow-sm",
    isCheckout ? "h-11 w-16" : "h-8 w-12",
  );

  return (
    <div
      role="group"
      aria-label="Accepted payment methods"
      className={cn(
        "flex flex-wrap items-center",
        isCheckout ? "gap-3" : "gap-2",
        className,
      )}
    >
      {paymentBrands.map(({ name, colorClass, Icon }) => (
        <div key={name} className={cardClassName}>
          <Icon
            role="img"
            aria-label={name}
            className={cn(isCheckout ? "h-6 w-10" : "h-5 w-8", colorClass)}
          />
        </div>
      ))}
    </div>
  );
}
