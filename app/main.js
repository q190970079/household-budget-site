// HomeLedger router and store: hash routes, localStorage persistence,
// and every control on every page. The base data in data.js never changes;
// anything the household adds, deletes or changes lives in localStorage
// under one key, so the example month is always one reset away.
//
//   #/                overview
//   #/transactions    search, filter, add and delete
//   #/budgets         monthly limits per category
//   #/goals           savings goals, add money or start a goal
//   #/reports         six-month charts and insights
//   #/about           how the site works, reset
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

var STORE_KEY = 'homeledger-v1';

function loadStore() {
  try {
    var raw = localStorage.getItem(STORE_KEY);
    if (!raw) return { added: [], deleted: [], budgets: {}, goalExtra: {}, newGoals: [] };
    var parsed = JSON.parse(raw);
    return {
      added: parsed.added || [],
      deleted: parsed.deleted || [],
      budgets: parsed.budgets || {},
      goalExtra: parsed.goalExtra || {},
      newGoals: parsed.newGoals || []
    };
  } catch (e) {
    return { added: [], deleted: [], budgets: {}, goalExtra: {}, newGoals: [] };
  }
}

function saveStore(store) {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch (e) { /* storage full or unavailable: keep working in memory */ }
}

var store = loadStore();

// The working state for one render: base transactions minus deletions
// plus additions, budgets with overrides applied, goals with extras added.
function buildState() {
  var deleted = {};
  for (var d = 0; d < store.deleted.length; d++) deleted[store.deleted[d]] = true;
  var txs = [];
  for (var i = 0; i < TRANSACTIONS.length; i++) {
    if (!deleted[TRANSACTIONS[i].id]) txs.push(TRANSACTIONS[i]);
  }
  for (var a = 0; a < store.added.length; a++) txs.push(store.added[a]);
  var budgets = {};
  for (var c = 0; c < CATEGORIES.length; c++) {
    budgets[CATEGORIES[c].id] = store.budgets.hasOwnProperty(CATEGORIES[c].id)
      ? store.budgets[CATEGORIES[c].id] : CATEGORIES[c].budget;
  }
  var goals = [];
  for (var g = 0; g < GOALS.length; g++) {
    goals.push({
      id: GOALS[g].id, name: GOALS[g].name, target: GOALS[g].target,
      saved: GOALS[g].saved + (store.goalExtra[GOALS[g].id] || 0), note: GOALS[g].note
    });
  }
  for (var n = 0; n < store.newGoals.length; n++) goals.push(store.newGoals[n]);
  return { transactions: txs, budgets: budgets, goals: goals };
}

// Filters on the Transactions page, kept while the page is open.
var ui = { q: '', cat: '', kind: '' };

var app = document.getElementById('app');
var nav = document.getElementById('nav');

function setActiveNav(route) {
  var links = nav.querySelectorAll('a');
  for (var i = 0; i < links.length; i++) {
    if (links[i].getAttribute('data-route') === route) links[i].classList.add('active');
    else links[i].classList.remove('active');
  }
}

