# GrandVista Hospitality

Premium Vite + React dashboard for a dynamic room reservation platform.

## Run locally

```bash
npm install
npm run dev
```

Production checks:

```bash
npm run lint
npm run build
```

## Project structure

```text
src/
├── App.jsx                 # Router, shared shell, Guest/Admin portal views
├── components/Shared.jsx   # Navbar, auth modal, toast, shared dashboard UI
├── services/mockApi.js      # Delayed mock microservice/API Gateway layer
├── index.css                # Tailwind import and GrandVista design tokens
└── main.jsx
```

## Authentication and behavior

- `/guest` is the customer experience: filter room inventory, view dynamic rates, start a reservation, lock a room for five minutes, and complete the demo checkout to receive a transaction ID.
- `/admin` is the hotel operations center: inspect inventory metrics, see simulated Auth/Room/Booking/Payment/Eureka health, and publish a dynamic Deluxe room rate.
- The navbar switches between both routes. Sign in validates against the two seeded accounts below and stores a signed JWT-shaped session in `localStorage` for 24 hours. The role is read from the token claims; it is not selected manually by the user.
- `src/services/mockApi.js` models asynchronous service calls with loading delays. The booking flow represents the Booking → Payment → Room Update chain and surfaces errors through toast notifications.
- `src/services/paymentService.js` provides payment intent creation, card validation, payment processing, status lookup, and refund operations behind a small service interface.
- This repository is a frontend-only application, so the account verifier and signing secret are local mock implementations. For production, move credential verification and JWT signing to the Auth Service and call it over HTTPS.

### Issued accounts

| Role | Email | Password |
| --- | --- | --- |
| Guest | `guest@grandvista.com` | `Guest@123` |
| Hotel admin | `admin@grandvista.com` | `Admin@123` |

## Dependencies

- React and Vite
- Tailwind CSS v4 with `@tailwindcss/vite`
- `lucide-react` for interface icons
- `react-router-dom` for route-based Guest/Admin portals
"# GrandVista" 
