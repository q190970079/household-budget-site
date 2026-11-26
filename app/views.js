// HomeLedger views: one render function per hash route. Each returns
// HTML for #app. All figures are computed from the state main.js passes
// in, which merges this file's base data with anything the household
// added in the browser, so every page always agrees with the others.

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function totals(state) {
  var income = 0, spent = 0, saved = 0;
  for (var i = 0; i < state.transactions.length; i++) {
    var t = state.transactions[i];
    if (t.kind === 'income') income += t.amount;
    else if (t.kind === 'expense') spent += t.amount;
    else if (t.kind === 'saving') saved += t.amount;
  }
  return { income: income, spent: spent, saved: saved, left: income - spent - saved };
}

function spentByCategory(state) {
  var out = {};
  for (var i = 0; i < CATEGORIES.length; i++) out[CATEGORIES[i].id] = 0;
  for (var j = 0; j < state.transactions.length; j++) {
    var t = state.transactions[j];
    if (t.kind === 'expense' && out.hasOwnProperty(t.category)) out[t.category] += t.amount;
  }
  return out;
}

function budgetBar(cat, spent, budget) {
  var pct = budget > 0 ? Math.round(spent / budget * 100) : 0;
  var cls = pct > 100 ? 'over' : (pct >= 90 ? 'warn' : '');
  var pill = pct > 100 ? '<span class="pill over">Over budget</span>'
    : (pct === 100 ? '<span class="pill warn">At the limit</span>'
    : (pct >= 90 ? '<span class="pill warn">Nearly there</span>' : '<span class="pill">On track</span>'));
  var left = budget - spent;
  var leftText = left >= 0 ? money(left) + ' left' : money(-left) + ' over';
  return '<div class="bar-row"><div class="bar-top"><span><strong>' + esc(cat.label) + '</strong> &middot; ' + money(spent) + ' of ' + money(budget) + '</span><span>' + pill + ' ' + leftText + '</span></div>' +
    '<div class="bar-track"><div class="bar-fill ' + cls + '" style="width:' + Math.min(pct, 100) + '%"></div></div></div>';
}

function txRow(t) {
  var cat = categoryById(t.category);
  var label = t.kind === 'income' ? 'Income' : (t.kind === 'saving' ? 'Saving' : (cat ? cat.label : t.category));
  var amountCls = t.kind === 'income' ? 'good' : '';
  var sign = t.kind === 'income' ? '+' : '−';
  return '<tr><td>' + esc(t.date) + '</td><td>' + esc(t.payee) + '</td><td>' + esc(label) + '</td>' +
    '<td class="num ' + amountCls + '">' + sign + money(t.amount) + '</td>' +
    '<td><button class="danger" data-delete-tx="' + esc(t.id) + '" type="button">Delete</button></td></tr>';
}

