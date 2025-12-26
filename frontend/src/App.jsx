import { useState } from "react";

const BACKEND_URL = "http://localhost:3001/quote";

function App() {
  const [amount, setAmount] = useState("");
  const [creditBand, setCreditBand] = useState("A");
  const [state, setState] = useState("TX");
  const [procedure, setProcedure] = useState("general");

  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setOffers([]);
    setLoading(true);

    const amountNumber = Number(amount);
    if (isNaN(amountNumber) || amountNumber <= 0) {
      setError("Amount must be a positive number.");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(BACKEND_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: amountNumber,
          creditBand,
          state,
          procedure
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        setError(errorData.error || "Something went wrong.");
        setLoading(false);
        return;
      }

      const data = await response.json();
      setOffers(data.offers || []);
    } catch (err) {
      console.error(err);
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ maxWidth: "800px", margin: "0 auto", padding: "1rem", fontFamily: "sans-serif" }}>
      <h1>Financing Offer Engine</h1>
      <p>Enter details to see financing offers from different lenders.</p>

      <form onSubmit={handleSubmit} style={{ marginBottom: "1.5rem", padding: "1rem", border: "1px solid #ccc", borderRadius: "4px" }}>
        <div style={{ marginBottom: "0.75rem" }}>
          <label>
            Loan amount (USD):{" "}
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="e.g. 12000"
            />
          </label>
        </div>

        <div style={{ marginBottom: "0.75rem" }}>
          <label>
            Credit band:{" "}
            <select value={creditBand} onChange={(e) => setCreditBand(e.target.value)}>
              <option value="A">A</option>
              <option value="B">B</option>
              <option value="C">C</option>
              <option value="D">D</option>
            </select>
          </label>
        </div>

        <div style={{ marginBottom: "0.75rem" }}>
          <label>
            State (2 letters):{" "}
            <input
              type="text"
              value={state}
              onChange={(e) => setState(e.target.value.toUpperCase())}
              maxLength={2}
            />
          </label>
        </div>

        <div style={{ marginBottom: "0.75rem" }}>
          <label>
            Procedure:{" "}
            <select value={procedure} onChange={(e) => setProcedure(e.target.value)}>
              <option value="general">General</option>
              <option value="implants">Implants</option>
              <option value="ortho">Ortho</option>
            </select>
          </label>
        </div>

        <button type="submit" disabled={loading}>
          {loading ? "Fetching offers..." : "Get offers"}
        </button>
      </form>

      {error && (
        <div style={{ marginBottom: "1rem", color: "red" }}>
          {error}
        </div>
      )}

      <h2>Offers</h2>
      {offers.length === 0 && !loading && !error && (
        <p>No offers yet. Submit the form above.</p>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
        {offers.map((offer) => (
          <div
            key={offer.lender}
            style={{
              border: "1px solid #ccc",
              borderRadius: "4px",
              padding: "0.75rem",
              backgroundColor: offer.approved ? "#e6ffed" : "#ffe6e6"
            }}
          >
            <h3>{offer.lender}</h3>
            <p>Status: <strong>{offer.approved ? "Approved" : "Declined"}</strong></p>
            {offer.approved && (
              <>
                <p>APR: {offer.apr}%</p>
                <p>Term: {offer.termMonths} months</p>
                <p>Estimated monthly payment: ${offer.monthlyPayment}</p>
              </>
            )}
            <p>
              Reason codes:{" "}
              {offer.reasonCodes && offer.reasonCodes.length > 0
                ? offer.reasonCodes.join(", ")
                : "None"}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
