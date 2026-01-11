export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-gray-100 p-8">
      <div className="bg-white shadow-md rounded-lg p-8 max-w-xl text-center">
        <h1 className="text-3xl font-bold mb-4">
          Crack the Safe — Win $20,000 💰
        </h1>

        <p className="mb-4">
          Your $20 contribution supports our charity. Each contribution gives
          you one guess at the secret 7-digit safe code. Guess the code
          correctly and you win the $20,000 prize!
        </p>

        <p className="font-semibold mb-6">
          Ready to play and support a great cause?
        </p>

        <a
  href="/guess"
  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg"
>
  Donate & Guess
</a>

      </div>
    </main>
  );
}
