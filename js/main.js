// main.js
// Controls the IPO Calculator page.
// Loads IPOs into the dropdown, handles user input, renders results.

var allIpos      = [];
var selectedIpo  = null;

// ---- Page load ----
window.addEventListener('load', function() {
  loadIpoDropdown();
});

// Load IPOs into the select dropdown
async function loadIpoDropdown() {
  var select = document.getElementById('ipo-select');
  var status = document.getElementById('ipo-status');

  select.innerHTML = '<option value="">Loading IPOs...</option>';
  status.textContent = '';

  try {
    allIpos = await fetchIpos();

    select.innerHTML = '<option value="">-- Select an IPO --</option>';

    allIpos.forEach(function(ipo, idx) {
      var opt = document.createElement('option');
      opt.value = idx;
      opt.textContent = ipo.name + ' (' + ipo.status + ')';
      select.appendChild(opt);
    });

    // Count live vs mock
    var liveCount = allIpos.filter(function(i) { return !i.id.toString().startsWith('mock'); }).length;
    if (liveCount > 0) {
      status.textContent = liveCount + ' live IPO(s) loaded from API.';
      status.style.color = '#1f7a3b';
    } else {
      status.textContent = 'Showing sample IPOs.';
      status.style.color = '#888';
    }

  } catch (err) {
    select.innerHTML = '<option value="">-- Failed to load --</option>';
    status.textContent = 'Could not load IPOs.';
    status.style.color = '#b00020';
  }

  // Listen for IPO selection
  select.addEventListener('change', function() {
    var idx = parseInt(this.value);
    if (isNaN(idx)) {
      selectedIpo = null;
      document.getElementById('ipo-info').style.display = 'none';
      return;
    }
    selectedIpo = allIpos[idx];
    showIpoInfo(selectedIpo);
  });
}

// Show IPO details below the dropdown
function showIpoInfo(ipo) {
  var range = parsePriceRange(ipo.priceRange);
  document.getElementById('info-price').textContent =
    range.lower === range.upper
      ? 'Rs. ' + range.upper
      : 'Rs. ' + range.lower + ' - Rs. ' + range.upper;
  document.getElementById('info-lot').textContent   = ipo.minQty + ' shares';
  document.getElementById('info-open').textContent  = ipo.startDate || '-';
  document.getElementById('info-close').textContent = ipo.endDate   || '-';
  document.getElementById('info-size').textContent  = ipo.issueSize || '-';
  document.getElementById('ipo-info').style.display = 'block';
}

// ---- Main calculate ----
function calculate() {
  if (!selectedIpo) {
    alert('Please select an IPO first.');
    return;
  }

  var budget        = parseFloat(document.getElementById('budget-input').value) || 0;
  var requestedLots = parseInt(document.getElementById('lots-input').value)     || 0;

  if (budget === 0 && requestedLots === 0) {
    alert('Please enter your budget or number of lots.');
    return;
  }

  var result = calculateIPO(selectedIpo, budget, requestedLots, selectedPriceType);

  if (result.error) {
    alert(result.error);
    return;
  }

  renderResult(result);
}

// ---- Render result ----
function renderResult(r) {
  // Show result panel
  document.getElementById('result-placeholder').style.display = 'none';
  document.getElementById('result-content').style.display     = 'block';

  // Header
  document.getElementById('result-company').textContent = r.ipo.name;
  var badge = document.getElementById('result-status');
  badge.textContent = r.ipo.status;
  badge.className   = 'status-badge badge-' + r.ipo.status;

  // Big amount
  document.getElementById('result-amount').textContent = r.lotsToApply > 0
    ? r.totalAmountFmt
    : 'Rs. 0';

  // Breakdown
  document.getElementById('res-lots').textContent     = r.lotsToApply + ' lot' + (r.lotsToApply !== 1 ? 's' : '');
  document.getElementById('res-lot-size').textContent = r.lotSize + ' shares';
  document.getElementById('res-shares').textContent   = r.totalShares + ' shares';
  document.getElementById('res-price').textContent    = 'Rs. ' + r.price.toLocaleString('en-IN')
    + ' (' + (r.priceType === 'upper' ? 'upper band' : 'lower band') + ')';
  document.getElementById('res-total').textContent    = r.totalAmountFmt;

  // Category
  document.getElementById('category-value').textContent = r.category.name;
  document.getElementById('category-desc').textContent  = r.category.desc;

  // Budget check
  var budgetBox = document.getElementById('budget-check');
  if (r.budgetStatus) {
    budgetBox.style.display = 'block';
    var inner = document.getElementById('budget-check-inner');
    inner.textContent  = r.budgetStatus.msg;
    inner.className    = 'budget-check-inner budget-' + r.budgetStatus.type;
  } else {
    budgetBox.style.display = 'none';
  }

  // Lot options grid
  var grid = document.getElementById('lot-grid');
  grid.innerHTML = '';
  r.lotOptions.forEach(function(opt) {
    var div = document.createElement('div');
    div.className = 'lot-option' + (opt.lots === r.lotsToApply ? ' selected' : '');
    div.innerHTML =
      '<span class="lot-opt-label">Lots</span>' +
      '<span class="lot-opt-lots">' + opt.lots + '</span>' +
      '<span class="lot-opt-amount">' + opt.amountFmt + '</span>';

    // Clicking a lot option updates the calculation
    div.addEventListener('click', function() {
      document.getElementById('lots-input').value = opt.lots;
      calculate();
    });

    grid.appendChild(div);
  });
}