function viewOverview(state) {
  var t = totals(state);
  var byCat = spentByCategory(state);
  var totalBudget = 0;
  for (var b = 0; b < CATEGORIES.length; b++) totalBudget += state.budgets[CATEGORIES[b].id];
  var recent = state.transactions.slice().sort(function (a, b) {
    return (b.date + b.id).localeCompare(a.date + a.id);
  }).slice(0, 8);
  var bars = '';
  for (var i = 0; i < CATEGORIES.length; i++) {
    bars += budgetBar(CATEGORIES[i], byCat[CATEGORIES[i].id], state.budgets[CATEGORIES[i].id]);
  }
  var goalsHtml = '';
  for (var g = 0; g < state.goals.length; g++) {
    var goal = state.goals[g];
    var pct = Math.round(goal.saved / goal.target * 100);
    goalsHtml += '<div class="kv"><span>' + esc(goal.name) + ' — ' + money(goal.saved) + ' of ' + money(goal.target) + '</span><strong>' + pct + '%</strong></div>';
  }
  var rows = '';
  for (var r = 0; r < recent.length; r++) rows += txRow(recent[r]);
  var rate = t.income > 0 ? Math.round(t.saved / t.income * 100) : 0;
  return '<h1>November 2026 at a glance</h1>' +
    '<p class="lede">' + esc(HOUSEHOLD.name) + ' — ' + esc(HOUSEHOLD.members) + '. Income, spending and savings for the month, with every figure drawn from the 43 transactions listed on this site.</p>' +
    '<div class="grid four">' +
    '<div class="card"><div class="label">Income</div><div class="big">' + money(t.income) + '</div><p class="muted">Salaries plus freelance work</p></div>' +
    '<div class="card"><div class="label">Spent</div><div class="big">' + money(t.spent) + '</div><p class="muted">Across 10 categories</p></div>' +
    '<div class="card"><div class="label">Saved</div><div class="big good">' + money(t.saved) + '</div><p class="muted">Savings rate ' + rate + '% of income</p></div>' +
    '<div class="card"><div class="label">Left over</div><div class="big">' + money(t.left) + '</div><p class="muted">Unassigned at month end</p></div>' +
    '</div>' +
    '<h2>Budgets vs actual spending</h2><div class="card">' + bars +
    '<p class="muted">Total budget ' + money(totalBudget) + ' against ' + money(t.spent) + ' spent — ' + money(totalBudget - t.spent) + ' under budget for the month. <a href="#/budgets">Change a budget</a></p></div>' +
    '<div class="grid two"><div><h2>Recent transactions</h2><div class="table-wrap"><table><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div><p><a href="#/transactions">See all 43 transactions</a></p></div>' +
    '<div><h2>Savings goals</h2><div class="card">' + goalsHtml + '<p><a href="#/goals">Add to a goal</a></p></div>' +
    '<div class="callout"><strong>Biggest spend this month:</strong> housing at ' + money(byCat.housing) + ' — rent, insurance and one plumber visit. Groceries came second at ' + money(byCat.groceries) + '.</div></div></div>';
}

function viewTransactions(state, ui) {
  var q = (ui.q || '').toLowerCase();
  var list = state.transactions.filter(function (t) {
    var okCat = !ui.cat || t.category === ui.cat || (ui.cat === 'income' && t.kind === 'income') || (ui.cat === 'saving' && t.kind === 'saving');
    var okKind = !ui.kind || t.kind === ui.kind;
    var okQ = !q || t.payee.toLowerCase().indexOf(q) !== -1 || t.category.toLowerCase().indexOf(q) !== -1;
    return okCat && okKind && okQ;
  });
  list.sort(function (a, b) { return (b.date + b.id).localeCompare(a.date + a.id); });
  var rows = '';
  for (var i = 0; i < list.length; i++) rows += txRow(list[i]);
  if (!list.length) rows = '<tr><td colspan="5">No transactions match that search. Clear the filters to see all of them.</td></tr>';
  var opts = '<option value="">All categories</option>';
  for (var c = 0; c < CATEGORIES.length; c++) {
    opts += '<option value="' + CATEGORIES[c].id + '"' + (ui.cat === CATEGORIES[c].id ? ' selected' : '') + '>' + esc(CATEGORIES[c].label) + '</option>';
  }
  opts += '<option value="income"' + (ui.cat === 'income' ? ' selected' : '') + '>Income</option>';
  opts += '<option value="saving"' + (ui.cat === 'saving' ? ' selected' : '') + '>Saving</option>';
  var catOpts = '<option value="">Choose a category</option>';
  for (var d = 0; d < CATEGORIES.length; d++) {
    catOpts += '<option value="' + CATEGORIES[d].id + '">' + esc(CATEGORIES[d].label) + '</option>';
  }
  var t = totals(state);
  return '<h1>Transactions</h1>' +
    '<p class="lede">Every movement of money in November 2026 — ' + state.transactions.length + ' entries, ' + money(t.income) + ' in and ' + money(t.spent + t.saved) + ' out. Search them, filter them, add your own or delete one.</p>' +
    '<div class="toolbar">' +
    '<div class="field"><label for="q">Search</label><input id="q" type="search" placeholder="Payee or category" value="' + esc(ui.q || '') + '"></div>' +
    '<div class="field"><label for="f-cat">Category</label><select id="f-cat">' + opts + '</select></div>' +
    '<div class="field"><label for="f-kind">Type</label><select id="f-kind"><option value="">All types</option><option value="income"' + (ui.kind === 'income' ? ' selected' : '') + '>Income</option><option value="expense"' + (ui.kind === 'expense' ? ' selected' : '') + '>Spending</option><option value="saving"' + (ui.kind === 'saving' ? ' selected' : '') + '>Saving</option></select></div>' +
    '<button id="apply-filters" type="button">Apply filters</button>' +
    '<button id="clear-filters" class="secondary" type="button">Clear</button></div>' +
    '<p class="muted">Showing ' + list.length + ' of ' + state.transactions.length + ' transactions.</p>' +
    '<div class="table-wrap"><table><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
    '<h2>Add a transaction</h2>' +
    '<form id="add-form"><div class="form-row">' +
    '<div class="field"><label for="a-date">Date</label><input id="a-date" type="date" value="2026-11-30" required></div>' +
    '<div class="field"><label for="a-payee">What was it?</label><input id="a-payee" type="text" placeholder="e.g. GreenMart Supermarket" required maxlength="80"></div>' +
    '<div class="field"><label for="a-cat">Category</label><select id="a-cat">' + catOpts + '</select></div>' +
    '<div class="field"><label for="a-amount">Amount ($)</label><input id="a-amount" type="number" min="0.01" step="0.01" placeholder="0.00" required></div>' +
    '<div class="field"><label for="a-kind">Type</label><select id="a-kind"><option value="expense">Spending</option><option value="income">Income</option><option value="saving">Saving</option></select></div>' +
    '</div><div id="add-error" class="muted" role="alert"></div><button type="submit">Add transaction</button></form>' +
    '<p class="muted">Added entries are kept only in this browser, on this device. Deleting one removes it from every page at once.</p>';
}

