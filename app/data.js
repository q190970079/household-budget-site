// HomeLedger data: one fictional household, one worked month.
// Every figure on the site comes from this file. Nothing is fetched:
// category totals are summed from the transactions below, so the
// dashboard, budgets and reports can never disagree with each other.
// The Rivera household is invented for this example month, November 2026.

var HOUSEHOLD = {
  name: 'The Rivera household',
  members: 'Maya & Tom Rivera, with two children (ages 8 and 11)',
  month: 'November 2026',
  currency: 'USD',
  note: 'A worked example month. Your own entries are kept only in this browser.'
};

var CATEGORIES = [
  { id: 'housing', label: 'Housing', budget: 1850, color: '#1f5c4d' },
  { id: 'groceries', label: 'Groceries', budget: 800, color: '#2e8b6a' },
  { id: 'transport', label: 'Transport', budget: 380, color: '#e8a33d' },
  { id: 'utilities', label: 'Utilities', budget: 300, color: '#5b8dbf' },
  { id: 'dining', label: 'Dining out', budget: 220, color: '#c96f4a' },
  { id: 'kids', label: 'Kids & school', budget: 350, color: '#7a6fb8' },
  { id: 'health', label: 'Health', budget: 200, color: '#4a9e9e' },
  { id: 'entertainment', label: 'Entertainment', budget: 150, color: '#b85c8a' },
  { id: 'clothing', label: 'Clothing', budget: 150, color: '#8a7a5b' },
  { id: 'misc', label: 'Home & misc', budget: 150, color: '#6b7a6b' }
];

