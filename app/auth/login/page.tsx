"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // API placeholder: POST /api/auth/login
    // TODO: Replace with actual API call when backend is ready
    void email; void password;
  };

  return (
    <div className="min-h-screen bg-paper flex items-center justify-center px-4 py-20">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full"
      >
        <div className="text-center mb-8">
          <h1 className="font-display text-3xl md:text-4xl font-bold text-walnut">Welcome Back</h1>
          <p className="text-warm-gray mt-2">Sign in to your HeritageKeep account</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-paper border border-parchment rounded-xl p-8 space-y-5">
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
              <input type={showPassword ? "text" : "password"} required value={password} onChange={(e) => setPassword(e.target.value)} className="input-field pl-10 pr-10" placeholder="********" />
              <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide password" : "Show password"} className="absolute right-3 top-1/2 -translate-y-1/2 text-warm-gray hover:text-gold">
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-sm">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" className="rounded border-warm-gray" />
              <span className="text-warm-gray">Remember me</span>
            </label>
            <Link href="/contact" className="text-gold hover:underline">Forgot password?</Link>
          </div>

          <button type="submit" className="btn-primary w-full justify-center">Sign In</button>

          <p className="text-center text-sm text-warm-gray">
            Don't have an account?{" "}
            <Link href="/auth/register" className="text-gold hover:underline font-medium">Sign up</Link>
          </p>
        </form>
      </motion.div>
    </div>
  );
}