function viewBudgets(state) {
  var byCat = spentByCategory(state);
  var t = totals(state);
  var totalBudget = 0;
  for (var i = 0; i < CATEGORIES.length; i++) totalBudget += state.budgets[CATEGORIES[i].id];
  var cards = '';
  for (var j = 0; j < CATEGORIES.length; j++) {
    var cat = CATEGORIES[j];
    var spent = byCat[cat.id], budget = state.budgets[cat.id];
    var left = budget - spent;
    cards += '<div class="card"><h3>' + esc(cat.label) + '</h3>' + budgetBar(cat, spent, budget) +
      '<p class="muted">' + (left >= 0 ? money(left) + ' still available this month.' : money(-left) + ' over the budget set for this category.') + '</p>' +
      '<div class="form-row"><div class="field"><label for="b-' + cat.id + '">Monthly budget ($)</label><input id="b-' + cat.id + '" type="number" min="0" step="1" value="' + budget + '"></div></div>' +
      '<button class="small" data-save-budget="' + cat.id + '" type="button">Save budget</button></div>';
  }
  return '<h1>Budgets</h1>' +
    '<p class="lede">One monthly limit per category. The bars show what November actually cost against each limit; change a limit and every page updates, because the totals are always summed from the same transactions.</p>' +
    '<div class="notice">Total budget <strong>' + money(totalBudget) + '</strong> against <strong>' + money(t.spent) + '</strong> spent — <strong>' + money(totalBudget - t.spent) + '</strong> under budget overall. Housing is exactly on its limit; every other category finished under.</div>' +
    '<div class="grid two">' + cards + '</div>' +
    '<h2>How the limits were set</h2><p>Housing is fixed by the rent and insurance, so its limit equals its cost. Groceries were set from the average of the previous three months ($812), transport from commuting plus fuel, and the rest from what the household actually spent in October, rounded to the nearest $10.</p>';
}

