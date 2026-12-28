# FoundIt API Documentation (DRAFT)

> **Status: not final.** The project requirement PDF has not been checked yet.
> The **endpoint methods and URLs are confirmed**. Everything else (field names,
> response shapes, status codes, validation and most rules) describes what the
> frontend's mock server does today. Treat it as a proposal that
> **needs confirmation** before the backend relies on it.

## Shared rules

- Base URL: `http://localhost:5000`
- Request and response bodies are JSON. Send `Content-Type: application/json` with a body.
- Endpoints marked **Auth: yes** need `Authorization: Bearer <token>`.
- Errors look like this (the same shape as the `backend/setup` branch):

```json
{ "message": "Item not found." }
```

| Status | Meaning |
| --- | --- |
| 200 / 201 / 204 | OK / created / deleted with no body |
| 400 | Invalid input |
| 401 | Missing or bad token, or wrong password |
| 403 | Signed in but not allowed |
| 404 | Not found |
| 409 | Conflicts with existing data |
| 500 | Server error (possible on every endpoint) |

### Objects

**User** (never includes the password)

```json
{ "id": "user-101", "name": "Asha Roy", "email": "asha@college.edu" }
```

**Item**

```json
{
  "id": "item-201",
  "name": "Black wallet",
  "description": "A black leather wallet with a zip.",
  "category": "Other",
  "status": "Found",
  "location": "Central Library",
  "date": "2026-12-27",
  "contactEmail": "asha@college.edu",
  "image": "/images/placeholder.svg",
  "ownerId": "user-101",
  "returned": false
}
```

**Claim**

```json
{
  "id": "claim-301",
  "itemId": "item-201",
  "claimantId": "user-102",
  "message": "It has my library card inside.",
  "status": "pending",
  "createdAt": "2026-12-28T09:30:00.000Z",
  "item": { "...": "Item object" },
  "claimant": { "id": "user-102", "name": "Ravi Das", "email": "ravi@college.edu" }
}
```

### Item validation

| Field | Rule |
| --- | --- |
| `name` | Required, at least 3 characters (form limit 60) |
| `description` | Required, at least 10 characters (form limit 500) |
| `category` | Required: Bags, Bottles, Keys, Umbrellas, Electronics, ID & Cards, Clothing, Books & Stationery, Other |
| `status` | Required: `Lost` or `Found` |
| `location` | Required (form limit 80) |
| `date` | Required, `YYYY-MM-DD`, not in the future |
| `contactEmail` | Required, valid email |
| `image` | Optional text: a path or a `data:image/jpeg;base64,...` string |

The mock server does not check the category list or the form length limits.

**Images need a decision.** Base64 photos can be larger than Express's default
100 KB JSON limit. Either raise the limit or agree on a file upload method.

---

## Authentication

### POST /api/auth/register
- **Auth:** no. **Headers:** `Content-Type`. **Path / query parameters:** none.
- **Body:**
```json
{ "name": "Asha Roy", "email": "asha@college.edu", "password": "abc123" }
```
- **201:**
```json
{ "token": "<jwt>", "user": { "id": "user-101", "name": "Asha Roy", "email": "asha@college.edu" } }
```
- **Errors:** 400 invalid fields; 409 email already registered.
- **Validation:** name required; valid email; password of 6+ characters with a letter and a number.
- **Rules:** email is trimmed and lower-cased. The server must store a password hash, never the password.

### POST /api/auth/login
- **Auth:** no. **Headers:** `Content-Type`. **Path / query parameters:** none.
- **Body:**
```json
{ "email": "asha@college.edu", "password": "abc123" }
```
- **200:** same shape as register.
- **Errors:** 400 missing or invalid fields; 401 `Email or password is incorrect.`
- **Rules:** do not reveal whether the email or the password was wrong.

### GET /api/auth/me
- **Auth:** yes. **Headers:** `Authorization`. **Parameters / body:** none.
- **200:** User object.
- **Errors:** 401.
- **Needs confirmation:** token lifetime.