// kind: 'income' | 'expense' | 'saving' (a saving is money moved aside,
// shown apart from spending so the month's real outgoings stay honest).
var TRANSACTIONS = [
  { id: 't01', date: '2026-11-01', payee: 'Maya Rivera — salary', category: 'income', amount: 3400, kind: 'income' },
  { id: 't02', date: '2026-11-01', payee: 'Tom Rivera — salary', category: 'income', amount: 2000, kind: 'income' },
  { id: 't03', date: '2026-11-01', payee: 'Automatic transfer to savings', category: 'saving', amount: 800, kind: 'saving' },
  { id: 't04', date: '2026-11-01', payee: 'Maple Court Apartments — rent', category: 'housing', amount: 1650, kind: 'expense' },
  { id: 't05', date: '2026-11-02', payee: 'GreenMart Supermarket', category: 'groceries', amount: 142.60, kind: 'expense' },
  { id: 't06', date: '2026-11-03', payee: 'SafeHome Insurance', category: 'housing', amount: 120, kind: 'expense' },
  { id: 't07', date: '2026-11-04', payee: 'Sunoco Fuel Station', category: 'transport', amount: 58, kind: 'expense' },
  { id: 't08', date: '2026-11-05', payee: 'ClearNet Broadband', category: 'utilities', amount: 65, kind: 'expense' },
  { id: 't09', date: '2026-11-06', payee: 'City Power & Light', category: 'utilities', amount: 118, kind: 'expense' },
  { id: 't10', date: '2026-11-07', payee: 'GreenMart Supermarket', category: 'groceries', amount: 98.40, kind: 'expense' },
  { id: 't11', date: '2026-11-08', payee: 'Noodle House', category: 'dining', amount: 46.50, kind: 'expense' },
  { id: 't12', date: '2026-11-09', payee: 'City Water Works', category: 'utilities', amount: 42, kind: 'expense' },
  { id: 't13', date: '2026-11-10', payee: 'BrightMobile', category: 'utilities', amount: 54, kind: 'expense' },
  { id: 't14', date: '2026-11-11', payee: 'GreenMart Supermarket', category: 'groceries', amount: 165.25, kind: 'expense' },
  { id: 't15', date: '2026-11-12', payee: 'Sunoco Fuel Station', category: 'transport', amount: 52, kind: 'expense' },
  { id: 't16', date: '2026-11-13', payee: 'Riverside School — lunches', category: 'kids', amount: 120, kind: 'expense' },
  { id: 't17', date: '2026-11-14', payee: 'Trattoria Bella', category: 'dining', amount: 62, kind: 'expense' },
  { id: 't18', date: '2026-11-15', payee: 'Maya Rivera — freelance design', category: 'income', amount: 650, kind: 'income' },
  { id: 't19', date: '2026-11-15', payee: 'GreenMart Supermarket', category: 'groceries', amount: 87.90, kind: 'expense' },
  { id: 't20', date: '2026-11-16', payee: 'Thread & Needle Clothing', category: 'clothing', amount: 86, kind: 'expense' },
  { id: 't21', date: '2026-11-17', payee: 'After-School Club', category: 'kids', amount: 95, kind: 'expense' },
  { id: 't22', date: '2026-11-18', payee: 'FixIt Plumbing', category: 'housing', amount: 80, kind: 'expense' },
  { id: 't23', date: '2026-11-19', payee: 'City Transit — monthly passes', category: 'transport', amount: 96, kind: 'expense' },
  { id: 't24', date: '2026-11-20', payee: 'GreenMart Supermarket', category: 'groceries', amount: 124.75, kind: 'expense' },
  { id: 't25', date: '2026-11-21', payee: 'Sunoco Fuel Station', category: 'transport', amount: 61, kind: 'expense' },
  { id: 't26', date: '2026-11-22', payee: 'Burger Barn', category: 'dining', amount: 38.75, kind: 'expense' },
  { id: 't27', date: '2026-11-23', payee: 'Corner Pharmacy', category: 'health', amount: 38, kind: 'expense' },
  { id: 't28', date: '2026-11-24', payee: 'Thread & Needle Clothing', category: 'clothing', amount: 54, kind: 'expense' },
  { id: 't29', date: '2026-11-25', payee: 'GreenMart Supermarket', category: 'groceries', amount: 96.30, kind: 'expense' },
  { id: 't30', date: '2026-11-26', payee: 'BrightSmile Dental', category: 'health', amount: 85, kind: 'expense' },
  { id: 't31', date: '2026-11-27', payee: 'Sunoco Fuel Station', category: 'transport', amount: 47, kind: 'expense' },
  { id: 't32', date: '2026-11-27', payee: 'City Parking', category: 'transport', amount: 36, kind: 'expense' },
  { id: 't33', date: '2026-11-28', payee: 'GreenMart Supermarket', category: 'groceries', amount: 74.80, kind: 'expense' },
  { id: 't34', date: '2026-11-28', payee: 'Page Turner Books', category: 'kids', amount: 42, kind: 'expense' },
  { id: 't35', date: '2026-11-29', payee: 'Pasta Pronto', category: 'dining', amount: 54.25, kind: 'expense' },
  { id: 't36', date: '2026-11-29', payee: 'StreamFlix', category: 'entertainment', amount: 32, kind: 'expense' },
  { id: 't37', date: '2026-11-30', payee: 'Riverside Cinema', category: 'entertainment', amount: 44, kind: 'expense' },
  { id: 't38', date: '2026-11-30', payee: 'Playhouse Toys — board game', category: 'entertainment', amount: 28, kind: 'expense' },
  { id: 't39', date: '2026-11-30', payee: 'Sole Mates Shoes', category: 'kids', amount: 68, kind: 'expense' },
  { id: 't40', date: '2026-11-30', payee: 'Harbor Gym', category: 'health', amount: 45, kind: 'expense' },
  { id: 't41', date: '2026-11-30', payee: 'FixIt Hardware', category: 'misc', amount: 46, kind: 'expense' },
  { id: 't42', date: '2026-11-30', payee: 'Gift Shop — birthday present', category: 'misc', amount: 60, kind: 'expense' },
  { id: 't43', date: '2026-11-30', payee: 'Bank service fee', category: 'misc', amount: 12, kind: 'expense' }
];

// Six months of income, spending (without savings) and savings, for Reports.
var MONTHS = [
  { month: 'Jun 2026', income: 5900, spent: 4280, saved: 750 },
  { month: 'Jul 2026', income: 6050, spent: 4410, saved: 800 },
  { month: 'Aug 2026', income: 5980, spent: 4650, saved: 700 },
  { month: 'Sep 2026', income: 6100, spent: 4390, saved: 850 },
  { month: 'Oct 2026', income: 6050, spent: 4275, saved: 900 },
  { month: 'Nov 2026', income: 6050, spent: 4325.50, saved: 800 }
];

var GOALS = [
  { id: 'emergency', name: 'Emergency fund', target: 12000, saved: 8400, note: 'Six months of essential spending, kept in a separate savings account.' },
  { id: 'holiday', name: 'Family holiday', target: 2500, saved: 1150, note: 'A week by the coast next summer — train fares and a cottage.' },
  { id: 'car', name: 'Next car', target: 9000, saved: 3200, note: 'Replacing the 2014 hatchback when it finally gives up.' },
  { id: 'renovation', name: 'Kitchen renovation', target: 6000, saved: 1800, note: 'New worktops and a dishwasher, planned for next autumn.' }
];

function money(n) {
  return '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function categoryById(id) {
  for (var i = 0; i < CATEGORIES.length; i++) {
    if (CATEGORIES[i].id === id) return CATEGORIES[i];
  }
  return null;
}
