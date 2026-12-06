<div align="center">
    <h1>TravelTo</h1>
    <p><em>A modern, full-stack Vietnam travel discovery and tour booking platform built with Spring Boot 4 and Next.js 16 — featuring real-time departure schedules, vouchers, VNPay checkout, interactive maps, an AI travel assistant, and a complete Admin console.</em></p>
    <h1></h1>
</div>

<div align="center">
    <table>
        <tr>
            <td><img src="https://github.com/nhattVim/assets/blob/master/TravelTo/1.png?raw=true" alt="TravelTo Home"/></td>
            <td><img src="https://github.com/nhattVim/assets/blob/master/TravelTo/2.png?raw=true" alt="Explore Tours"/></td>
        </tr>
    </table>
    <table>
        <tr>
            <td><img src="https://github.com/nhattVim/assets/blob/master/TravelTo/3.png?raw=true" alt="Tour Details"/></td>
            <td><img src="https://github.com/nhattVim/assets/blob/master/TravelTo/4.png?raw=true" alt="Reviews and Q&A"/></td>
            <td><img src="https://github.com/nhattVim/assets/blob/master/TravelTo/5.png?raw=true" alt="Destination Guide and AI Chatbot"/></td>
        </tr>
    </table>
</div>

## ✨ Key Features

### Traveler Experience
- **Tour Discovery & Smart Filtering:** Full-text search, departure/destination province filters (63 Vietnam provinces), duration & budget ranges, sorting, pagination, and wishlist bookmarking.
- **Rich Tour Details:** Multi-image gallery, day-by-day expandable itineraries, included/excluded services, interactive `react-leaflet` route maps, departure schedule picker, and verified customer reviews with threaded replies.
- **Checkout & Payments:** Live promotional voucher validation (`WELCOME10`, `VIETNAM500K`, `GROUP15`), multi-tier guest pricing (adults, children, toddlers, infants), and 3 payment methods (**VNPay**, **Bank Transfer**, **Pay at Office**).
- **Booking Management:** Status tabs (`PENDING`, `CONFIRMED`, `COMPLETED`, `CANCELLED`), printable E-Ticket modal, self-service cancellation with seat restoration, VNPay re-payment, and real-time notifications.
- **Authentication:** Email/Password registration & login, password reset via email OTP, and Google OAuth 2.0 via NextAuth v5.
- **24/7 AI Travel Assistant:** Context-aware streaming chatbot powered by Vercel AI SDK.

### Admin Console (`/admin`)
- **Analytics Dashboard:** 6/12-month revenue charts (`recharts`), KPI summary, booking status breakdown, top-selling tours, and recent bookings.
- **Full Operations Management:** Tour & departure CRUD (including itineraries and service lists), booking status management & CSV export, voucher CRUD with usage tracking, user role & account lock/unlock controls, and review moderation.

## 🚀 Tech Stack

### Frontend (`/fe`)
- **Framework:** Next.js 16 (App Router, Turbopack) & React 19
- **Language:** TypeScript
- **Styling & UX:** Tailwind CSS 4, native `<dialog>` modals, CSS scroll-driven progress bar, WCAG AA contrast & Core Web Vitals optimization
- **Integrations:**
  - Interactive route maps via `react-leaflet` (lazy-loaded)
  - AI travel assistant via Vercel AI SDK (`ai`)
  - Revenue analytics via `recharts`
  - Authentication via `next-auth` (v5 beta — Credentials & Google OAuth)
- **Package Manager:** pnpm / npm

### Backend (`/be`)
- **Framework:** Spring Boot 4.0.3
- **Language:** Java 21
- **Security:** Spring Security & Stateless JWT
- **Database:** Spring Data JPA with H2 (Development) and MySQL (Production)
- **Build Tool:** Maven
- **Utilities:** Lombok, Spring Boot Actuator, Spring Mail, VNPay Payment Integration

## 📁 Project Structure

```text
TravelTo/
├── be/                 # Java Spring Boot Backend application
│   ├── src/            # Domain modules (auth, tour, booking, voucher, payment, user, notification)
│   ├── pom.xml         # Maven dependencies
│   └── Dockerfile      # Docker configuration for containerization
├── fe/                 # Next.js Frontend application
│   ├── src/            # App Router pages (public, auth, user, admin), components & API clients
│   ├── public/         # Optimized WebP destination imagery & static assets
│   └── package.json    # Node dependencies and scripts
└── README.md           # Project documentation
```

## 🛠️ Getting Started

### Prerequisites
- **Java:** JDK 21+ *(note: Lombok requires JDK 21–26; JDK 27 EA is not yet supported)*
- **Node.js:** v20 or higher
- **pnpm** (or npm)

### 1. Starting the Backend

```bash
cd be

# On Windows
mvnw.cmd spring-boot:run

# On macOS/Linux
./mvnw spring-boot:run
```

The backend API will start on `http://localhost:8080`. Sample tours, departures, vouchers, and reviews are automatically seeded in development mode.

### 2. Starting the Frontend

```bash
cd fe

# Install dependencies
pnpm install

# Start the development server
pnpm run dev
```

The web application will be accessible at `http://localhost:3000`.

## 🐳 Docker Deployment

```bash
cd be
docker build -t travelto-backend .
docker run -p 8080:8080 travelto-backend
```

## 🤝 Contributing
Ensure you follow the established linting rules (`pnpm lint` in `/fe`) and keep type checks passing before submitting pull requests.
