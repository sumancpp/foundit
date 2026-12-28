# FoundIt Backend

REST API for **FoundIt**, a campus lost-and-found application built with Node.js (ES Modules), Express, and MongoDB (Mongoose).

## Folder Structure

```text
server/
├── config/
│   └── db.js                      # Mongoose connection helper
├── controllers/
│   ├── authController.js          # register, login, me
│   ├── claimController.js         # createClaim, listClaims, updateClaim
│   └── itemController.js          # CRUD & return status for items
├── middleware/
│   ├── auth.js                    # JWT Bearer verification (requireAuth)
│   └── error.js                   # Normalized { message } error handler
├── models/
│   ├── Claim.js                   # Claim schema + unique (item, claimant) index
│   ├── Item.js                    # Item schema + CATEGORIES enum
│   └── User.js                    # User schema (password select: false)
├── routes/
│   ├── authRoutes.js              # /api/auth
│   ├── claimRoutes.js             # /api/claims
│   └── itemRoutes.js              # /api/items
├── .env.example                   # Environment template
├── FoundIt.postman_collection.json
├── package.json
├── seed.js                        # Dev seed script (2 users, 8 items)
└── server.js                      # Express app entrypoint
```

## Environment Variables

Copy `.env.example` to `.env` inside `server/` and configure:

| Variable | Description | Example |
| --- | --- | --- |
| `PORT` | HTTP port for Express | `5000` |
| `MONGO_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/foundit` |
| `JWT_SECRET` | Secret key for signing 7-day JWTs | `change_this_to_a_long_random_string` |

## Setup & Running

```bash
cd server
npm install
cp .env.example .env
node seed.js        # Optional: seeds 2 users & 8 open items
npm run dev         # Development with nodemon
# or
npm start           # Production
```

### Seeded Test Accounts

| Name | Email | Password |
| --- | --- | --- |
| Riya Sharma | `riya@college.edu` | `password123` |
| Kabir Mehta | `kabir@college.edu` | `password123` |

## API Endpoints

All error responses follow `{ "message": "..." }`. Protected routes require `Authorization: Bearer <token>`.

| Method | Endpoint | Auth | Request Body / Query | Response |
| --- | --- | --- | --- | --- |
| `GET` | `/api/health` | Public | — | `200` `{ ok: true }` |
| `POST` | `/api/auth/register` | Public | `{ name, email, password }` (`password >= 8`) | `201` `{ token, user }` |
| `POST` | `/api/auth/login` | Public | `{ email, password }` | `200` `{ token, user }` |
| `GET` | `/api/auth/me` | Bearer | — | `200` `{ user }` |
| `GET` | `/api/items` | Public | Query: `type`, `category`, `q` | `200` `{ items }` (open only) |
| `GET` | `/api/items/mine` | Bearer | — | `200` `{ items }` (all statuses) |
| `GET` | `/api/items/:id` | Public | — | `200` `{ item }` |
| `POST` | `/api/items` | Bearer | `{ type, title, category, description, location, date }` | `201` `{ item }` |
| `PATCH` | `/api/items/:id` | Bearer | — (owner only; rejects pending claims) | `200` `{ item }` |
| `DELETE` | `/api/items/:id` | Bearer | — (owner only; deletes item & claims) | `204` No Content |
| `POST` | `/api/items/:id/claims` | Bearer | `{ message }` (`>= 10` chars) | `201` `{ claim }` |
| `GET` | `/api/claims` | Bearer | Query: `box=received` or `box=sent` | `200` `{ claims }` (emails only if `approved`) |
| `PATCH` | `/api/claims/:id` | Bearer | `{ status: "approved" \| "rejected" }` (owner only) | `200` `{ claim }` |

## Postman Collection

Import [FoundIt.postman_collection.json](FoundIt.postman_collection.json) into Postman. Set `baseUrl` (default `http://localhost:5000`), `token` (from `Login` or `Register`), `itemId`, and `claimId` in the collection variables.
