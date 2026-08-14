import Link from "next/link";
import PaymentIcons from "@/components/payment/PaymentIcons";
import { siteConfig, companyInfo } from "@/config/site";

export default function Footer() {
  return (
    <footer className="bg-mahogany text-paper mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div>
            <h3 className="text-2xl font-display font-bold text-paper mb-3">
              Heritage<span className="text-gold">Keep</span>
            </h3>
            <p className="text-sm text-paper/70 leading-relaxed">
              {siteConfig.tagline}. Premium archival supplies for families who value their heritage.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-gold mb-4">
              Shop
            </h4>
            <ul className="space-y-2">
              <li><Link href="/shop" className="text-sm text-paper/70 hover:text-gold transition-colors">All Products</Link></li>
              {siteConfig.categories.map((cat) => (
                <li key={cat.slug}>
                  <Link href={`/shop?category=${cat.slug}`} className="text-sm text-paper/70 hover:text-gold transition-colors">
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Policies */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-gold mb-4">
              Policies
            </h4>
            <ul className="space-y-2">
              <li><Link href="/policies/shipping" className="text-sm text-paper/70 hover:text-gold transition-colors">Shipping Policy</Link></li>
              <li><Link href="/policies/returns" className="text-sm text-paper/70 hover:text-gold transition-colors">Returns Policy</Link></li>
              <li><Link href="/policies/refund" className="text-sm text-paper/70 hover:text-gold transition-colors">Refund Policy</Link></li>
              <li><Link href="/policies/privacy" className="text-sm text-paper/70 hover:text-gold transition-colors">Privacy Policy</Link></li>
              <li><Link href="/policies/terms" className="text-sm text-paper/70 hover:text-gold transition-colors">Terms of Service</Link></li>
              <li><Link href="/policies/warranty" className="text-sm text-paper/70 hover:text-gold transition-colors">Warranty Policy</Link></li>
              <li><Link href="/policies/cookies" className="text-sm text-paper/70 hover:text-gold transition-colors">Cookie Policy</Link></li>
              <li><Link href="/policies/prop-65" className="text-sm text-paper/70 hover:text-gold transition-colors">Prop 65 Warning</Link></li>
              <li><Link href="/policies/accessibility" className="text-sm text-paper/70 hover:text-gold transition-colors">Accessibility Statement</Link></li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-gold mb-4">
              Company
            </h4>
            <ul className="space-y-2">
              <li><Link href="/about" className="text-sm text-paper/70 hover:text-gold transition-colors">About Us</Link></li>
              <li><Link href="/contact" className="text-sm text-paper/70 hover:text-gold transition-colors">Contact</Link></li>
              <li><Link href="/faq" className="text-sm text-paper/70 hover:text-gold transition-colors">FAQ</Link></li>
              <li><Link href="/policies/privacy#ccpa" className="text-sm text-paper/70 hover:text-gold transition-colors">Do Not Sell My Info</Link></li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-10 pt-8 border-t border-paper/10">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-xs text-paper/50">
              &copy; {new Date().getFullYear()} {companyInfo.dbaName}. {companyInfo.legalName}. All rights reserved.
            </p>
            <PaymentIcons />
          </div>
        </div>
      </div>
    </footer>
  );
}
