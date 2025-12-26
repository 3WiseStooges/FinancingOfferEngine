const express = require("express");
const cors = require("cors");
const { evaluateOffers } = require("./quoteEngine");

const app = express();
const PORT = 3001;

// Middleware to parse JSON and enable CORS
app.use(cors());
app.use(express.json());

app.post("/quote", (req, res) => {
  const { amount, creditBand, state, procedure } = req.body || {};

  // Basic validation
  if (typeof amount !== "number" || amount <= 0) {
    return res.status(400).json({ error: "amount must be a positive number" });
  }
  const validBands = ["A", "B", "C", "D"];
  if (!validBands.includes(creditBand)) {
    return res.status(400).json({ error: "creditBand must be one of A, B, C, D" });
  }
  if (typeof state !== "string" || state.length !== 2) {
    return res.status(400).json({ error: "state must be a 2-letter code" });
  }
  if (typeof procedure !== "string" || procedure.trim().length === 0) {
    return res.status(400).json({ error: "procedure must be a non-empty string" });
  }

  try {
    const offers = evaluateOffers({
      amount,
      creditBand,
      state: state.toUpperCase(),
      procedure: procedure.toLowerCase()
    });

    return res.json({ offers });
  } catch (err) {
    console.error("Error evaluating offers", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

app.listen(PORT, () => {
  console.log(`Backend listening on http://localhost:${PORT}`);
});