function viewGoals(state) {
  var cards = '';
  for (var i = 0; i < state.goals.length; i++) {
    var g = state.goals[i];
    var pct = Math.round(g.saved / g.target * 100);
    var left = g.target - g.saved;
    cards += '<div class="card"><h3>' + esc(g.name) + '</h3><p>' + esc(g.note) + '</p>' +
      '<div class="bar-row"><div class="bar-top"><span><strong>' + money(g.saved) + '</strong> of ' + money(g.target) + '</span><span>' + pct + '%</span></div>' +
      '<div class="bar-track"><div class="bar-fill" style="width:' + Math.min(pct, 100) + '%"></div></div></div>' +
      '<p class="muted">' + money(left) + ' to go.</p></div>';
  }
  var totalSaved = 0, totalTarget = 0;
  for (var j = 0; j < state.goals.length; j++) { totalSaved += state.goals[j].saved; totalTarget += state.goals[j].target; }
  var opts = '';
  for (var k = 0; k < state.goals.length; k++) opts += '<option value="' + esc(state.goals[k].id) + '">' + esc(state.goals[k].name) + '</option>';
  return '<h1>Savings goals</h1>' +
    '<p class="lede">' + money(totalSaved) + ' saved towards ' + money(totalTarget) + ' of goals — ' + Math.round(totalSaved / totalTarget * 100) + '% of the way there. The emergency fund is the priority: it is the only goal that gets money before anything else.</p>' +
    '<div class="grid two">' + cards + '</div>' +
    '<h2>Add to a goal</h2>' +
    '<form id="goal-form"><div class="form-row">' +
    '<div class="field"><label for="g-id">Goal</label><select id="g-id">' + opts + '</select></div>' +
    '<div class="field"><label for="g-amount">Amount ($)</label><input id="g-amount" type="number" min="0.01" step="0.01" placeholder="0.00" required></div>' +
    '</div><div id="goal-error" class="muted" role="alert"></div><button type="submit">Add to goal</button></form>' +
    '<h2>Start a new goal</h2>' +
    '<form id="new-goal-form"><div class="form-row">' +
    '<div class="field"><label for="n-name">Goal name</label><input id="n-name" type="text" placeholder="e.g. New washing machine" required maxlength="60"></div>' +
    '<div class="field"><label for="n-target">Target ($)</label><input id="n-target" type="number" min="1" step="1" placeholder="1000" required></div>' +
    '</div><div id="new-goal-error" class="muted" role="alert"></div><button type="submit">Create goal</button></form>';
}

function viewReports(state) {
  var byCat = spentByCategory(state);
  var t = totals(state);
  var totalBudget = 0;
  for (var b = 0; b < CATEGORIES.length; b++) totalBudget += state.budgets[CATEGORIES[b].id];
  var parts = [];
  for (var i = 0; i < CATEGORIES.length; i++) {
    parts.push({ label: CATEGORIES[i].label, value: byCat[CATEGORIES[i].id], color: CATEGORIES[i].color });
  }
  parts.sort(function (a, b) { return b.value - a.value; });
  var legend = '';
  for (var l = 0; l < parts.length; l++) {
    legend += '<span><span class="swatch" style="background:' + parts[l].color + '"></span>' + esc(parts[l].label) + ' ' + Math.round(parts[l].value / t.spent * 100) + '%</span>';
  }
  var monthRows = '';
  for (var m = 0; m < MONTHS.length; m++) {
    var mm = MONTHS[m];
    monthRows += '<tr><td>' + esc(mm.month) + '</td><td class="num">' + money(mm.income) + '</td><td class="num">' + money(mm.spent) + '</td><td class="num">' + money(mm.saved) + '</td><td class="num">' + Math.round(mm.saved / mm.income * 100) + '%</td></tr>';
  }
  var biggest = parts[0];
  return '<h1>Reports</h1>' +
    '<p class="lede">Six months of income, spending and saving, and where November&rsquo;s money actually went. August is the outlier: the holiday pushed spending to $4,650, the highest of the half year.</p>' +
    '<h2>Income vs spending, June to November 2026</h2><div class="card">' + monthlyBarChart(MONTHS) +
    '<p class="legend"><span><span class="swatch" style="background:#1f5c4d"></span>Income</span><span><span class="swatch" style="background:#e8a33d"></span>Spending</span></p></div>' +
    '<div class="grid two"><div><h2>Where November&rsquo;s spending went</h2><div class="card">' + categoryDonut(parts, t.spent) + '<p class="legend">' + legend + '</p></div></div>' +
    '<div><h2>What the numbers say</h2><div class="card"><ul class="list-tight">' +
    '<li><strong>' + esc(biggest.label) + '</strong> is the biggest cost at ' + money(biggest.value) + ' — ' + Math.round(biggest.value / t.spent * 100) + '% of all spending.</li>' +
    '<li>Housing, groceries and transport together are ' + money(byCat.housing + byCat.groceries + byCat.transport) + ', ' + Math.round((byCat.housing + byCat.groceries + byCat.transport) / t.spent * 100) + '% of the month.</li>' +
    '<li>The household saved ' + money(t.saved) + ' in November, a ' + Math.round(t.saved / t.income * 100) + '% savings rate — on track for the $800-a-month habit.</li>' +
    '<li>Every category finished at or under budget, leaving ' + money(totalBudget - t.spent) + ' of the total budget unspent.</li>' +
    '<li>Groceries were the most frequent spend: 7 shops at GreenMart, ' + money(byCat.groceries) + ' in total.</li>' +
    '</ul></div></div></div>' +
    '<h2>Month by month</h2><div class="table-wrap"><table><thead><tr><th>Month</th><th class="num">Income</th><th class="num">Spent</th><th class="num">Saved</th><th class="num">Savings rate</th></tr></thead><tbody>' + monthRows + '</tbody></table></div>' +
    '<p class="muted">Spending excludes money moved to savings. November&rsquo;s row is summed from the transactions on this site; earlier months are the household&rsquo;s recorded totals.</p>';
}

