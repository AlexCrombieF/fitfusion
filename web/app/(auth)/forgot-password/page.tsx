"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { createClient } from "@/lib/supabase/client";

const schema = z.object({
  email: z.string().email("Invalid email address"),
});
type FormData = z.infer<typeof schema>;

export default function ForgotPasswordPage() {
  const supabase = createClient();
  const [done, setDone] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    setIsLoading(true);
    await supabase.auth.resetPasswordForEmail(data.email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
    });
    // Always show success — don't reveal whether email exists
    setDone(true);
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden"
      style={{ background: "var(--bg-void)" }}>
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[500px] h-[300px] rounded-full pointer-events-none"
        style={{ background: "radial-gradient(ellipse, rgba(124,58,237,0.07) 0%, transparent 70%)" }} />

      <div className="w-full max-w-sm relative">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 rounded-2xl overflow-hidden flex items-center justify-center mb-5"
            style={{ background: "rgba(124,58,237,0.12)", border: "1px solid rgba(139,92,246,0.2)" }}>
            <img src="/logo.png" alt="FitFusion" className="w-8 h-8 object-contain"
              onError={e => {
                const el = e.currentTarget as HTMLImageElement;
                el.style.display = "none";
                if (el.parentElement) el.parentElement.innerHTML = '<span style="color:#A78BFA;font-size:20px;font-weight:600">F</span>';
              }} />
          </div>
          <h1 className="text-2xl font-medium text-white tracking-tight"
            style={{ fontFamily: "Cormorant Garamond, Georgia, serif" }}>
            {done ? "Check your inbox" : "Reset your password"}
          </h1>
          <p className="text-white/40 text-sm mt-1">
            {done ? "A reset link is on its way" : "We'll send you a reset link"}
          </p>
        </div>

        <div className="rounded-2xl border border-white/[0.07] p-7" style={{ background: "var(--bg-card)" }}>
          {done ? (
            <div className="text-center">
              <div className="text-4xl mb-4">✉️</div>
              <p className="text-sm text-white/50 leading-relaxed mb-6">
                If an account exists for that email, you'll receive a password reset link shortly.
              </p>
              <Link href="/login">
                <button className="w-full py-3 rounded-xl text-sm font-semibold transition-all"
                  style={{ background: "#7C3AED", color: "#fff" }}>
                  Back to Sign In
                </button>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-white/40 mb-1.5">Email address</label>
                <input
                  {...register("email")}
                  type="email"
                  placeholder="you@example.com"
                  autoFocus
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm text-white bg-white/[0.05] border border-white/[0.08] placeholder-white/20 focus:outline-none focus:border-[#7C3AED]/50 transition-colors"
                />
                {errors.email && <p className="text-red-400 text-xs mt-1.5">{errors.email.message}</p>}
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all"
                style={{ background: "#7C3AED", color: "#fff", opacity: isLoading ? 0.7 : 1 }}
              >
                {isLoading
                  ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  : <><span>Send Reset Link</span><ArrowRight size={14} /></>
                }
              </button>
            </form>
          )}
        </div>

        <Link href="/login"
          className="flex items-center justify-center gap-1.5 mt-5 text-sm text-white/35 hover:text-white/60 transition-colors">
          <ArrowLeft size={13} /> Back to Sign In
        </Link>
      </div>
    </div>
  );
}
