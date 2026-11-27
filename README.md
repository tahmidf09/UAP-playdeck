# UAP PlayDeck – campus sports booking

Plain HTML, CSS and JavaScript. No build step, no installs.

## Run it in VS Code
1. File > Open Folder > choose `uap-playdeck`.
2. Install the **Live Server** extension.
3. Right-click `index.html` > **Open with Live Server**. Edits reload automatically.

## Files
- `index.html` – page structure and text (hero copy, steps, rules)
- `css/style.css` – colours are variables at the top (`:root`); dark mode variables are just below
- `js/app.js` – all behaviour. The **Config** block at the top controls:
  - `CLOSED_DAYS` – closed days (0=Sun … 6=Sat; 5,6 = Fri, Sat)
  - `HOURS` – slot start times (9 to 16 = 9 am to 5 pm)
  - `MAX_PER_DAY` – hours one student may book per day
  - `REG_RE` – registration number format (8 digits)
  - `RES` – the facilities. Add or remove a game by editing this list
- `assets/img/` – photos and logo. Swap files and keep the names, or edit `IMG` in `app.js`

## Tweaks
- **Ludo photo:** save it as `assets/img/ludo.jpg`, add `ludo:'assets/img/ludo.jpg'` to `IMG`, and add `img:'ludo'` to the Ludo entry in `RES`.
- **Departments:** edit the `<select id="dept">` options inside `openForm()` in `app.js`.
- **Reset test bookings:** DevTools > Application > Local Storage > delete `uap-bookings`.

## Limits of this version
Bookings are saved in the browser (localStorage), and the ID check only validates the 8-digit format.
For real verification and shared bookings you need a backend (e.g. Firebase or Supabase).
Put your student-list lookup in `verifyReg()` in `app.js`.


## Added features (demo build)
- Student account creation and login with SHA-256 password digests; session is kept for the current browser session.
- Logged-in students can create bookings and view booking history, including cancelled bookings.
- Account menu beside Book Now, available by hover or click.
- Admin dashboard lists booking details and allows administrators to cancel any active slot.
- Cancelled bookings no longer block availability.

### Demo administrator credentials
- Email: `admin@uap.edu`
- Password: `PlayDeckAdmin2026!`

Change these values in `js/app.js` before using the demo.

### Important production security note
This is still a static, browser-only demo. Student accounts, booking records and administrator checks are stored in the visitor's browser and are not shared between devices or users. The administrator credentials are visible in the client-side JavaScript and therefore are **not secure**. SHA-256 here is a demonstration convenience, not a production password-storage design. Before public deployment, connect a server-side API and database, use server-side password hashing (Argon2id/bcrypt), enforce authorization on the server for every admin action, and add verified student identity and account recovery. Do not use this static demo to manage real student data or real reservations.
