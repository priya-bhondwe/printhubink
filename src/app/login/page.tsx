"use client";

import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Layers3, ArrowRight } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const supabase = createClient();

      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setError(error.message);
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .single();

      if (profileError) {
        console.error("Profile error:", profileError);
        setError(profileError.message);
        return;
      }

      router.replace(profile.role === "admin" ? "/admin" : "/dashboard");

      router.refresh();
    } catch (err) {
      console.error("Login error:", err);

      setError(err instanceof Error ? err.message : "Unexpected login error.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f5f4ef] flex items-center justify-center p-6 text-[#182820]">
      <div className="w-full max-w-md">
        <Link href="/" className="flex items-center gap-2 mb-10">
          <Layers3 className="text-[#285943]" />
          <span className="text-2xl font-bold tracking-tight">printforge.</span>
        </Link>

        <div className="bg-white rounded-2xl border border-gray-200 p-8 shadow-sm">
          <span className="text-xs font-semibold tracking-widest text-green-700">
            YOUR PRINT STUDIO
          </span>

          <h1 className="text-3xl font-bold mt-3">Welcome back</h1>

          <p className="text-gray-500 text-sm mt-2 mb-7">
            Sign in to manage your designs and orders.
          </p>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label htmlFor="email" className="text-sm font-medium">
                Email address
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full border border-gray-300 rounded-lg p-3 mt-2 outline-none focus:ring-2 focus:ring-green-700"
              />
            </div>

            <div>
              <label htmlFor="password" className="text-sm font-medium">
                Password
              </label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full border border-gray-300 rounded-lg p-3 mt-2 outline-none focus:ring-2 focus:ring-green-700"
              />
            </div>

            {error && (
              <p
                role="alert"
                className="bg-red-50 text-red-700 p-3 rounded-lg text-sm"
              >
                {error}
              </p>
            )}

            <button
              disabled={loading}
              className="w-full bg-[#285943] hover:bg-[#1d4231] text-white rounded-lg py-3 flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
            >
              {loading ? "Signing in..." : "Sign in"}
              <ArrowRight size={18} />
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-6">
            New to PrintHubInk?{" "}
            <Link href="/signup" className="font-semibold text-green-800">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
