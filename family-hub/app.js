// Written for the calendar's Android 10 WebView: no ?. or ??, no flexbox gap.
'use strict';
var KEY = 'familyHub.v1';
var $ = function (id) { return document.getElementById(id); };
var defaults = {
  people: [
    { id: 'richard', name: 'Richard', color: '#9ec5f4' },
    { id: 'limaris', name: 'Limaris', color: '#f4b8d0' },
    { id: 'mariah', name: 'Mariah', color: '#c5b3f0' }
  ],
  events: [], chores: [],
  lists: { Grocery: [], Shopping: [] },
  sleep: { on: false, from: '22:00', to: '06:00' }
};
var state = JSON.parse(localStorage.getItem(KEY) || 'null') || defaults;
var tab = 'calendar', view = 'week', cursor = new Date(), lastTouch = 0;

function save() { localStorage.setItem(KEY, JSON.stringify(state)); render(); }
function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
function esc(s) {
  return String(s).replace(/[&<>"]/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
  });
}
function pad(n) { return (n < 10 ? '0' : '') + n; }
function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
function parse(s) { var p = s.split('-'); return new Date(+p[0], p[1] - 1, +p[2]); }
function addDays(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
function fmt(d, o) { return d.toLocaleDateString('en-US', o); }
function time12(t) {
  var p = t.split(':'), h = +p[0];
  return (h % 12 || 12) + ':' + p[1] + (h < 12 ? ' AM' : ' PM');
}
function person(id) {
  return state.people.filter(function (p) { return p.id === id; })[0] ||
    { id: '', name: 'Everyone', color: '#f5d89a' };
}
function options(list, selected) {
  return list.map(function (o) {
    return '<option value="' + o[0] + '"' + (o[0] === selected ? ' selected' : '') + '>' + esc(o[1]) + '</option>';
  }).join('');
}
function who() {
  return [['', 'Everyone']].concat(state.people.map(function (p) { return [p.id, p.name]; }));
}

function occursOn(e, day) {
  var start = parse(e.date);
  if (iso(day) < e.date) return false;
  if (e.repeat === 'daily') return true;
  if (e.repeat === 'weekly') return day.getDay() === start.getDay();
  if (e.repeat === 'monthly') return day.getDate() === start.getDate();
  if (e.repeat === 'yearly') return day.getDate() === start.getDate() && day.getMonth() === start.getMonth();
  return iso(day) === e.date;
}
function eventsOn(day) {
  return state.events.filter(function (e) { return occursOn(e, day); })
    .sort(function (a, b) { return (a.start || '') < (b.start || '') ? -1 : 1; });
}

function dayCell(day, otherMonth) {
  var cls = 'day' + (iso(day) === iso(new Date()) ? ' now' : '') + (otherMonth ? ' other' : '');
  return '<div class="' + cls + '" data-act="new" data-date="' + iso(day) + '"><h3>' +
    fmt(day, { weekday: 'short' }) + ' ' + day.getDate() + '</h3>' +
    eventsOn(day).map(function (e) {
      return '<div class="ev" data-act="edit" data-id="' + e.id + '" style="background:' + person(e.who).color + '">' +
        esc(e.title) + '<small>' + (e.start ? time12(e.start) + (e.end ? ' – ' + time12(e.end) : '') : 'All day') +
        ' · ' + esc(person(e.who).name) + '</small></div>';
    }).join('') + '</div>';
}

function calendarHTML() {
  var first, days = [], title, i;
  if (view === 'day') {
    days = [cursor];
    title = fmt(cursor, { weekday: 'long', month: 'long', day: 'numeric' });
  } else if (view === 'week') {
    first = addDays(cursor, -cursor.getDay());
    for (i = 0; i < 7; i++) days.push(addDays(first, i));
    title = fmt(first, { month: 'short', day: 'numeric' }) + ' – ' + fmt(days[6], { month: 'short', day: 'numeric', year: 'numeric' });
  } else {
    var m = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
    first = addDays(m, -m.getDay());
    var count = Math.ceil((m.getDay() + new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate()) / 7) * 7;
    for (i = 0; i < count; i++) days.push(addDays(first, i));
    title = fmt(m, { month: 'long', year: 'numeric' });
  }
  var cells = days.map(function (d) { return dayCell(d, view === 'month' && d.getMonth() !== cursor.getMonth()); }).join('');
  return '<div class="bar"><h2>' + title + '</h2>' +
    ['day', 'week', 'month'].map(function (v) {
      return '<button data-act="view" data-view="' + v + '" class="' + (v === view ? 'on' : '') + '">' + v[0].toUpperCase() + v.slice(1) + '</button>';
    }).join('') +
    '<button data-act="move" data-n="-1">‹</button><button data-act="move" data-n="0">Today</button><button data-act="move" data-n="1">›</button>' +
    '<button class="on" data-act="new" data-date="' + iso(cursor) + '">+ Event</button></div>' +
    (view === 'day' ? cells : '<div class="grid ' + view + '">' + cells + '</div>');
}

function itemHTML(label, done, toggle, remove, id, group) {
  var attr = ' data-id="' + id + '" data-group="' + group + '"';
  return '<div class="item' + (done ? ' done' : '') + '"><label><input type="checkbox" data-act="' + toggle + '"' + attr +
    (done ? ' checked' : '') + '><span>' + esc(label) + '</span></label><button data-act="' + remove + '"' + attr + '>✕</button></div>';
}
function addHTML(kind, group, hint) {
  return '<div class="add"><input data-add="' + kind + '" data-group="' + group + '" placeholder="' + hint +
    '"><button data-act="add">Add</button></div>';
}
function choresHTML() {
  var today = iso(new Date());
  return '<div class="bar"><h2>Today\'s chores</h2><span class="muted">★ one star for each chore finished</span></div><div class="cols">' +
    state.people.map(function (p) {
      var mine = state.chores.filter(function (c) { return c.who === p.id; });
      var stars = mine.reduce(function (n, c) { return n + c.done.length; }, 0);
      return '<div class="card"><h3 style="background:' + p.color + '">' + esc(p.name) + ' · ★ ' + stars + '</h3>' +
        mine.map(function (c) {
          return itemHTML(c.title, c.done.indexOf(today) > -1, 'chore', 'delchore', c.id, p.id);
        }).join('') + addHTML('chore', p.id, 'New daily chore') + '</div>';
    }).join('') + '</div>';
}
function listsHTML() {
  return '<div class="bar"><h2>Lists</h2></div><div class="cols">' +
    Object.keys(state.lists).map(function (name) {
      return '<div class="card"><h3 style="background:#f5d89a">' + name + '</h3>' +
        state.lists[name].map(function (i) { return itemHTML(i.title, i.done, 'check', 'delitem', i.id, name); }).join('') +
        addHTML('item', name, 'Add to ' + name.toLowerCase()) +
        '<div class="bar" style="margin:10px 0 0"><button data-act="clear" data-group="' + name + '">Clear checked</button></div></div>';
    }).join('') + '</div>';
}
function settingsHTML() {
  return '<div class="bar"><h2>Settings</h2></div><div class="cols"><div class="card"><h3>Family</h3>' +
    state.people.map(function (p) {
      return '<div class="row"><input data-person="name" data-id="' + p.id + '" value="' + esc(p.name) + '">' +
        '<input type="color" data-person="color" data-id="' + p.id + '" value="' + p.color + '">' +
        '<button data-act="delperson" data-id="' + p.id + '">Remove</button></div>';
    }).join('') + addHTML('person', '', 'Add a family member') + '</div>' +
    '<div class="card"><h3>Night dimming</h3><div class="item"><label><input type="checkbox" data-sleep="on"' +
    (state.sleep.on ? ' checked' : '') + '><span>Dim the screen at night</span></label></div>' +
    '<p class="muted">From <input type="time" data-sleep="from" value="' + state.sleep.from + '"> to <input type="time" data-sleep="to" value="' + state.sleep.to + '"></p></div></div>';
}

function render() {
  $('nav').innerHTML = [['calendar', '📅', 'Calendar'], ['chores', '⭐', 'Chores'], ['lists', '🛒', 'Lists'], ['settings', '⚙️', 'Settings']]
    .map(function (t) {
      return '<button data-act="tab" data-tab="' + t[0] + '" class="' + (t[0] === tab ? 'on' : '') + '"><b>' + t[1] + '</b>' + t[2] + '</button>';
    }).join('');
  $('people').innerHTML = state.people.map(function (p) {
    return '<span class="chip" style="background:' + p.color + '">' + esc(p.name) + '</span>';
  }).join('');
  $('content').innerHTML = { calendar: calendarHTML, chores: choresHTML, lists: listsHTML, settings: settingsHTML }[tab]();
}

function openEvent(id, date) {
  var e = state.events.filter(function (x) { return x.id === id; })[0] ||
    { title: '', date: date, start: '', end: '', who: '', repeat: 'none' };
  $('form').dataset.id = id || '';
  $('form').innerHTML = '<h2>' + (id ? 'Edit event' : 'New event') + '</h2>' +
    '<label>Title<input name="title" required value="' + esc(e.title) + '"></label>' +
    '<label>Date<input name="date" type="date" required value="' + e.date + '"></label>' +
    '<label>Starts (leave empty for all day)<input name="start" type="time" value="' + e.start + '"></label>' +
    '<label>Ends<input name="end" type="time" value="' + e.end + '"></label>' +
    '<label>Who<select name="who">' + options(who(), e.who) + '</select></label>' +
    '<label>Repeats<select name="repeat">' + options([['none', 'Never'], ['daily', 'Daily'], ['weekly', 'Weekly'], ['monthly', 'Monthly'], ['yearly', 'Yearly']], e.repeat) + '</select></label>' +
    '<div class="bar"><button class="on" type="submit">Save</button><button type="button" data-act="close">Cancel</button>' +
    (id ? '<button type="button" data-act="delevent">Delete' + (e.repeat !== 'none' ? ' all repeats' : '') + '</button>' : '') + '</div>';
  $('modal').hidden = false;
}
$('form').addEventListener('submit', function (ev) {
  ev.preventDefault();
  var f = $('form'), id = f.dataset.id || uid(), e = { id: id };
  ['title', 'date', 'start', 'end', 'who', 'repeat'].forEach(function (k) { e[k] = f.elements[k].value.trim(); });
  if (!e.title) return;
  state.events = state.events.filter(function (x) { return x.id !== id; }).concat(e);
  $('modal').hidden = true;
  save();
});

function addFrom(input) {
  var title = input.value.trim(), kind = input.dataset.add, group = input.dataset.group;
  if (!title) return;
  if (kind === 'chore') state.chores.push({ id: uid(), title: title, who: group, done: [] });
  if (kind === 'item') state.lists[group].push({ id: uid(), title: title, done: false });
  if (kind === 'person') state.people.push({ id: uid(), name: title, color: '#a8dcc0' });
  save();
}
function byId(list, id) { return list.filter(function (x) { return x.id === id; })[0]; }
function without(list, id) { return list.filter(function (x) { return x.id !== id; }); }

document.addEventListener('click', function (ev) {
  var el = ev.target.closest('[data-act]');
  if (!el) return;
  var d = el.dataset, act = d.act;
  if (act === 'tab') { tab = d.tab; render(); }
  else if (act === 'view') { view = d.view; render(); }
  else if (act === 'move') {
    var n = +d.n;
    if (!n) cursor = new Date();
    else if (view === 'month') cursor = new Date(cursor.getFullYear(), cursor.getMonth() + n, 1);
    else cursor = addDays(cursor, view === 'week' ? 7 * n : n);
    render();
  }
  else if (act === 'new') openEvent('', d.date);
  else if (act === 'edit') openEvent(d.id);
  else if (act === 'close') $('modal').hidden = true;
  else if (act === 'delevent') { state.events = without(state.events, $('form').dataset.id); $('modal').hidden = true; save(); }
  else if (act === 'add') addFrom(el.previousElementSibling);
  else if (act === 'chore') {
    var c = byId(state.chores, d.id), t = iso(new Date()), at = c.done.indexOf(t);
    if (at > -1) c.done.splice(at, 1); else c.done.push(t);
    save();
  }
  else if (act === 'check') { var it = byId(state.lists[d.group], d.id); it.done = !it.done; save(); }
  else if (act === 'delchore') { state.chores = without(state.chores, d.id); save(); }
  else if (act === 'delitem') { state.lists[d.group] = without(state.lists[d.group], d.id); save(); }
  else if (act === 'clear') { state.lists[d.group] = state.lists[d.group].filter(function (i) { return !i.done; }); save(); }
  else if (act === 'delperson' && confirm('Remove this person? Their chores are removed and their events move to Everyone.')) {
    state.people = without(state.people, d.id);
    state.chores = state.chores.filter(function (c) { return c.who !== d.id; });
    state.events.forEach(function (e) { if (e.who === d.id) e.who = ''; });
    save();
  }
});
document.addEventListener('keydown', function (ev) {
  if (ev.key === 'Enter' && ev.target.dataset.add !== undefined) addFrom(ev.target);
});
document.addEventListener('change', function (ev) {
  var d = ev.target.dataset;
  if (d.person) {
    var v = ev.target.value.trim();
    if (v) byId(state.people, d.id)[d.person] = v;
    save();
  }
  if (d.sleep) { state.sleep[d.sleep] = d.sleep === 'on' ? ev.target.checked : ev.target.value; save(); }
});

function tick() {
  var now = new Date(), hm = pad(now.getHours()) + ':' + pad(now.getMinutes()), s = state.sleep;
  $('clock').textContent = time12(hm);
  var label = fmt(now, { weekday: 'long', month: 'long', day: 'numeric' });
  if ($('today').textContent !== label) {
    var rolled = $('today').textContent !== '';
    $('today').textContent = label;
    if (rolled) { cursor = now; render(); } // new day: unchecks chores, moves the highlight
  }
  var night = s.from < s.to ? hm >= s.from && hm < s.to : hm >= s.from || hm < s.to;
  $('dim').hidden = !(s.on && night && Date.now() - lastTouch > 60000);
  $('dim').textContent = time12(hm);
}
['touchstart', 'mousedown'].forEach(function (type) {
  document.addEventListener(type, function (ev) {
    lastTouch = Date.now();
    if (ev.target === $('dim')) { ev.preventDefault(); setTimeout(function () { $('dim').hidden = true; }, 300); }
  }, { passive: false });
});

// Weather for ZIP 14220 (South Buffalo, NY) from Open-Meteo, which needs no key.
function weather() {
  fetch('https://api.open-meteo.com/v1/forecast?latitude=42.85&longitude=-78.82&current_weather=true' +
    '&daily=temperature_2m_max,temperature_2m_min&temperature_unit=fahrenheit&timezone=America%2FNew_York')
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (w) {
      var code = w.current_weather.weathercode;
      var icon = code === 0 ? '☀️' : code < 4 ? '⛅' : code < 50 ? '🌫️' : code < 70 ? '🌧️' : code < 80 ? '❄️' : code < 85 ? '🌧️' : code < 95 ? '❄️' : '⛈️';
      $('weather').textContent = icon + ' ' + Math.round(w.current_weather.temperature) + '°  H ' +
        Math.round(w.daily.temperature_2m_max[0]) + '° L ' + Math.round(w.daily.temperature_2m_min[0]) + '°';
    })
    .catch(function () { if (!$('weather').textContent) $('weather').textContent = 'Weather unavailable'; });
}

render(); tick(); weather();
setInterval(tick, 5000);
setInterval(weather, 900000);
