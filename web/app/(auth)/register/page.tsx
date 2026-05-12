"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Eye, EyeOff, Zap, ArrowRight, Check } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";

const schema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z
    .string()
    .min(8, "At least 8 characters")
    .regex(/[A-Z]/, "At least one uppercase letter")
    .regex(/[0-9]/, "At least one number"),
  agreeTerms: z.boolean().refine((v) => v, "You must accept the terms"),
});
type FormData = z.infer<typeof schema>;

const STYLE_PREFERENCES = [
  "Casual", "Streetwear", "Formal", "Athleisure",
  "Minimalist", "Bohemian", "Vintage", "Luxury",
];

export default function RegisterPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedStyles, setSelectedStyles] = useState<string[]>([]);
  const [step, setStep] = useState<1 | 2>(1);

  const { register, handleSubmit, trigger, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const handleNext = async () => {
    const valid = await trigger(["name", "email", "password"]);
    if (valid) setStep(2);
  };

  const toggleStyle = (style: string) =>
    setSelectedStyles((prev) =>
      prev.includes(style) ? prev.filter((s) => s !== style) : [...prev, style]
    );

  const onSubmit = async (data: FormData) => {
    setIsLoading(true);
    try {
      await new Promise((r) => setTimeout(r, 1400));
      localStorage.setItem("ff_token", "demo_token");
      toast.success("Account created! Welcome to FitFusion.");
      router.push("/");
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-void flex items-center justify-center relative overflow-hidden py-8">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-gold/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/3 left-1/4 w-80 h-80 bg-violet/5 rounded-full blur-[100px]" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md px-4"
      >
        <div className="glass-strong rounded-3xl p-8 shadow-card">
          {/* Logo & Header */}
          <div className="flex flex-col items-center mb-7">
            <div className="w-12 h-12 rounded-2xl bg-gradient-gold flex items-center justify-center shadow-gold mb-4">
              <Zap size={22} className="text-void" />
            </div>
            <h1 className="font-display text-3xl font-bold text-text-primary">
              {step === 1 ? "Create account" : "Your style"}
            </h1>
            <p className="text-text-secondary text-sm mt-1">
              {step === 1
                ? "Join FitFusion and unlock AI try-on"
                : "Pick your vibe — we'll personalise your AI"}
            </p>
          </div>

          {/* Step Indicator */}
          <div className="flex items-center gap-2 mb-7">
            {[1, 2].map((s) => (
              <div
                key={s}
                className="flex-1 h-1 rounded-full transition-all duration-500"
                style={{ background: s <= step ? "#D4AF37" : "rgba(255,255,255,0.08)" }}
              />
            ))}
          </div>

          {step === 1 ? (
            <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); handleNext(); }}>
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1.5">Full Name</label>
                <input {...register("name")} placeholder="Alex Rivera" className="input" />
                {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name.message}</p>}
              </div>
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1.5">Email</label>
                <input {...register("email")} type="email" placeholder="you@example.com" className="input" />
                {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email.message}</p>}
              </div>
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1.5">Password</label>
                <div className="relative">
                  <input
                    {...register("password")}
                    type={showPassword ? "text" : "password"}
                    placeholder="At least 8 chars, 1 uppercase, 1 number"
                    className="input pr-10 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-secondary"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password.message}</p>}
              </div>
              <motion.button
                type="submit"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="btn-gold w-full flex items-center justify-center gap-2 mt-2"
              >
                Continue <ArrowRight size={16} />
              </motion.button>
            </form>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div className="flex flex-wrap gap-2">
                {STYLE_PREFERENCES.map((style) => {
                  const active = selectedStyles.includes(style);
                  return (
                    <motion.button
                      key={style}
                      type="button"
                      whileHover={{ scale: 1.04 }}
                      whileTap={{ scale: 0.96 }}
                      onClick={() => toggleStyle(style)}
                      className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                        active
                          ? "bg-gold text-void border border-gold"
                          : "border border-border text-text-secondary hover:border-border-strong hover:text-text-primary"
                      }`}
                    >
                      {active && <Check size={12} />}
                      {style}
                    </motion.button>
                  );
                })}
              </div>

              <label className="flex items-start gap-3 cursor-pointer group">
                <input {...register("agreeTerms")} type="checkbox" className="mt-0.5 accent-gold" />
                <span className="text-xs text-text-secondary leading-relaxed">
                  I agree to the{" "}
                  <Link href="/terms" className="text-gold hover:underline">Terms of Service</Link>
                  {" "}and{" "}
                  <Link href="/privacy" className="text-gold hover:underline">Privacy Policy</Link>
                </span>
              </label>
              {errors.agreeTerms && (
                <p className="text-red-400 text-xs">{errors.agreeTerms.message}</p>
              )}

              <div className="flex gap-3">
                <motion.button
                  type="button"
                  onClick={() => setStep(1)}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="btn-ghost flex-1 text-sm"
                >
                  Back
                </motion.button>
                <motion.button
                  type="submit"
                  disabled={isLoading}
                  whileHover={{ scale: isLoading ? 1 : 1.02 }}
                  whileTap={{ scale: isLoading ? 1 : 0.98 }}
                  className="btn-gold flex-1 flex items-center justify-center gap-2"
                >
                  {isLoading ? (
                    <div className="w-4 h-4 border-2 border-void/30 border-t-void rounded-full animate-spin" />
                  ) : (
                    <>Create Account <ArrowRight size={15} /></>
                  )}
                </motion.button>
              </div>
            </form>
          )}

          <p className="text-center text-sm text-text-secondary mt-6">
            Already have an account?{" "}
            <Link href="/login" className="text-gold hover:text-gold-light font-medium transition-colors">
              Sign in
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