---

## Items

### GET /api/items
- **Auth:** no. **Headers / path parameters / body:** none.
- **Query parameters:** none used. The frontend searches and filters in the browser. **Needs confirmation:** server-side filters or pagination.
- **200:** array of Item objects, `[ { "id": "item-201", "name": "Black wallet", "...": "..." } ]`
- **Rules:** only open items (`returned` is false).
- **Needs confirmation:** whether `contactEmail` should be public.

### GET /api/items/mine
- **Auth:** yes. **Headers:** `Authorization`. **Parameters / body:** none.
- **200:** array of the signed-in user's Item objects, including returned ones.
- **Errors:** 401.
- **Rules:** register this route before `/api/items/:id`.

### GET /api/items/:id
- **Auth:** no. **Path:** `id`. **Query / body:** none.
- **200:** Item object.
- **Errors:** 404. (The `backend/setup` error handler returns 400 for a badly formed id.)

### POST /api/items
- **Auth:** yes. **Headers:** `Authorization`, `Content-Type`. **Parameters:** none.
- **Body:**
```json
{
  "name": "Black wallet",
  "description": "A black leather wallet with a zip.",
  "category": "Other",
  "status": "Found",
  "location": "Central Library",
  "date": "2026-12-27",
  "contactEmail": "asha@college.edu",
  "image": "/images/placeholder.svg"
}
```
- **201:** the new Item object.
- **Errors:** 400, 401.
- **Validation:** see *Item validation*.
- **Rules:** `ownerId` comes from the token, never from the body. `returned` starts as false.

### PATCH /api/items/:id
- **Auth:** yes. **Headers:** `Authorization`, `Content-Type`. **Path:** `id`. **Query:** none.
- **Body:** only the fields to change, for example `{ "name": "Brown wallet" }`.
- **200:** updated Item object.
- **Errors:** 400, 401, 403 not the owner, 404.
- **Rules:** owner only. `id` and `ownerId` cannot change.
- **Needs confirmation:** how an item is marked returned. Proposal: `{ "returned": true }`.

### DELETE /api/items/:id
- **Auth:** yes. **Headers:** `Authorization`. **Path:** `id`. **Query / body:** none.
- **204:** no body.
- **Errors:** 401, 403 not the owner, 404.
- **Rules:** owner only. The item's claims are deleted too.

---

## Claims

### POST /api/items/:id/claims
- **Auth:** yes. **Headers:** `Authorization`, `Content-Type`. **Path:** item `id`. **Query:** none.
- **Body:** `{ "message": "It has my library card inside." }`
- **201:** Claim object.
- **Errors:** 400 empty message; 401; 403 own item; 404; 409 returned item or a pending claim already exists.
- **Rules:** users cannot claim their own items.
- **Needs confirmation:** body fields, and whether Lost items can be claimed.

### GET /api/claims?box=received
- **Auth:** yes. **Headers:** `Authorization`. **Query:** `box=received`. **Body:** none.
- **200:** array of Claim objects made on the signed-in user's items.
- **Errors:** 400 bad `box`; 401.

### GET /api/claims?box=sent
- **Auth:** yes. **Headers:** `Authorization`. **Query:** `box=sent`. **Body:** none.
- **200:** array of Claim objects made by the signed-in user.
- **Errors:** 400 bad `box`; 401.

### PATCH /api/claims/:id
- **Auth:** yes. **Headers:** `Authorization`, `Content-Type`. **Path:** claim `id`. **Query:** none.
- **Body:** `{ "status": "approved" }` or `{ "status": "rejected" }`
- **200:** updated Claim object.
- **Errors:** 400 bad status; 401; 403 not the item owner; 404; 409 already decided.
- **Rules:** only the item owner decides, and only while the claim is pending.
- **Needs confirmation:** whether approving also marks the item returned or rejects other claims. The mock does neither.
