// DEV NOTE: App logic (picker, game list, history, buttons).
const $ = id => document.getElementById(id);
const TYPES = ['Board','Card','Dice','Trading card','Video'];

let games = store.load(), editing = null, current = null;

// Makes typed text safe to place inside the page
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const info = g => `${g.min}–${g.max} players, ${g.minutes} min, difficulty ${g.difficulty}/5`;
const date = d => new Date(d).toLocaleDateString(undefined, {month:'short', day:'numeric', year:'numeric'});

/* DEV NOTE: The picker. Keep games that fit every filter, then choose one at random.
   "Pick another" skips the game currently showing. */
function pick(){
  const n = +$('players').value, t = +$('time').value, d = +$('diff').value, type = $('type').value;
  const fits = games.filter(g => n >= g.min && n <= g.max && g.minutes <= t && g.difficulty <= d
    && (!type || g.type === type) && (!$('drink').checked || g.drinking));
  const pool = fits.length > 1 ? fits.filter(g => g.id !== current) : fits;
  const g = pool[Math.floor(Math.random() * pool.length)];
  current = g?.id;
  $('result').innerHTML = g
    ? `<div class="box"><h2>${esc(g.name)}</h2>${info(g)}<br>${fits.length} game${fits.length > 1 ? 's fit' : ' fits'} tonight<br>
       <button id="played">We’re playing this</button><button id="again">Pick another</button></div>`
    : '<p>No games fit. Try more time, a higher difficulty or a different type.</p>';
}

/* DEV NOTE: Redraws the game list and the history from the saved data. */
function render(){
  $('list').innerHTML = [...games].sort((a,b) => a.name.localeCompare(b.name)).map(g =>
    `<li><div><b>${esc(g.name)}</b><small>${info(g)}</small></div>
     <button data-edit="${esc(g.id)}">Edit</button><button data-del="${esc(g.id)}" aria-label="Delete ${esc(g.name)}">✕</button></li>`).join('');
  const plays = games.flatMap(g => g.plays.map(d => ({name:g.name, d}))).sort((a,b) => b.d.localeCompare(a.d));
  $('log').innerHTML = plays.map((p,i) =>
    `<li><div><b>${esc(p.name)}</b><small>${date(p.d)}${i ? '' : ' (most recent)'}</small></div></li>`).join('')
    || '<li>No plays yet. Pick a game and tap “We’re playing this”.</li>';
}
const commit = () => { store.save(games); render(); };

/* DEV NOTE: Add / edit form. The same form does both. */
const form = $('form'), f = form.elements;
function resetForm(){ editing = null; form.reset(); $('save').textContent = 'Add game'; }
form.onsubmit = e => {
  e.preventDefault();
  const g = {name:f.name.value.trim(), min:+f.min.value, max:+f.max.value, minutes:+f.minutes.value,
    difficulty:+f.difficulty.value, type:f.type.value, drinking:f.drinking.checked};
  if (!g.name || g.min > g.max) return alert('Add a name, and keep min players at or below max.');
  if (editing) Object.assign(games.find(x => x.id === editing), g);
  else games.push({id:Date.now().toString(36), ...g, plays:[]});
  resetForm(); commit();
};

/* DEV NOTE: One click listener handles all buttons, including ones drawn later. */
document.onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  const {tab, edit, del} = b.dataset;
  if (tab) {
    document.querySelectorAll('section').forEach(s => s.hidden = s.id !== tab);
    document.querySelectorAll('nav button').forEach(x => x.toggleAttribute('aria-current', x === b));
    scrollTo(0,0);
  }
  if (b.id === 'go' || b.id === 'again') pick();
  if (b.id === 'played') {
    games.find(g => g.id === current).plays.push(new Date().toISOString());
    commit(); b.textContent = 'Saved to history'; b.disabled = true; $('again').hidden = true;
  }
  if (edit) {
    const g = games.find(x => x.id === edit); editing = edit;
    ['name','min','max','minutes','difficulty','type'].forEach(k => f[k].value = g[k]);
    f.drinking.checked = g.drinking; $('save').textContent = 'Save changes'; scrollTo(0,0);
  }
  if (del && confirm('Delete this game and its history?')) {
    games = games.filter(g => g.id !== del); $('result').innerHTML = ''; resetForm(); commit();
  }
  if (b.id === 'export') { // downloads your collection as a file
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(games)], {type:'application/json'}));
    a.download = 'game-night-backup.json'; a.click();
  }
  if (b.id === 'import') $('file').click();
};

// DEV NOTE: Restore from a backup file, after checking it looks right
$('file').onchange = async e => {
  try {
    const data = JSON.parse(await e.target.files[0].text());
    const ok = Array.isArray(data) && data.every(g => g.id && typeof g.name === 'string' && Array.isArray(g.plays)
      && [g.min, g.max, g.minutes, g.difficulty].every(Number.isFinite));
    if (!ok) throw 0;
    if (confirm('Replace your current games with this backup?')) { games = data; resetForm(); commit(); }
  } catch { alert('That file is not a Game Night backup.'); }
  e.target.value = '';
};

// Startup: fill the dropdowns and draw the screens
const opts = TYPES.map(t => `<option>${t}</option>`).join('');
$('type').innerHTML = '<option value="">Any</option>' + opts;
f.type.innerHTML = opts;
render();
