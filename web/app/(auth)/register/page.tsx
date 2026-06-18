"use client";

import { useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, ArrowRight } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { createClient } from "@/lib/supabase/client";

const schema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email"),
  password: z.string().min(8, "At least 8 characters"),
});
type FormData = z.infer<typeof schema>;

function GoogleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
    </svg>
  );
}

export default function RegisterPage() {
  const supabase = createClient();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [done, setDone] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    setIsLoading(true);
    const { error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: { data: { full_name: data.name } },
    });
    if (error) {
      toast.error(error.message);
      setIsLoading(false);
      return;
    }
    setDone(true);
  };

  const signInWithGoogle = async () => {
    setIsGoogleLoading(true);
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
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
            {done ? "Check your inbox" : "Create your account"}
          </h1>
          <p className="text-white/40 text-sm mt-1">
            {done ? "We sent you a confirmation link" : "Free forever. No credit card needed."}
          </p>
        </div>

        {done ? (
          /* ── Email sent state ── */
          <div className="rounded-2xl border border-white/[0.07] p-8 text-center" style={{ background: "var(--bg-card)" }}>
            <div className="text-4xl mb-4">✉️</div>
            <p className="text-sm text-white/50 leading-relaxed mb-6">
              Click the link in your email to activate your account, then come back to sign in.
            </p>
            <Link href="/login">
              <button className="w-full py-3 rounded-xl text-sm font-semibold transition-all"
                style={{ background: "#7C3AED", color: "#fff" }}>
                Go to Sign In
              </button>
            </Link>
          </div>
        ) : (
          /* ── Sign up form ── */
          <div className="rounded-2xl border border-white/[0.07] p-7" style={{ background: "var(--bg-card)" }}>
            {/* Google */}
            <button
              onClick={signInWithGoogle}
              disabled={isGoogleLoading}
              className="w-full flex items-center justify-center gap-2.5 py-3 rounded-xl border border-white/[0.08] text-sm font-medium text-white/70 hover:text-white hover:border-white/15 hover:bg-white/[0.03] transition-all mb-5"
            >
              {isGoogleLoading
                ? <div className="w-4 h-4 border-2 border-white/20 border-t-white/70 rounded-full animate-spin" />
                : <GoogleIcon />
              }
              Continue with Google
            </button>

            <div className="flex items-center gap-3 mb-5">
              <div className="flex-1 h-px bg-white/[0.06]" />
              <span className="text-white/25 text-xs">or</span>
              <div className="flex-1 h-px bg-white/[0.06]" />
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-white/40 mb-1.5">Name</label>
                <input
                  {...register("name")}
                  type="text"
                  placeholder="Your name"
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm text-white bg-white/[0.05] border border-white/[0.08] placeholder-white/20 focus:outline-none focus:border-[#7C3AED]/50 transition-colors"
                />
                {errors.name && <p className="text-red-400 text-xs mt-1.5">{errors.name.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-medium text-white/40 mb-1.5">Email</label>
                <input
                  {...register("email")}
                  type="email"
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm text-white bg-white/[0.05] border border-white/[0.08] placeholder-white/20 focus:outline-none focus:border-[#7C3AED]/50 transition-colors"
                />
                {errors.email && <p className="text-red-400 text-xs mt-1.5">{errors.email.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-medium text-white/40 mb-1.5">Password</label>
                <div className="relative">
                  <input
                    {...register("password")}
                    type={showPassword ? "text" : "password"}
                    placeholder="Min. 8 characters"
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm text-white bg-white/[0.05] border border-white/[0.08] placeholder-white/20 focus:outline-none focus:border-[#7C3AED]/50 transition-colors pr-10"
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors">
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
                {errors.password && <p className="text-red-400 text-xs mt-1.5">{errors.password.message}</p>}
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all mt-1"
                style={{ background: "#7C3AED", color: "#fff", opacity: isLoading ? 0.7 : 1 }}
              >
                {isLoading
                  ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  : <><span>Create Account</span><ArrowRight size={14} /></>
                }
              </button>
            </form>

            <p className="text-center text-[11px] text-white/25 mt-4 leading-relaxed">
              By creating an account you confirm you are 13+ and agree to our{" "}
              <Link href="/terms" className="text-[#A78BFA]/70 hover:text-[#A78BFA] transition-colors">Terms of Service</Link>
              {" "}and{" "}
              <Link href="/privacy" className="text-[#A78BFA]/70 hover:text-[#A78BFA] transition-colors">Privacy Policy</Link>.
              You will be asked to formally consent before using the app.
            </p>
          </div>
        )}

        <p className="text-center text-sm text-white/35 mt-5">
          Already have an account?{" "}
          <Link href="/login" className="text-[#A78BFA] hover:text-[#C084FC] font-medium transition-colors">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
