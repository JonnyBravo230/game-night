// DEV NOTE: Data file (starter games + saving). Loads before app.js.
const KEY = 'gamenight.v1';
/* DEV NOTE: Starter games so the app works on first open. Edit or delete in the app.
   Format: [name, minPlayers, maxPlayers, minutes, difficulty, type, drinking] */
const SEED = [
  ['Catan',3,4,90,2,'Board'], ['Ticket to Ride',2,5,60,2,'Board'], ['Codenames',4,8,20,1,'Card'],
  ['Pandemic',2,4,45,3,'Board'], ['Kings Cup',3,10,30,1,'Card',true], ['Liar’s Dice',2,6,20,1,'Dice']
].map(([name,min,max,minutes,difficulty,type,drinking=false], i) =>
  ({id:'seed'+i, name, min, max, minutes, difficulty, type, drinking, plays:[]}));

/* DEV NOTE: Storage layer. This is the ONLY code that reads/writes data,
   so moving to a real database later means replacing just these two functions. */
const store = {
  load(){ try { return JSON.parse(localStorage.getItem(KEY)) || SEED; } catch { return SEED; } },
  save(data){ try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { alert('Could not save on this device.'); } }
};