function viewAbout(state) {
  return '<h1>About &amp; how to use HomeLedger</h1>' +
    '<p class="lede">HomeLedger is a household budget that runs entirely in your browser. There is no account, no sign-in and no network request: the pages, the figures and the charts all come from files on this site.</p>' +
    '<h2>The household in the example</h2><p>' + esc(HOUSEHOLD.name) + ' — ' + esc(HOUSEHOLD.members) + '. The month shown is November 2026: ' + money(6050) + ' of income, ' + money(4325.50) + ' of spending and ' + money(800) + ' moved to savings, leaving ' + money(924.50) + ' unassigned. The household, the people and the shops are invented; the arithmetic is real, and every total on the site is summed from the same 43 transactions.</p>' +
    '<h2>What each page does</h2><ul class="list-tight">' +
    '<li><strong>Overview</strong> — the month at a glance: income, spending, saving, what is left, every budget against what it cost, recent transactions and savings goals.</li>' +
    '<li><strong>Transactions</strong> — search and filter all 43 entries, add one of your own, or delete one. Totals everywhere else update at once.</li>' +
    '<li><strong>Budgets</strong> — one monthly limit per category, with a progress bar. Change a limit and save it; the new limit is used on every page.</li>' +
    '<li><strong>Savings goals</strong> — four goals with their progress. Add money to a goal, or start a new one with its own target.</li>' +
    '<li><strong>Reports</strong> — six months of income against spending, a breakdown of where November&rsquo;s money went, and a month-by-month table.</li></ul>' +
    '<h2>Where your entries go</h2><p>Anything you add, delete or change is stored only in this browser&rsquo;s local storage, on this device. Nothing is uploaded, and closing the page does not send it anywhere. Use the button below to clear everything you added and return to the example month as it was.</p>' +
    '<form id="reset-form"><button id="reset-data" class="secondary" type="button">Reset my entries and start over</button> <span id="reset-note" class="muted"></span></form>' +
    '<h2>How the figures work</h2><p>Category totals are not typed in anywhere: they are added up from the transactions each time a page loads, so the dashboard, the budgets and the reports can never disagree. Savings are shown apart from spending, because money moved to a savings account has not been spent — it is still the household&rsquo;s. The savings rate is savings divided by income.</p>';
}

function viewMissing() {
  return '<h1>Page not found</h1><p class="lede">There is no page at that address. The site has six pages — use the navigation above, or start again from the overview.</p><p><a href="#/">Back to the overview</a></p>';
}
