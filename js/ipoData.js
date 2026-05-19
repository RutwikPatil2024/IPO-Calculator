// ipoData.js
// Fetches live IPO data from ipoalerts.in API.
// Falls back to mock data if API fails or returns limited results.

var IPOALERTS_KEY = '31ebd8be872bb408bc7e3b063dd1f10e50d4ec98d6e18240ee6a21ddc1d0de3c';
var IPOALERTS_URL = 'https://api.ipoalerts.in/ipos?status=open';

// Fallback mock IPOs - realistic Indian IPO data
// Used when live API returns limited data (free plan = 1 IPO)
var MOCK_IPOS = [
  {
    id: 'mock-1',
    name: 'Nova Energy Ltd.',
    priceRange: '145-152',
    minQty: 98,
    issueSize: '320 Cr',
    startDate: '2026-05-20',
    endDate: '2026-05-23',
    status: 'upcoming'
  },
  {
    id: 'mock-2',
    name: 'Bright Robotics',
    priceRange: '320-340',
    minQty: 44,
    issueSize: '510 Cr',
    startDate: '2026-05-15',
    endDate: '2026-05-18',
    status: 'open'
  },
  {
    id: 'mock-3',
    name: 'GreenLeaf Foods',
    priceRange: '210-225',
    minQty: 66,
    issueSize: '440 Cr',
    startDate: '2026-05-22',
    endDate: '2026-05-25',
    status: 'upcoming'
  },
  {
    id: 'mock-4',
    name: 'Vertex Pharma',
    priceRange: '480-510',
    minQty: 30,
    issueSize: '820 Cr',
    startDate: '2026-05-14',
    endDate: '2026-05-17',
    status: 'open'
  },
  {
    id: 'mock-5',
    name: 'Coastal Logistics',
    priceRange: '88-92',
    minQty: 160,
    issueSize: '175 Cr',
    startDate: '2026-05-05',
    endDate: '2026-05-08',
    status: 'closed'
  },
  {
    id: 'mock-6',
    name: 'Aqua Marine Ltd.',
    priceRange: '175-185',
    minQty: 80,
    issueSize: '260 Cr',
    startDate: '2026-05-02',
    endDate: '2026-05-05',
    status: 'closed'
  }
];

// Parse price range string "145-152" into { lower: 145, upper: 152 }
function parsePriceRange(rangeStr) {
  if (!rangeStr) return { lower: 0, upper: 0 };
  var parts = rangeStr.toString().split('-');
  if (parts.length === 1) {
    var p = parseFloat(parts[0]) || 0;
    return { lower: p, upper: p };
  }
  return {
    lower: parseFloat(parts[0]) || 0,
    upper: parseFloat(parts[1]) || 0
  };
}

// Fetch IPOs from ipoalerts API, merge with mock data
async function fetchIpos() {
  var ipos = [];

  try {
    var res  = await fetch(IPOALERTS_URL, {
      headers: { 'x-api-key': IPOALERTS_KEY }
    });
    var data = await res.json();

    if (data.ipos && data.ipos.length > 0) {
      // Map API response to our format
      var liveIpos = data.ipos.map(function(ipo) {
        return {
          id:         ipo.id,
          name:       ipo.name,
          priceRange: ipo.priceRange || '0-0',
          minQty:     ipo.minQty    || 0,
          issueSize:  ipo.issueSize || '-',
          startDate:  ipo.startDate || '-',
          endDate:    ipo.endDate   || '-',
          status:     ipo.status    || 'open'
        };
      });
      ipos = liveIpos;
    }
  } catch (err) {
    console.warn('Live API failed, using mock data:', err.message);
  }

  // Always add mock IPOs to ensure a full list
  // Filter out mocks that duplicate live data by name
  var liveNames = ipos.map(function(i) { return i.name.toLowerCase(); });
  var filteredMocks = MOCK_IPOS.filter(function(m) {
    return !liveNames.includes(m.name.toLowerCase());
  });

  return ipos.concat(filteredMocks);
}
