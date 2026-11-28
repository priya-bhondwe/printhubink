"use client";

import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Layers3, ArrowRight } from "lucide-react";

export default function SignupPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleSignup = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const supabase = createClient();

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: name.trim(),
          },
        },
      });

      if (error) throw error;

      if (data.session) {
        router.replace("/dashboard");
        router.refresh();
      } else {
        setMessage("Check your email to confirm your account.");
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Signup failed."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <main className="min-h-screen bg-[#f5f4ef] flex items-center justify-center p-6 text-[#182820]">
      <div className="w-full max-w-md">

        <Link href="/" className="flex items-center gap-2 mb-10">
          <Layers3 className="text-[#285943]" />
          <span className="text-2xl font-bold tracking-tight">
            printforge.
          </span>
        </Link>

        <div className="bg-white rounded-2xl border border-gray-200 p-8 shadow-sm">
          <span className="text-xs font-semibold tracking-widest text-green-700">
            START CREATING
          </span>

          <h1 className="text-3xl font-bold mt-3">
            Create an account
          </h1>

          <p className="text-gray-500 text-sm mt-2 mb-7">
            Design, print and manage your orders in one place.
          </p>

          <form onSubmit={handleSignup} className="space-y-5">

            <div>
              <label htmlFor="name" className="text-sm font-medium">
                Full name
              </label>
              <input
                id="name"
                type="text"
                autoComplete="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                className="w-full border border-gray-300 rounded-lg p-3 mt-2 outline-none focus:ring-2 focus:ring-green-700"
              />
            </div>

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
                autoComplete="new-password"
                minLength={8}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="w-full border border-gray-300 rounded-lg p-3 mt-2 outline-none focus:ring-2 focus:ring-green-700"
              />
            </div>

            {error && (
              <p role="alert" className="bg-red-50 text-red-700 p-3 rounded-lg text-sm">
                {error}
              </p>
            )}

            {message && (
              <p role="status" className="bg-green-50 text-green-700 p-3 rounded-lg text-sm">
                {message}
              </p>
            )}

            <button
              disabled={loading}
              className="w-full bg-[#285943] hover:bg-[#1d4231] text-white rounded-lg py-3 flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
            >
              {loading ? "Creating account..." : "Create account"}
              <ArrowRight size={18} />
            </button>

          </form>

          <p className="text-center text-sm text-gray-500 mt-6">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-green-800">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </main>
    </>
  );
}