function render() {
  window.__shotReady = false;
  var hash = location.hash || '#/';
  var state = buildState();
  var html = '', route = '', title = 'HomeLedger — Household Budget';
  if (hash === '#/' || hash === '#') {
    html = viewOverview(state); route = ''; title = 'HomeLedger — Household Budget';
  } else if (hash.indexOf('#/transactions') === 0) {
    html = viewTransactions(state, ui); route = 'transactions'; title = 'Transactions | HomeLedger';
  } else if (hash.indexOf('#/budgets') === 0) {
    html = viewBudgets(state); route = 'budgets'; title = 'Budgets | HomeLedger';
  } else if (hash.indexOf('#/goals') === 0) {
    html = viewGoals(state); route = 'goals'; title = 'Savings goals | HomeLedger';
  } else if (hash.indexOf('#/reports') === 0) {
    html = viewReports(state); route = 'reports'; title = 'Reports | HomeLedger';
  } else if (hash.indexOf('#/about') === 0) {
    html = viewAbout(state); route = 'about'; title = 'About & how to use | HomeLedger';
  } else {
    html = viewMissing(); route = ''; title = 'Page not found | HomeLedger';
  }
  document.title = title;
  setActiveNav(route);
  app.innerHTML = html;
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

function note(id, text) {
  var el = document.getElementById(id);
  if (el) el.textContent = text;
}

app.addEventListener('click', function (ev) {
  var del = ev.target.closest('[data-delete-tx]');
  if (del) {
    var id = del.getAttribute('data-delete-tx');
    if (store.deleted.indexOf(id) === -1) store.deleted.push(id);
    store.added = store.added.filter(function (t) { return t.id !== id; });
    saveStore(store);
    render();
    return;
  }
  var save = ev.target.closest('[data-save-budget]');
  if (save) {
    var cat = save.getAttribute('data-save-budget');
    var input = document.getElementById('b-' + cat);
    var value = input ? Number(input.value) : NaN;
    if (isFinite(value) && value >= 0) {
      store.budgets[cat] = Math.round(value);
      saveStore(store);
      render();
    } else if (input) {
      input.focus();
    }
    return;
  }
  if (ev.target.id === 'apply-filters') {
    var q = document.getElementById('q');
    var fc = document.getElementById('f-cat');
    var fk = document.getElementById('f-kind');
    ui.q = q ? q.value.trim() : '';
    ui.cat = fc ? fc.value : '';
    ui.kind = fk ? fk.value : '';
    render();
    return;
  }
  if (ev.target.id === 'clear-filters') {
    ui.q = ''; ui.cat = ''; ui.kind = '';
    render();
    return;
  }
  if (ev.target.id === 'reset-data') {
    store = { added: [], deleted: [], budgets: {}, goalExtra: {}, newGoals: [] };
    saveStore(store);
    render();
    note('reset-note', 'Done — the example month is back as it was.');
  }
});

app.addEventListener('submit', function (ev) {
  ev.preventDefault();
  if (ev.target.id === 'add-form') {
    var date = document.getElementById('a-date').value;
    var payee = document.getElementById('a-payee').value.trim();
    var cat = document.getElementById('a-cat').value;
    var amount = Number(document.getElementById('a-amount').value);
    var kind = document.getElementById('a-kind').value;
    if (!date || !payee || !cat || !(amount > 0)) {
      note('add-error', 'Fill in every field — a date, a description, a category and an amount above $0.');
      return;
    }
    if (kind === 'income' || kind === 'saving') cat = kind;
    store.added.push({ id: 'u' + Date.now().toString(36), date: date, payee: payee, category: cat, amount: Math.round(amount * 100) / 100, kind: kind });
    saveStore(store);
    render();
    note('add-error', '');
  } else if (ev.target.id === 'goal-form') {
    var goalId = document.getElementById('g-id').value;
    var gAmount = Number(document.getElementById('g-amount').value);
    if (!(gAmount > 0)) {
      note('goal-error', 'Enter an amount above $0 to add to the goal.');
      return;
    }
    store.goalExtra[goalId] = (store.goalExtra[goalId] || 0) + Math.round(gAmount * 100) / 100;
    saveStore(store);
    render();
  } else if (ev.target.id === 'new-goal-form') {
    var name = document.getElementById('n-name').value.trim();
    var target = Number(document.getElementById('n-target').value);
    if (!name || !(target > 0)) {
      note('new-goal-error', 'Give the goal a name and a target above $0.');
      return;
    }
    store.newGoals.push({ id: 'g' + Date.now().toString(36), name: name, target: Math.round(target), saved: 0, note: 'Started by the household, in this browser.' });
    saveStore(store);
    render();
  }
});

window.addEventListener('hashchange', render);
render();
