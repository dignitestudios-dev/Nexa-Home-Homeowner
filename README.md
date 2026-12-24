# NexaHome — Homeowner Web Application

A modern Next.js web application for **NexaHome** homeowners to discover home service categories, find and select local service providers, create and manage service requests (leads), track ongoing and completed jobs, and configure account settings.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Environment Variables](#environment-variables)
  - [Running the App](#running-the-app)
- [Available Scripts](#available-scripts)
- [Architecture & Key Modules](#architecture--key-modules)
- [Authentication & Routing](#authentication--routing)

---

## Features

- **Authentication & Onboarding**
  - Phone number OTP login/signup (`+1` US format) with verification flow
  - Google and Apple social sign-in via Firebase Authentication
  - Profile completion wizard (with full Unicode/accented character support) and default address setup
  - Links to NexaHome iOS App Store and Google Play Store apps
- **Dashboard & Service Discovery**
  - Browse parent service categories (`GET /category/parents`) and drill down into subcategories (`GET /category?parentId=<id>`)
  - Recent activity carousel (`GET /category/my-jobs`)
  - Smart category search (`/find-expert/search`) and custom category request submission
  - Address switcher for setting the active default service location
  - Ongoing and Completed service request tabs with search, pagination, status badges, and job deletion
- **3-Step Lead Creation Wizard (`/find-expert`)**
  - **Step 1**: Pre-filled or selectable subcategory (with read-only parent category when launched from a parent category), description, urgency/date picker, job type (`one-time` / `recurring`), contact preferences, media attachments (images/videos), and contextual advertisement feed (`GET /advertisement/feed?platform=mobile`)
  - **Step 2**: Provider matching with adjustable search radius, select-all or individual provider selection, and provider profile previews
  - **Step 3**: Summary review, disclaimer & TCPA consent confirmation, job submission, and automatic dashboard redirect
- **Service Details & Job Completion (`/service-details/[id]`)**
  - View job metadata, attachments, location map (`Leaflet`), and applied experts
  - Mark ongoing jobs as completed by selecting the provider who completed the job
  - Delete awaiting or ongoing jobs with confirmation dialog
- **Interactive Guided Walkthrough (`/tutorial`)**
  - Step-by-step interactive onboarding tour powered by `driver.js` across the Dashboard and Find Expert flows, plus a dedicated replay/reset option in Settings
- **Settings & Notifications (`/settings`, `/my-profile`)**
  - Profile editing with optimistic UI updates, email management, phone number updates, notification preferences, address book management, and real-time/FCM push notifications

---

## Tech Stack

| Category | Technology |
| --- | --- |
| **Framework** | [Next.js 16](https://nextjs.org/) (App Router, React Compiler enabled, Turbopack) |
| **Language** | TypeScript 5 |
| **UI Library** | React 19 |
| **Styling** | Tailwind CSS v4, `tw-animate-css`, `class-variance-authority`, `tailwind-merge`, `clsx` |
| **UI Components** | Radix UI (`radix-ui`), shadcn/ui (`components.json`), Lucide Icons (`lucide-react`), `vaul`, `cmdk` |
| **Data Fetching & State** | TanStack React Query v5 (`@tanstack/react-query`), Axios (`axios`) |
| **Forms & Validation** | React Hook Form (`react-hook-form`), Zod v4 (`zod`), `@hookform/resolvers` |
| **Auth & Push Notifications** | Firebase (`firebase`) — Google/Apple Auth & Firebase Cloud Messaging (FCM) |
| **Maps** | Leaflet (`leaflet`) & React Leaflet (`react-leaflet`) |
| **Onboarding Tour** | Driver.js (`driver.js`) |
| **Notifications / Toasts** | Sonner (`sonner`) |
| **Utilities** | `date-fns`, `@fingerprintjs/fingerprintjs`, `next-themes` |

---

## Project Structure

```text
Nexa-Home-Homeowner/
├── public/                     # Static assets (logos, icons, flags, service worker)
├── src/
│   ├── app/                    # Next.js App Router pages, layouts, and global styles
│   │   ├── (auth)/             # Unauthenticated / onboarding routes
│   │   │   ├── _components/    # Login, sign-up, verification, profile, address UI
│   │   │   ├── login/          # Phone & social login page
│   │   │   ├── profile/        # Profile completion & add-address onboarding
│   │   │   ├── sign-up/        # Homeowner sign-up page
│   │   │   ├── social-phone/   # Phone linking for social auth users
│   │   │   ├── verification/   # OTP verification page
│   │   │   └── layout.tsx      # Auth split-screen layout with LeftSidebar
│   │   ├── (main)/             # Authenticated homeowner application routes
│   │   │   ├── _components/    # Dashboard, CategoriesTab, OngoingServicesTab, Navbar, skeletons
│   │   │   ├── dashboard/      # Main homeowner dashboard
│   │   │   ├── find-expert/    # 3-step lead creation wizard & smart category search
│   │   │   ├── my-profile/     # Homeowner profile view
│   │   │   ├── provider/       # Public/matched provider detail view
│   │   │   ├── service-details/# Job detail page, applicant list, completion & delete flows
│   │   │   ├── settings/       # Profile, email, phone, notifications, addresses, tutorial settings
│   │   │   ├── tutorial/       # Interactive walkthrough demo views & stepper
│   │   │   └── layout.tsx      # Main app shell with Navbar
│   │   ├── privacy/            # Privacy Policy page
│   │   ├── terms/              # Terms of Service page
│   │   ├── driver-custom.css   # Custom Driver.js tour & Sonner toast styles
│   │   ├── globals.css         # Tailwind v4 & theme CSS variables
│   │   ├── layout.tsx          # Root layout (Plus Jakarta Sans font, Providers, Toaster)
│   │   └── providers.tsx       # React Query & NetworkStatusProvider setup
│   ├── components/             # Reusable UI & global components
│   │   ├── global/             # Shared custom select & pagination components
│   │   ├── ui/                 # shadcn/Radix UI primitives & shared dialogs
│   │   └── network-status-provider.tsx
│   ├── features/               # Domain-specific React Query hooks & API bindings
│   │   ├── advertisement/      # Advertisement feed hooks
│   │   ├── auth/               # Auth, OTP, social login, FCM token hooks
│   │   ├── notifications/      # Notification list & read-state hooks
│   │   ├── report/             # Provider/job reporting hooks
│   │   ├── settings/           # Account & notification settings hooks
│   │   └── user/               # User profile, addresses, categories, and jobs hooks
│   ├── hooks/                  # Custom React hooks
│   │   ├── api/                # Generic useApiMutation wrapper
│   │   ├── use-debounce.ts
│   │   ├── use-disbable-bfcache.tsx
│   │   ├── use-fcm-notification.ts
│   │   ├── use-infinite-scroll.ts
│   │   ├── use-network-status.ts
│   │   ├── use-prevent-back.ts
│   │   └── use-tutorial-tour.ts
│   ├── lib/                    # Core utilities & client integrations
│   │   ├── api-client.ts       # Configured Axios instance with auth & error interceptors
│   │   ├── cookies.ts          # Auth token & onboarding cookie helpers
│   │   ├── firebase.ts         # Firebase app, Google/Apple providers, and FCM helpers
│   │   ├── helper.ts           # Shared formatting/helper utilities
│   │   ├── tutorial.ts         # Driver.js tour configuration, steps, and storage helpers
│   │   └── utils.ts            # Tailwind class merging helper (cn)
│   ├── types/                  # TypeScript ambient & domain type definitions
│   │   ├── address.d.ts
│   │   ├── auth.d.ts
│   │   └── jobs.d.ts
│   └── proxy.ts                # Request routing guard for public, onboarding, and protected routes
├── components.json             # shadcn/ui configuration
├── eslint.config.mjs           # ESLint configuration
├── next.config.ts              # Next.js configuration (React Compiler, Turbopack, unoptimized images)
├── package.json                # Dependencies and npm scripts
└── tsconfig.json               # TypeScript compiler configuration
```

---

## Getting Started

### Prerequisites

- **Node.js** `>= 20`
- **npm** (or compatible package manager)

### Installation

```bash
git clone <repository-url>
cd Nexa-Home-Homeowner
npm install
```

### Environment Variables

Create a `.env.local` (or `.env`) file in the project root with the following variables:

```env
# Backend API Base URL
NEXT_PUBLIC_API_URL=https://api.nexahomeapp.com

# Firebase Configuration
NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_firebase_auth_domain
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_firebase_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_firebase_storage_bucket
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_firebase_app_id
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=your_measurement_id
NEXT_PUBLIC_FIREBASE_VAPID_KEY=your_fcm_vapid_key
```

### Running the App

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Starts the Next.js development server |
| `npm run build` | Builds the production application |
| `npm run start` | Starts the production server after building |
| `npm run lint` | Runs ESLint across the codebase |
| `npx tsc --noEmit` | Runs TypeScript type checking without emitting files |

---

## Architecture & Key Modules

- **API Client (`src/lib/api-client.ts`)**: Centralized Axios instance configured with `NEXT_PUBLIC_API_URL`, automatic Bearer token injection from cookies, and standardized error handling.
- **Mutation & Query Pattern (`src/hooks/api/use-api-mutation.ts`, `src/features/*`)**: Domain hooks built on TanStack React Query with automatic query key invalidation and support for optimistic updates (e.g., profile name updates).
- **Theming & Design System**: Built around NexaHome's primary teal (`#005864`), neutral card surfaces (`#F8F8F8` / `#F9FAFA`), and `Plus Jakarta Sans` typography.

---

## Authentication & Routing

Route access is managed by `src/proxy.ts`:
- **Public Routes**: `/login`, `/sign-up`, `/verification`, `/terms`, `/privacy`
- **Onboarding Guards**: Authenticated users without a completed profile (`isProfileCompleted`) or address (`hasAddress`) are redirected to `/profile` or `/profile/add-address` before accessing `/dashboard`.
- **Protected Routes**: Unauthenticated requests to main routes redirect to `/login`.
