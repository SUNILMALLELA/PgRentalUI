# PG Rental — React Frontend

## Tech Stack
React 18 · Vite · React Router v6 · Axios · Chart.js · JWT Decode

---

## Folder Structure

```
src/
├── App.jsx                         ← Root: BrowserRouter + AuthProvider + AppRoutes
├── main.jsx                        ← ReactDOM.createRoot entry point
├── theme.js                        ← ALL design tokens: C, FONT, inputBase, GLOBAL_CSS
│
├── context/
│   └── AuthContext.jsx             ← AuthProvider + useAuth() hook
│
├── services/
│   └── api.js                      ← Axios instance, JWT interceptor, 401 redirect
│
├── routes/
│   ├── AppRoutes.jsx               ← All route definitions
│   └── PrivateRoute.jsx            ← Redirects unauthenticated users to /login
│
├── layouts/
│   └── MainLayout.jsx              ← Navbar + Sidebar + <Outlet/>
│
├── components/                     ← Reusable UI building blocks
│   ├── Navbar.jsx
│   ├── Sidebar.jsx                 ← Role-aware: USER nav vs OWNER nav
│   ├── StatusBadge.jsx             ← PENDING / APPROVED / REJECTED pill
│   ├── Spinner.jsx
│   ├── ErrorBanner.jsx
│   └── EmptyState.jsx
│
└── features/                       ← Feature-based modules
    ├── auth/
    │   ├── pages/
    │   │   ├── LoginPage.jsx
    │   │   └── RegisterPage.jsx
    │   └── services/
    │       └── authService.js      ← loginUser, registerUser
    │
    ├── dashboard/
    │   ├── pages/
    │   │   └── UserDashboard.jsx   ← Stats cards + charts + table
    │   ├── components/
    │   │   ├── UserBarChart.jsx
    │   │   ├── BookingDonut.jsx
    │   │   └── UserBookingsTable.jsx
    │   └── services/
    │       └── dashboardService.js ← getDashboardStats, getUserBookings
    │
    ├── pgs/
    │   ├── pages/
    │   │   ├── BrowsePgs.jsx       ← Search + filter PG grid
    │   │   ├── ViewPg.jsx          ← PG detail + book a visit modal
    │   │   ├── AddListing.jsx      ← Owner: create new PG
    │   │   ├── EditPg.jsx          ← Owner: edit existing PG
    │   │   └── GetListing.jsx      ← Owner: view/delete own PGs
    │   └── services/
    │       └── pgService.js
    │
    └── bookings/
        ├── pages/
        │   ├── MyBookings.jsx      ← User: see own bookings + status
        │   └── OwnerBookings.jsx   ← Owner: approve / reject requests
        └── services/
            └── bookingService.js
```

---

## API Endpoints (matches backend exactly)

| Service | Function | Method | URL |
|---------|----------|--------|-----|
| authService | loginUser | POST | /auth/login |
| authService | registerUser | POST | /auth/register |
| pgService | getAllPgs | GET | /pgs |
| pgService | getPgById | GET | /pgs/{id} |
| pgService | searchPgs | GET | /pgs/search |
| pgService | getMyPgs | GET | /pgs/my |
| pgService | createPg | POST | /pgs |
| pgService | updatePg | PUT | /pgs/{id} |
| pgService | deletePg | DELETE | /pgs/{id} |
| bookingService | createBooking | POST | /bookings |
| bookingService | getMyBookings | GET | /bookings/my |
| bookingService | getOwnerBookings | GET | /bookings/owner |
| bookingService | updateBookingStatus | PUT | /bookings/{id}/status?status=X |
| dashboardService | getDashboardStats | GET | /user/dashboard/stats |
| dashboardService | getUserBookings | GET | /user/dashboard/bookings |

---

## Key Fixes from Original Code

| Problem | Fix |
|---------|-----|
| `/allPgs` and `/search` wrong endpoints | Changed to `/pgs` and `/pgs/search` |
| `/user/status` wrong endpoint | Changed to `/user/dashboard/stats` |
| `/user/bookings` wrong endpoint | Changed to `/user/dashboard/bookings` |
| `useContext(AuthContext)` used directly | Now use `useAuth()` hook from context |
| Sidebar showed all nav for all roles | Role-aware: OWNER or USER sections only |
| `console.log(token)` in api.js | Removed debug log |
| No 401 global handler | Added auto-redirect to /login on 401 |
| Missing `BrowserRouter` in App.jsx | Added in App.jsx |

---

## Setup

```bash
npm install
npm run dev        # starts at http://localhost:5173
```

Make sure Spring Boot backend is running at `http://localhost:8080`.
