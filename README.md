# TurfBook: Client

**TurfBook** is a turf booking app. Players find a football turf, pick an hourly slot, pay online with SSLCommerz (sandbox) and the turf owner approves the booking.

> Roles: **Customer** (player), **Turf Owner**, **Admin**

| | Link |
|---|---|
| Live client | https://turfbook-client.onrender.com |
| Live server (API) | https://turfbook-server.onrender.com (health check: https://turfbook-server.onrender.com/api/health) |
| Client repo | https://github.com/Whitey1234/turfbook-client |
| Server repo | https://github.com/Whitey1234/turfbook-server |

> Both apps run on Render's free plan, which sleeps when idle. The first visit can take up to a minute to wake the server; after that it is fast.

### Test logins

| Role | Email | Password |
|---|---|---|
| Admin | `admin@gmail.com` | `12345678` |
| Turf Owner | `turfowner@gmail.com` | `12345678` |
| Customer | `user@gmail.com` | `12345678` |

Payment runs in **SSLCommerz sandbox** mode: no real money moves. Use the test card or mobile banking option shown on the sandbox checkout page.

---

## The problem

Booking a turf in Dhaka usually means calling the owner, asking which hour is free and sending money by mobile banking. Two teams often get promised the same hour. TurfBook shows free hours live, takes payment online and **never lets two bookings overlap**.

## Roles and what they can do

| Feature | Customer | Turf Owner | Admin |
|---|:-:|:-:|:-:|
| Browse, search, filter, sort turfs | ✅ | ✅ | ✅ |
| Book an hourly slot and pay with SSLCommerz | ✅ | | |
| See own booking history with payment status | ✅ | | |
| Change time / cancel / delete own unpaid booking | ✅ | | |
| Add, edit, delete own turfs | | ✅ | ✅ (all) |
| Approve / reject paid bookings, mark completed | | ✅ | ✅ |
| Dashboard with stats chart | ✅ | ✅ | ✅ |
| View all users, change role, block / unblock | | | ✅ |
| See all bookings and all payments | | | ✅ |

## Booking status flow

```
Pending ──pay (verified by server)──► Paid ──owner──► Approved ──owner──► Completed
   │                                   │
   │                                   └──owner──► Rejected
   └── customer cancels, or 15 min pass without payment ──► Cancelled
```

## Features

- Email/password register and login, plus **Google login**
- **JWT** issued by the server, checked on every private API; role middleware blocks other roles
- **Private routes** on the frontend: if you are not signed in you go to `/login?next=/the-page`, and after login you come back to that page
- Each role lands on **its own dashboard** with its own menu, real stats and a bar chart
- Listing page with **server-side search, location, price filter, sort and pagination** (kept in the URL)
- Hourly **slot picker** that greys out booked hours
- **SSLCommerz sandbox** payment, validated by the server before a booking becomes Paid
- **No double booking**, enforced on the server inside a MongoDB transaction
- Client validation with **react-hook-form + zod**, server validation with **zod**
- Loading, empty and error states on every list; responsive navbar for mobile

## Tech stack

| Part | Tech |
|---|---|
| Frontend | Next.js 15 (App Router), React 19, Tailwind CSS 4 + plain CSS, axios, react-hook-form, zod |
| Backend | Node.js, Express 4, MongoDB native driver, jsonwebtoken, bcryptjs, zod, google-auth-library |
| Database | MongoDB Atlas |
| Payment | SSLCommerz (sandbox) |
| Hosting | Render (client and server) |

## Where the token is stored, and why

The server puts the JWT in an **httpOnly cookie** named `token` (`secure` in production, 7 day expiry).

- **httpOnly** means JavaScript in the page cannot read it, so an XSS bug cannot steal the token. A token in `localStorage` can be read by any script on the page.
- The browser sends the cookie by itself on every request (`axios` uses `withCredentials: true`), so the client never handles the token directly.
- The frontend learns who is logged in by calling `GET /api/auth/me` (see `src/components/AuthProvider.js`).
- Client and server are separate sites (`turfbook-client.onrender.com` and `turfbook-server.onrender.com`), so production uses `SameSite=None; Secure` and CORS only allows the client's URL.
- Safari and some privacy browsers block cookies from another site, so please test in **Chrome or Edge**.

All secrets (MongoDB URI, JWT secret, SSLCommerz keys) live in environment variables on the server. The client only has public values (`NEXT_PUBLIC_…`).

## Design decision: stopping double booking with a "day lock"

**Problem:** two players click "Book" for 7–8 PM at the same moment. Both requests check "is 7–8 free?", both see "yes" and both insert. That is a classic race condition.

**What I did:** every booking runs inside a MongoDB transaction that first writes to a small `reservationDays` document for that *turf + date* (`src/services/booking.js` on the server, `withDayLock`). Two transactions that touch the same document conflict, so MongoDB lets only one finish; the other retries, and on retry it sees the new booking and gets `409 That time overlaps an existing booking`.

**Why not something simpler?**
- A check in the frontend only is not safe: anyone can call the API directly.
- A unique index on `startTime` does not work because bookings can be 1–4 hours long and overlap partially (7–9 PM vs 8–10 PM).
- Locking per *turf + day* is small enough that bookings for other turfs or other days never wait for each other.

Unpaid bookings hold the slot for 15 minutes (`holdExpiresAt`); after that they are cancelled automatically so abandoned checkouts do not block the turf.

## Run locally

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev                  # http://localhost:3000
```

| Variable | Meaning |
|---|---|
| `API_SERVER_URL` | Backend origin used by the Next.js same-origin API proxy, e.g. `http://localhost:4000` locally or `https://turfbook-server.onrender.com` on Render |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Google OAuth client ID (same as the server's) |

The API must be running too: see the [server README](https://github.com/Whitey1234/turfbook-server).

## Folder guide

```
src/
  app/                 pages (App Router)
    turfs/             listing + details/booking page
    bookings/          customer booking history
    owner/             owner turfs and booking requests
    admin/[section]/   users, turfs, bookings, payments
    dashboard/[role]/  one dashboard page per role
    */layout.js        private route guards (RequireAuth)
  components/          AuthProvider, RequireAuth, SlotPicker, TurfForm, …
  lib/                 api client, zod schemas, role menus, time helpers
```
