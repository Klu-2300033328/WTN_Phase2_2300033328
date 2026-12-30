# BookNest
Needs Node.js 18 or newer.

    npm install
    npm run dev

Open the address it prints (usually http://localhost:5173).

Demo accounts (password `demo123`): student@booknest.test, librarian@booknest.test, admin@booknest.test

This is a front end only. Data and plain-text passwords live in the browser, so do not use real ones.
Before real use, build a backend that hashes passwords, checks roles on every request and calculates fines,
then replace `src/services/api.js` and the actions in `src/context/AuthContext.jsx` with API calls.
To reset the demo data, clear the site's storage in your browser.
