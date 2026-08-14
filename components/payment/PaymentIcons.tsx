export default function PaymentIcons() {
  const markClass = "h-8 w-12 rounded-md border border-parchment bg-white shadow-sm";

  return (
    <div className="flex items-center gap-2.5 flex-wrap" aria-label="Accepted payment methods">
      {/* Visa */}
      <svg className={markClass} viewBox="0 0 48 32" role="img" aria-label="Visa">
        <rect width="48" height="32" rx="4" fill="#fff" />
        <path d="M20.5 21.5h-3l1.9-11h3l-1.9 11z" fill="#1A1F71" />
        <path d="M30.5 10.8c-.6-.2-1.5-.4-2.7-.4-3 0-5 1.5-5 3.7 0 1.6 1.5 2.5 2.6 3 1.2.5 1.5.9 1.5 1.4 0 .7-.9 1.1-1.8 1.1-1.2 0-1.8-.2-2.8-.6l-.4-.2-.4 2.5c.7.3 2 .6 3.3.6 3.2 0 5.1-1.5 5.1-3.8 0-1.3-.8-2.3-2.5-3.1-1-.5-1.7-.8-1.7-1.4 0-.5.5-.9 1.7-.9 1 0 1.7.2 2.2.4l.3.1.4-2.4z" fill="#1A1F71" />
        <path d="M35.5 10.5h-2.3c-.7 0-1.2.2-1.5.9l-4.3 10.1h3l.6-1.6h3.7l.3 1.6h2.7l-2.2-11zm-3.5 7.1l1.2-3.2.4 3.2h-1.6zM14.5 10.5l-2.8 7.5-.3-1.5c-.5-1.7-2-3.6-3.7-4.5l2.6 9h3l4.6-10.5h-3.5z" fill="#1A1F71" />
        <path d="M8.8 10.5H4.2l-.1.2c3.6.9 6 3 7 5.5l-1-4.8c-.2-.7-.7-.9-1.3-.9z" fill="#F7B600" />
      </svg>

      {/* Mastercard */}
      <svg className={markClass} viewBox="0 0 48 32" role="img" aria-label="Mastercard">
        <rect width="48" height="32" rx="4" fill="#fff" />
        <circle cx="19" cy="16" r="8" fill="#EB001B" />
        <circle cx="29" cy="16" r="8" fill="#F79E1B" />
        <path d="M24 9.5a8 8 0 000 13 8 8 0 000-13z" fill="#FF5F00" />
      </svg>

      {/* American Express */}
      <svg className={markClass} viewBox="0 0 48 32" role="img" aria-label="American Express">
        <rect width="48" height="32" rx="4" fill="#1F72CD" />
        <path d="M10 14.5h1.2l.6-1.4.6 1.4h1.2l-.9-2.2.9-2.2h-1.2l-.6 1.4-.6-1.4H10l.9 2.2L10 14.5z" fill="#fff" />
        <path d="M15 14.5h2.8v-.9h-1.8v-.5h1.7v-.9h-1.7v-.5h1.8v-.9H15v3.7zm4.5 0h1v-2.7l1.2 2.7h1V10.8h-1v2.5l-1.2-2.5h-1v3.7z" fill="#fff" />
        <path d="M23 14.5h2.8v-.9H24v-.5h1.7v-.9H24v-.5h1.8v-.9H23v3.7z" fill="#fff" />
        <path d="M27 14.5h2.5v-.9h-1.5v-2.8h-1v3.7z" fill="#fff" />
        <path d="M30 14.5h1v-3.7h-1v3.7zm2-3.7l1.5 3.7h.8l1.5-3.7h-1l-.9 2.4-.9-2.4h-1z" fill="#fff" />
        <path d="M36 14.5h1v-3.7h-1v3.7zm1.5-3.7l.8 1.8-.8 1.9h1l.5-1.2.5 1.2h1l-.8-1.9.8-1.8h-1l-.5 1.1-.5-1.1h-1z" fill="#fff" />
      </svg>

      {/* PayPal */}
      <svg className={markClass} viewBox="0 0 48 32" role="img" aria-label="PayPal">
        <rect width="48" height="32" rx="4" fill="#fff" />
        <path d="M18 9h6.5c3 0 5 1.7 4.5 4.8-.5 3.3-3 4.7-6 4.7h-2l-.5 3.5h-3l1.5-13zm3 2.5l-.8 6h1.8c1.5 0 2.8-.7 3.2-2.5.3-1.7-.5-2.5-2-2.5H21z" fill="#003087" />
        <path d="M27.5 13.5c.5-3.1-1.5-4.8-4.5-4.8H16.5L15 22.5h3l.5-3.5h2c3 0 5.5-1.4 6-4.7l.5-.3-.5-.5z" fill="#0070E0" />
      </svg>

      {/* Apple Pay */}
      <svg className={markClass} viewBox="0 0 48 32" role="img" aria-label="Apple Pay">
        <rect width="48" height="32" rx="4" fill="#000" />
        <path d="M16 12.5c-.3.4-.8.7-1.3.6-.1-.5.2-1 .5-1.3.3-.4.8-.7 1.2-.7.1.5-.1 1-.4 1.4zm.4.7c-.7 0-1.3.4-1.6.4-.4 0-.9-.4-1.5-.4-.8 0-1.5.5-1.9 1.2-.8 1.4-.2 3.5.6 4.6.4.6.8 1.2 1.4 1.2.6 0 .8-.4 1.5-.4.7 0 .9.4 1.5.4.6 0 1-.6 1.4-1.2.5-.7.7-1.3.7-1.4-.1 0-1.5-.6-1.5-2.1 0-1.3 1-1.9 1.1-2-.6-.9-1.5-1-1.8-1z" fill="#fff" />
        <path d="M23 11l3 9h-1.2l-.8-2.4h-2.8l-.8 2.4h-1.1l3-9h1.7zm-1.4 1.8l-1.1 3.4h2.2l-1.1-3.4z" fill="#fff" />
        <path d="M28 13.5c1.5 0 2.5 1 2.5 2.5v4h-1v-1h-.5c-.8 1-1.7 1.2-2.3 1.2-1.2 0-2-.7-2-1.8 0-1.2.9-1.8 2.2-2l1.6-.2c.5-.1.5-.3.5-.6 0-.6-.5-1-1.3-1-.8 0-1.3.4-1.5 1l-1-.2c.3-1.1 1.2-1.9 2.8-1.9zm-.2 3.5l-1.3.2c-.7.1-1.1.4-1.1 1 0 .5.4.8 1 .8.8 0 1.6-.5 1.6-1.5v-.5z" fill="#fff" />
        <path d="M32 20h1v-9h-1v9zm2.5-6.5c.5 0 .8.3.8.7 0 .4-.3.7-.8.7s-.8-.3-.8-.7c0-.4.3-.7.8-.7z" fill="#fff" />
        <path d="M32.5 17h5v.8h-5V17z" fill="#fff" />
        <path d="M38 17h5v.8h-5V17z" fill="#fff" />
      </svg>

      {/* Google Pay */}
      <svg className={markClass} viewBox="0 0 48 32" role="img" aria-label="Google Pay">
        <rect width="48" height="32" rx="4" fill="#fff" />
        <path d="M12 14.5l-3 5.5c.8.4 1.7.6 2.5.6.5 0 1-.1 1.5-.2l-.5-2.2c-.2.1-.5.1-.7.1-.3 0-.6 0-.8-.1l1-3.7z" fill="#4285F4" />
        <path d="M14 13.5l-1 2.5c.3.1.6.1.8.1.3 0 .5 0 .7-.1v-2.5h-.5z" fill="#34A853" />
        <path d="M11 13.5c1.5 0 2.8.5 3.5 1.5l.5-.3c-.8-1.1-2.2-1.7-4-1.7-.5 0-1 .1-1.5.2l.5 2.2c.3-.6 1-1 1.5-1.2-.2-.4-.3-.5-.5-.7z" fill="#FBBC04" />
        <path d="M11 13.5c-.5.2-1 .6-1.5 1.2l-.5-2.2c-.5.1-1 .3-1.5.6l2.5 6c.2-.5.5-1 1-1.3l-1-3.5c.3-.3.6-.6 1-.8z" fill="#EA4335" />
        <path d="M24 11.5h4.2c2.7 0 4.5 1.6 4.5 4.1s-1.8 4.2-4.5 4.2H26V23h-2V11.5zm2 1.8V18h2.1c1.6 0 2.6-.9 2.6-2.4 0-1.4-1-2.3-2.6-2.3H26z" fill="#5F6368" />
        <path d="M34 14h2l1.8 5.7L39.6 14h2l-3.1 9h-1.7L34 14z" fill="#5F6368" />
      </svg>

      {/* Discover */}
      <svg className={markClass} viewBox="0 0 48 32" role="img" aria-label="Discover">
        <rect width="48" height="32" rx="4" fill="#fff" />
        <circle cx="14" cy="16" r="5" fill="#F76B1C" opacity="0.9" />
        <path d="M22 12h2.5c1.5 0 2.5.8 2.5 2s-1 2-2.5 2H23v4h-1v-8zm1 1v3h1.5c.8 0 1.5-.5 1.5-1.5s-.7-1.5-1.5-1.5H23z" fill="#1A1A1A" />
        <path d="M28 12h1v8h-1v-8zm3 8h1v-8h-1v8zm5-8c2 0 3.5 1.5 3.5 4s-1.5 4-3.5 4-3.5-1.5-3.5-4 1.5-4 3.5-4zm0 1c-1.3 0-2.3 1.2-2.3 3s1 3 2.3 3 2.3-1.2 2.3-3-1-3-2.3-3z" fill="#1A1A1A" />
      </svg>
    </div>
  );
}
