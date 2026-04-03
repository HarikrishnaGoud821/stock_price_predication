export async function getStockQuote(symbol: string) {
  try {
    // Use demo key if no real key is provided
    const token = process.env.NEXT_PUBLIC_FINNHUB_API_KEY || "sandbox_c0e0h2qad3i9f3c0b3cg"; // Finnhub demo key

    // Example fetch
    const res = await fetch(`https://finnhub.io/api/v1/quote?symbol=${symbol}&token=${token}`);
    const data = await res.json();
    return data;
  } catch (error) {
    console.error("Error fetching stock quote:", error);
    throw error;
  }
}