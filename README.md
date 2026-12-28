# FoundIt: Campus Lost & Found

A React + Vite web app for reporting and finding lost items on campus.

## Run it

You need [Node.js](https://nodejs.org) 20.19+ or 22.12+ (check with `node -v`).

```bash
<<<<<<< HEAD
cd foundit
=======
cd client      # the React app lives in this folder
>>>>>>> frontend-api-integration
npm install      # download the libraries (first time only)
npm run dev      # start, then open http://localhost:5173
```

Other commands:

```bash
npm run build    # create the production version in dist/
npm run preview  # try that production version at http://localhost:4173
```

Do not open `index.html` by double-clicking it. A React + Vite app must run through one of the commands above.

<<<<<<< HEAD
=======
## API and mock server

The app is moving from browser-only data to an API (see `API_DOCUMENTATION.md`).
So far **only the Browse page** uses it; the other pages still use LocalStorage.
The mock server reads the same storage, so both see the same items.

Keep the mock on until every page is converted. Settings are listed in `client/.env.example`.

To see the Browse error screen, run `localStorage.setItem('foundit_mock_fail', '1')`
in the browser console and refresh. Use `localStorage.removeItem('foundit_mock_fail')` to undo it.

>>>>>>> frontend-api-integration
## Pages

| Address | Page | Sign in needed |
| --- | --- | --- |
| `/` | Browse, search and filter | No |
| `/items/:id` | Item details, claim / contact | No |
| `/login`, `/register` | Sign in, create account | No |
| `/report` | Report an item | Yes |
| `/edit/:id` | Edit your item | Yes (owner only) |
| `/my-items` | Your items: edit, delete | Yes |

## File guide

<<<<<<< HEAD
=======
Paths in this table are inside `client/src/`.

>>>>>>> frontend-api-integration
| File | What it does |
| --- | --- |
| `main.jsx` | Mounts React and sets up routing and login state |
| `App.jsx` | Navbar, the route table, footer |
| `context/AuthContext.jsx` | Register, sign in, sign out, current user |
| `hooks/useLocalStorage.js` | Like `useState`, but saved in the browser |
| `hooks/useItems.js` | Add, update and delete items |
<<<<<<< HEAD
| `data/initialItems.js` | Categories and the 8 sample items |
=======
| `data/mockItems.js`, `utils/constants.js` | The 8 sample items; the categories |
| `api/*`, `data/mockServer.js` | Requests, and the pretend backend that answers them |
>>>>>>> frontend-api-integration
| `utils/validation.js` | Form rules and error messages |
| `utils/format.js` | Date display |
| `utils/image.js` | Shrinks uploaded photos before saving |
| `components/Navbar`, `Footer`, `Logo` | Top and bottom of every page |
<<<<<<< HEAD
| `components/HeroSection`, `SearchBar`, `FilterBar` | Top of the home page |
=======
| `components/HeroSection`, `SearchBar`, `ItemFilters` | Top of the Browse page |
>>>>>>> frontend-api-integration
| `components/ItemGrid`, `ItemCard`, `StatusBadge` | Item listing |
| `components/AuthForm`, `FormField` | Shared form pieces |
| `components/ProtectedRoute.jsx` | Sends signed-out visitors to the sign-in page |
| `pages/*` | One screen each. `ReportItem` handles both new and edit |

## Decisions worth understanding

<<<<<<< HEAD
1. **Filtered items are not stored in state.** `Home.jsx` recalculates them from the items, search text and filters on every render, so they can never get out of step.
=======
1. **Filtered items are not stored in state.** `BrowsePage.jsx` recalculates them from the items, search text and filters on every render, so they can never get out of step.
>>>>>>> frontend-api-integration
2. **One form for reporting and editing.** If the address contains an item id, `ReportItem` fills the form with that item.
3. **Context for the login only.** Many components need the current user. Items are read by one page at a time, so a hook is enough.
4. **Photos are resized.** LocalStorage holds only about 5 MB.
5. **Sample items have no owner**, so they never appear in My Items and cannot be changed.

## Limits of this demo

- Data stays in **one browser**. Other students cannot see your reports.
- Passwords are stored as **plain text** in LocalStorage. Never use a real password here.
- Owner-only editing is checked in the browser, so it is not real security.
- "Claim" opens the visitor's email app. Sample items use a placeholder address.
- If you host the `dist/` folder, set the host to serve `index.html` for every address.

For real use, add a backend with a database and authentication.

## Reset the data

In the browser console: `localStorage.clear()`, then refresh.
