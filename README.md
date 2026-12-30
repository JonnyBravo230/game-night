# Game Night Picker
Picks a board game by player count, time, difficulty and type.

## Files
- `index.html`: page structure
- `css/styles.css`: design
- `js/storage.js`: starter games and saving (swap for a database later)
- `js/app.js`: app logic
- `manifest.webmanifest`, `icons/`: home screen name and icon
- `404.html`: not-found page (your host may need to be told to use it)
- `robots.txt`: asks search engines not to crawl
- `.gitignore`: files to keep out of Git

## Run locally
Run `python3 -m http.server` in this folder, then open http://localhost:8000

## Deploy
Upload the contents of this folder to your domain's web root. `404.html` assumes the app is at the root.

## Data
Saved per browser and device. Use **Back up** regularly. Keep the key `gamenight.v1` so saved games still load.

## Roadmap
Database and profiles, offline support, friends and voting, trading card and video games, Steam sync, library of well known games, recommendations on games you may like.
