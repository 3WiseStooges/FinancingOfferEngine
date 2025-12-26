const fs = require("fs");
const path = require("path");

// Load lenders from lenders.json once
const lendersPath = path.join(__dirname, "lenders.json");
const lendersRaw = fs.readFileSync(lendersPath, "utf8");
const lendersData = JSON.parse(lendersRaw);
const lenders = lendersData.lenders || [];

// Monthly payment calculator
function calculateMonthlyPayment(amount, aprPercent, termMonths) {
  const monthlyRate = aprPercent / 100 / 12;
  if (monthlyRate === 0) {
    return amount / termMonths;
  }
  const numerator = amount * monthlyRate;
  const denominator = 1 - Math.pow(1 + monthlyRate, -termMonths);
  return numerator / denominator;
}

// Lender evaluation
function evaluateLender(lender, request) {
  const { amount, creditBand, state, procedure } = request;
  const declineReasonCodes = [];

  for (const rule of lender.rules) {
    if (rule.type === "maxAmount") {
      if (amount > rule.value) {
        declineReasonCodes.push(rule.reasonCode);
      }
    } else if (rule.type === "allowedCreditBands") {
      if (!rule.value.includes(creditBand)) {
        declineReasonCodes.push(rule.reasonCode);
      }
    } else if (rule.type === "allowedStates") {
      if (!rule.value.includes(state)) {
        declineReasonCodes.push(rule.reasonCode);
      }
    } else if (rule.type === "disallowedProcedures") {
      if (rule.value.includes(procedure)) {
        declineReasonCodes.push(rule.reasonCode);
      }
    }
  }

  if (declineReasonCodes.length > 0) {
    return {
      lender: lender.name,
      approved: false,
      reasonCodes: declineReasonCodes
    };
  }

  // Passed all rules, now check APR for credit band
  const apr = lender.aprByCreditBand[creditBand];
  if (apr === undefined) {
    // Treat missing APR as decline due to credit
    return {
      lender: lender.name,
      approved: false,
      reasonCodes: ["DECLINE_CREDIT"]
    };
  }

  const monthlyPaymentRaw = calculateMonthlyPayment(amount, apr, lender.termMonths);
  const monthlyPayment = Math.round(monthlyPaymentRaw * 100) / 100;

  return {
    lender: lender.name,
    approved: true,
    apr,
    termMonths: lender.termMonths,
    monthlyPayment,
    reasonCodes: lender.successReasonCodes
  };
}

// Main function used by the HTTP endpoint
function evaluateOffers(request) {
  return lenders.map((lender) => evaluateLender(lender, request));
}

module.exports = {
  evaluateOffers
};
