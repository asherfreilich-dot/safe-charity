"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
const isDev = process.env.NODE_ENV === "development";

export default function GuessPage() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");

  const [guess, setGuess] = useState("");
  const [message, setMessage] = useState("");
  const [loadingGuess, setLoadingGuess] = useState(false);

  const [sessionStatus, setSessionStatus] = useState<
    "unknown" | "checking" | "paid" | "unpaid" | "error"
  >("unknown");
  const [sessionInfo, setSessionInfo] = useState<string>("");

  // Email from the Stripe session (for reusing in "donate again")
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [loadingDonateAgain, setLoadingDonateAgain] = useState(false);
  const [donateAgainError, setDonateAgainError] = useState("");

  // Whether to show the "Donate again" CTA
  const [showDonateAgain, setShowDonateAgain] = useState(false);

  // Check Stripe session when page loads (if we have a session_id)
  useEffect(() => {
    async function verify() {
      if (!sessionId) {
        setSessionStatus("unpaid");
        setSessionInfo(
          "No payment session detected. In the final version, you would arrive here after donating."
        );
        return;
      }
      setSessionStatus("checking");
      try {
        const res = await fetch("/api/verify-session", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ sessionId }),
        });
        const data = await res.json();
        if (!res.ok) {
          setSessionStatus("error");
          setSessionInfo(data.error || "Failed to verify payment session.");
        } else {
          if (data.payment_status === "paid") {
            setSessionStatus("paid");
            setSessionInfo(
              `Payment verified. Amount: ${(data.amount_total / 100).toFixed(
                2
              )} ${data.currency?.toUpperCase() || ""}`
            );
            if (data.email) {
              setUserEmail(data.email as string);
            }
          } else {
            setSessionStatus("unpaid");
            setSessionInfo(
              `Session found but not paid yet (status: ${data.payment_status}).`
            );
          }
        }
      } catch (e) {
        console.error(e);
        setSessionStatus("error");
        setSessionInfo("Network error verifying payment session.");
      }
    }

    verify();
  }, [sessionId]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!/^\d{7}$/.test(guess)) {
      setMessage("Please enter exactly 7 digits (numbers only).");
      return;
    }

    if (!sessionId) {
      setMessage(
        "You need to complete the $20 checkout (with a valid session) before submitting a guess."
      );
      return;
    }

    setLoadingGuess(true);
    setMessage("");
    setDonateAgainError("");
    setShowDonateAgain(false);

    try {
      const res = await fetch("/api/guess", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ code: guess, sessionId }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.error === "This payment has already been used for a guess.") {
          // Payment already used: tell user and offer "donate again"
          setMessage(
            "This payment has already been used for a guess. To guess again, you’ll need to make another $20 donation."
          );
          setShowDonateAgain(true);
        } else {
          setMessage(data.error || "Something went wrong.");
        }
      } else {
        // Successful guess (either winning or not)
        setMessage(data.message);

        // If not a winner, offer to donate again for another guess
        if (data.isWinner === false) {
          setShowDonateAgain(true);
        } else {
          setShowDonateAgain(false);
        }
      }
    } catch (err) {
      console.error(err);
      setMessage("Network error. Please try again.");
    } finally {
      setLoadingGuess(false);
    }
  }

  async function handleDonateAgain() {
    setDonateAgainError("");

    if (!userEmail) {
      setDonateAgainError(
        "We couldn’t detect your email from the last payment. Please start a new donation from the homepage."
      );
      return;
    }

    setLoadingDonateAgain(true);
    try {
      const res = await fetch("/api/create-checkout-session", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: userEmail }),
      });

      const data = await res.json();

      if (!res.ok) {
        setDonateAgainError(data.error || "Failed to start a new checkout.");
      } else if (data.url) {
        // Go straight to Stripe checkout with email pre-filled
        window.location.href = data.url;
      } else {
        setDonateAgainError("No checkout URL received.");
      }
    } catch (err) {
      console.error(err);
      setDonateAgainError("Network error starting new checkout.");
    } finally {
      setLoadingDonateAgain(false);
    }
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-gray-100 p-8">
      <div className="bg-white shadow-md rounded-lg p-8 max-w-xl text-center">
        <h1 className="text-2xl font-bold mb-4">
          Enter Your 7-Digit Guess 🔐
        </h1>

        {/* Debug info box */}
        {isDev && (<div className="mb-4 text-xs text-left bg-gray-50 p-3 rounded border">
          <p>
            <strong>Debug:</strong>
          </p>
          <p>sessionId: {sessionId ?? "none"}</p>
          <p>sessionStatus: {sessionStatus}</p>
          <p>sessionInfo: {sessionInfo || "(none yet)"} </p>
          <p>userEmail: {userEmail ?? "none"}</p>
        </div>
        )}

        {sessionStatus !== "unknown" && (
          <div className="mb-4 text-sm">
            {sessionStatus === "checking" && (
              <p>Checking your payment session…</p>
            )}
            {sessionStatus === "paid" && (
              <p className="text-green-700 font-semibold">✅ {sessionInfo}</p>
            )}
            {sessionStatus === "unpaid" && (
              <p className="text-orange-700">⚠ {sessionInfo}</p>
            )}
            {sessionStatus === "error" && (
              <p className="text-red-700">⚠ {sessionInfo}</p>
            )}
          </div>
        )}

        {sessionStatus === "unpaid" && (
          <p className="text-orange-700 mb-4">
            You’ll be able to guess after completing your $20 donation.
          </p>
        )}

        {sessionStatus === "error" && (
          <p className="text-red-700 mb-4">
            We couldn’t verify your payment session. If this keeps happening,
            please try donating again.
          </p>
        )}

        {!sessionId && (
          <p className="text-gray-700 mb-4">
            You arrived here without a payment session. Please make a donation
            on the homepage to get your guess.
          </p>
        )}

        <p className="mb-6">
          This is where you’ll enter the code after donating.
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col items-center">
          <input
            type="text"
            maxLength={7}
            value={guess}
            onChange={(e) => setGuess(e.target.value)}
            placeholder="1234567"
            className="border p-2 rounded mb-4 text-center tracking-[0.3em]"
            disabled={loadingGuess || sessionStatus !== "paid"}
          />

          <button
            type="submit"
            className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded disabled:opacity-50"
            disabled={loadingGuess || sessionStatus !== "paid"}
          >
            {loadingGuess
              ? "Checking..."
              : sessionStatus === "paid"
              ? "Submit Guess"
              : "Waiting for Payment..."}
          </button>
        </form>

        {message && (
          <div className="mt-4">
            <p className="font-medium mb-3">{message}</p>

            {showDonateAgain && (
              <div className="flex flex-col items-center gap-2">
                <button
                  onClick={handleDonateAgain}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded disabled:opacity-50"
                  disabled={loadingDonateAgain}
                >
                  {loadingDonateAgain
                    ? "Preparing your next checkout…"
                    : "Donate Again & Get Another Guess"}
                </button>
                {donateAgainError && (
                  <p className="text-red-600 text-sm">{donateAgainError}</p>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
