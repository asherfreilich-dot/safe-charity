"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import SafeJackpot from "@/components/SafeJackpot";

export default function Home() {
  const [email, setEmail] = useState("");
  const [loadingDonate, setLoadingDonate] = useState(false);
  const [error, setError] = useState("");

  const [jackpot, setJackpot] = useState<number | null>(null);
  const [jackpotError, setJackpotError] = useState("");

  // Fetch jackpot info when page loads
  useEffect(() => {
    async function loadJackpot() {
      try {
        const res = await fetch("/api/jackpot");
        const data = await res.json();

        if (!res.ok) {
          setJackpotError(data.error || "Failed to load jackpot.");
        } else {
          setJackpot(data.currentAmount);
        }
      } catch (err) {
        console.error(err);
        setJackpotError("Network error loading jackpot.");
      }
    }

    loadJackpot();
  }, []);

  async function handleDonate() {
    setError("");

    if (!email || !email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }

    setLoadingDonate(true);

    try {
      const res = await fetch("/api/create-checkout-session", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Something went wrong.");
      } else if (data.url) {
        window.location.href = data.url;
      } else {
        setError("No checkout URL received.");
      }
    } catch (err) {
      console.error(err);
      setError("Network error. Please try again.");
    } finally {
      setLoadingDonate(false);
    }
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-gray-100 p-8">
      <div className="bg-white shadow-md rounded-lg p-8 max-w-xl text-center">
        <h1 className="text-3xl font-bold mb-4">
          Crack the Safe — Win the Jackpot 💰
        </h1>
        <Image
  src="/safe.png"
  alt="Cartoon safe bursting with money"
  width={400}
  height={300}
/>


        {/* Jackpot display */}
        {jackpot !== null && (
          <>
            <SafeJackpot jackpot={jackpot} className="my-6" />
            <p className="text-2xl font-semibold mb-4">
              Current jackpot: ${jackpot.toFixed(2)}
            </p>
          </>
        )}

        {jackpot === null && jackpotError && (
          <p className="text-red-600 mb-4">{jackpotError}</p>
        )}

        {jackpot === null && !jackpotError && (
          <p className="mb-4">Loading current jackpot…</p>
        )}

        <p className="mb-4">
          Your $20 contribution supports our charity. Each contribution gives
          you one guess at the secret 7-digit safe code. Guess the code correctly
          and you win the current jackpot!
        </p>

        <p className="font-semibold mb-6">
          70% of every $20 donation goes into growing the jackpot.
        </p>

        <div className="flex flex-col items-center gap-3 mb-4">
          <input
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="border p-2 rounded w-full max-w-sm"
            disabled={loadingDonate}
          />

          <button
            onClick={handleDonate}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg disabled:opacity-50"
            disabled={loadingDonate}
          >
            {loadingDonate
              ? "Redirecting to Stripe…"
              : "Donate $20 & Get a Guess"}
          </button>
        </div>

        {error && <p className="text-red-600 mt-2">{error}</p>}

        <p className="text-sm text-gray-600 mt-4">
          You&apos;ll be taken to a secure Stripe checkout page in test mode.
        </p>
      </div>
    </main>
  );
}
