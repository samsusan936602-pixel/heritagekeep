"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Mail, Lock, User, Eye, EyeOff } from "lucide-react";

export default function RegisterPage() {
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    if (password.length < 8) {
      newErrors.password = "Password must be at least 8 characters";
    }
    if (password !== confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);
    if (Object.keys(newErrors).length === 0) {
      // API placeholder: POST /api/auth/register
      // TODO: Replace with actual API call when backend is ready
      void firstName; void email; void password;
    }
  };

  return (
    <div className="min-h-screen bg-paper flex items-center justify-center px-4 py-20">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full"
      >
        <div className="text-center mb-8">
          <h1 className="font-display text-3xl md:text-4xl font-bold text-walnut">Create Account</h1>
          <p className="text-warm-gray mt-2">Join the HeritageKeep community</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-paper border border-parchment rounded-xl p-8 space-y-5">
          <div>
            <label className="text-sm font-medium text-espresso block mb-1">Full Name</label>
            <div className="relative">
              <User size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-warm-gray" />
              <input type="text" required value={firstName} onChange={(e) => setFirstName(e.target.value)} className="input-field pl-10" placeholder="John Doe" />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-espresso block mb-1">Email Address</label>
            <div className="relative">
              <Mail size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-warm-gray" />
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="input-field pl-10" placeholder="Email address" />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-espresso block mb-1">Password</label>
            <div className="relative">
              <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-warm-gray" />
              <input type={showPassword ? "text" : "password"} required value={password} onChange={(e) => setPassword(e.target.value)} className="input-field pl-10 pr-10" placeholder="At least 8 characters" />
              <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide password" : "Show password"} className="absolute right-3 top-1/2 -translate-y-1/2 text-warm-gray hover:text-gold">
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {errors.password && <p className="text-xs text-brick mt-1">{errors.password}</p>}
          </div>

          <div>
            <label className="text-sm font-medium text-espresso block mb-1">Confirm Password</label>
            <div className="relative">
              <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-warm-gray" />
              <input type={showPassword ? "text" : "password"} required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="input-field pl-10" placeholder="Re-enter password" />
            </div>
            {errors.confirmPassword && <p className="text-xs text-brick mt-1">{errors.confirmPassword}</p>}
          </div>

          <label className="flex items-start gap-2 cursor-pointer text-sm">
            <input type="checkbox" required className="rounded border-warm-gray mt-1" />
            <span className="text-warm-gray">
              I agree to the{" "}
              <Link href="/policies/terms" className="text-gold hover:underline">Terms of Service</Link>{" "}
              and{" "}
              <Link href="/policies/privacy" className="text-gold hover:underline">Privacy Policy</Link>
            </span>
          </label>

          <button type="submit" className="btn-primary w-full justify-center">Create Account</button>

          <p className="text-center text-sm text-warm-gray">
            Already have an account?{" "}
            <Link href="/auth/login" className="text-gold hover:underline font-medium">Sign in</Link>
          </p>
        </form>
      </motion.div>
    </div>
  );
}
