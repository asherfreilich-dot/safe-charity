"use client";

import { useState } from "react";

type AdminData = {
  totalGuesses: number;
  totalWinners: number;
  totalRaised: number;
  jackpot: {
    currentAmount: number;
    baseAmount: number;
    growthPerDonation: number;
  };
  recentGuesses: {
    id: number;
    code: string;
    isWinner: boolean;
    createdAt: string;
    sessionId: string | null;
  }[];
};

export default function AdminPage() {
  const [keyInput, setKeyInput] = useState("");
  const [adminData, setAdminData] = useState<AdminData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    setAdminData(null);

    try {
      const res = await fetch("/api/admin-data", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ key: keyInput }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to load admin data.");
      } else {
        setAdminData(data);
      }
    } catch (err) {
      console.error(err);
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  // If not yet authorized, or error, show the key form
  if (!adminData) {
    return (
      <main className="min-h-screen bg-gray-100 p-8 flex items-center justify-center">
        <div className="bg-white p-6 rounded shadow max-w-md w-full">
          <h1 className="text-2xl font-bold mb-4 text-center">
            Admin Access
          </h1>
          <p className="mb-4 text-sm text-gray-700 text-center">
            Enter the admin key to view game stats.
          </p>
          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="password"
              placeholder="Admin key"
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              className="border rounded w-full p-2"
              disabled={loading}
            />
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded w-full disabled:opacity-50"
              disabled={loading || !keyInput}
            >
              {loading ? "Checking..." : "Enter Admin Area"}
            </button>
          </form>
          {error && (
            <p className="text-red-600 text-sm mt-3 text-center">{error}</p>
          )}
          <p className="text-xs text-gray-500 mt-4 text-center">
            In a real production system, this would be protected with proper
            authentication and login.
          </p>
        </div>
      </main>
    );
  }

  // If we have adminData, show the dashboard
  const { totalGuesses, totalWinners, totalRaised, jackpot, recentGuesses } =
    adminData;

  return (
    <main className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <h1 className="text-3xl font-bold">Admin – Game Overview</h1>

        {/* Top stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white p-4 rounded-lg shadow">
            <h2 className="font-semibold mb-2">Total Guesses</h2>
            <p className="text-2xl">{totalGuesses}</p>
          </div>
          <div className="bg-white p-4 rounded-lg shadow">
            <h2 className="font-semibold mb-2">Total Winners</h2>
            <p className="text-2xl">{totalWinners}</p>
          </div>
          <div className="bg-white p-4 rounded-lg shadow">
            <h2 className="font-semibold mb-2">Total Raised (test mode)</h2>
            <p className="text-2xl">${totalRaised.toFixed(2)}</p>
            <p className="text-xs text-gray-500 mt-1">
              Calculated as total guesses × $20.
            </p>
          </div>
        </div>

        {/* Jackpot info */}
        <div className="bg-white p-4 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-2">Jackpot Status</h2>
          <p className="mb-1">
            <span className="font-semibold">Current jackpot:</span>{" "}
            ${jackpot.currentAmount.toFixed(2)}
          </p>
          <p className="mb-1">
            <span className="font-semibold">Base amount:</span>{" "}
            ${jackpot.baseAmount.toFixed(2)}
          </p>
          <p className="mb-1">
            <span className="font-semibold">Growth per paid guess:</span>{" "}
            ${jackpot.growthPerDonation.toFixed(2)}
          </p>
          <p className="text-xs text-gray-500 mt-2">
            This is all in test mode for now. In production, you&apos;d also
            reconcile this against Stripe transaction data.
          </p>
        </div>

        {/* Recent guesses */}
        <div className="bg-white p-4 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Most Recent Guesses</h2>
          {recentGuesses.length === 0 ? (
            <p>No guesses yet.</p>
          ) : (
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="bg-gray-50">
                  <th className="border px-3 py-2 text-left">Code</th>
                  <th className="border px-3 py-2 text-left">Winner?</th>
                  <th className="border px-3 py-2 text-left">When</th>
                  <th className="border px-3 py-2 text-left">Session ID</th>
                </tr>
              </thead>
              <tbody>
                {recentGuesses.map((g) => (
                  <tr key={g.id}>
                    <td className="border px-3 py-2 font-mono">{g.code}</td>
                    <td className="border px-3 py-2">
                      {g.isWinner ? "✅ Yes" : "❌ No"}
                    </td>
                    <td className="border px-3 py-2">
                      {new Date(g.createdAt).toLocaleString()}
                    </td>
                    <td className="border px-3 py-2 text-xs font-mono">
                      {g.sessionId ?? "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </main>
  );
}
