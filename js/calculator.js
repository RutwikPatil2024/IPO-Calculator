// calculator.js
// All IPO investment calculation logic.
// No DOM manipulation here - just pure calculations.

var selectedPriceType = 'upper'; // 'upper' or 'lower'

function setPriceType(type) {
  selectedPriceType = type;
  document.getElementById('btn-upper').className = 'toggle-btn' + (type === 'upper' ? ' active' : '');
  document.getElementById('btn-lower').className = 'toggle-btn' + (type === 'lower' ? ' active' : '');
}

// Determine investor category based on investment amount
function getCategory(totalAmount) {
  // SEBI categories for IPO applications
  if (totalAmount <= 200000) {
    return {
      name: 'Retail Individual Investor (RII)',
      desc: 'Applications up to Rs. 2,00,000. 35% of issue reserved for this category.',
      type: 'retail'
    };
  } else if (totalAmount <= 1000000) {
    return {
      name: 'High Net Worth Individual (HNI)',
      desc: 'Applications above Rs. 2,00,000 up to Rs. 10,00,000. Part of Non-Institutional Investors (NII).',
      type: 'hni'
    };
  } else {
    return {
      name: 'Big HNI / Non-Institutional Investor',
      desc: 'Applications above Rs. 10,00,000. Higher allocation category within NII.',
      type: 'bignii'
    };
  }
}

// Format number in Indian style: 1,50,000
function fmtINR(amount) {
  return 'Rs. ' + amount.toLocaleString('en-IN');
}

// Main calculation function
// Returns a result object with all calculated values
function calculateIPO(ipo, budget, requestedLots, priceType) {
  var range   = parsePriceRange(ipo.priceRange);
  var price   = priceType === 'upper' ? range.upper : range.lower;
  var lotSize = parseInt(ipo.minQty) || 0;

  if (price === 0 || lotSize === 0) {
    return { error: 'IPO price or lot size data is missing.' };
  }

  var pricePerLot = price * lotSize;

  // How many lots can user afford?
  var maxLotsFromBudget = budget > 0 ? Math.floor(budget / pricePerLot) : 0;

  // If user specified lots, use that. Otherwise use budget.
  var lotsToApply;
  if (requestedLots > 0) {
    lotsToApply = requestedLots;
  } else if (budget > 0) {
    lotsToApply = maxLotsFromBudget;
  } else {
    lotsToApply = 1; // default to 1 lot
  }

  if (lotsToApply < 1) lotsToApply = 0;

  var totalShares = lotsToApply * lotSize;
  var totalAmount = lotsToApply * pricePerLot;
  var category    = getCategory(totalAmount);

  // Budget check
  var budgetStatus = null;
  if (budget > 0) {
    var diff = budget - totalAmount;
    if (lotsToApply === 0) {
      budgetStatus = {
        type: 'short',
        msg: 'Your budget of ' + fmtINR(budget) + ' is less than 1 lot (' + fmtINR(pricePerLot) + '). You need at least ' + fmtINR(pricePerLot - budget) + ' more.'
      };
    } else if (diff >= pricePerLot) {
      budgetStatus = {
        type: 'surplus',
        msg: 'You can apply for ' + lotsToApply + ' lot' + (lotsToApply > 1 ? 's' : '') + '. Remaining budget after application: ' + fmtINR(diff) + '.'
      };
    } else {
      budgetStatus = {
        type: 'ok',
        msg: 'Budget is sufficient for ' + lotsToApply + ' lot' + (lotsToApply > 1 ? 's' : '') + '. Remaining: ' + fmtINR(diff) + '.'
      };
    }
  }

  // Generate lot options (1 to 6 lots)
  var lotOptions = [];
  for (var i = 1; i <= 6; i++) {
    var optAmount = i * pricePerLot;
    lotOptions.push({
      lots:      i,
      shares:    i * lotSize,
      amount:    optAmount,
      amountFmt: fmtINR(optAmount),
      category:  getCategory(optAmount).type,
      withinBudget: budget > 0 ? (optAmount <= budget) : true
    });
  }

  return {
    error:        null,
    ipo:          ipo,
    price:        price,
    priceType:    priceType,
    lotSize:      lotSize,
    pricePerLot:  pricePerLot,
    lotsToApply:  lotsToApply,
    totalShares:  totalShares,
    totalAmount:  totalAmount,
    totalAmountFmt: fmtINR(totalAmount),
    category:     category,
    budgetStatus: budgetStatus,
    lotOptions:   lotOptions,
    maxLotsFromBudget: maxLotsFromBudget
  };
}
