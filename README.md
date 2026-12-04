<div align="center">

  <img src="public/beauty-aura-logo.png" alt="BeautyAura.ai Logo" width="128" height="128" style="border-radius: 28px; box-shadow: 0 10px 30px rgba(255, 85, 0, 0.25);" />

  # BeautyAura.ai
  ### Next-Gen AI Virtual Try-On, Beauty, Hair, Skin & Creative Photo Studio

  [![Next.js](https://img.shields.io/badge/Next.js-16.5.0-black?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
  [![React](https://img.shields.io/badge/React-19.3.0-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
  [![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4.0-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
  [![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
  [![Supabase](https://img.shields.io/badge/Backend-Supabase%20Postgres-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com)
  [![Stripe](https://img.shields.io/badge/Payments-Stripe%20Subscriptions-635BFF?style=for-the-badge&logo=stripe&logoColor=white)](https://stripe.com)
  [![Vercel](https://img.shields.io/badge/Deploy-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://vercel.com)

  <p align="center">
    <b>BeautyAura.ai</b> is a high-performance, studio-grade AI imaging suite designed for fashion brands, creators, digital models, and e-commerce platforms. Built on Next.js 16 (App Router & Turbopack), Supabase (Postgres + RLS + Storage + Auth), and YouCam's streamable MCP neural engines.
  </p>

  [Features](#-core-ai-studios) • [Architecture](#-architecture--tech-stack) • [Quickstart](#-quickstart--local-development) • [Environment Setup](#-environment-variables) • [Deployments](#-deployment)

</div>

---

## 🌟 Overview

BeautyAura.ai brings studio-quality generative AI tools into a single, unified luxury interface. Users can upload high-resolution portraits or fashion imagery, apply specialized neural transformations with real-time Before / After interactive split comparisons, manage their credit balance, and export pristine 4K results with commercial usage rights.

---

## 🎨 Core AI Studios

BeautyAura is organized into 5 dedicated, full-featured creative studios:

### 1. 💄 AI Beauty Studio (`/dashboard/beauty`)
* **AI Look Virtual Try-On:** Instant full-glam makeover patterns with realistic lip textures, eye shadow, and complexion harmony.
* **AI Makeup Transfer:** Extract and apply makeup style from any reference editorial look onto the target portrait.
* **AI Eye Color Try-On:** Realistic iris color and lens pattern virtual try-on.

### 2. 👗 AI Fashion Studio (`/dashboard/fashion`)
* **Virtual Clothes Try-On:** Photorealistic apparel try-on preserving fabric drape, lighting, and garment texture.
* **Luxury Bags & Accessories:** Intelligent placement of designer handbags with shadow simulation.
* **Designer Shoes Try-On:** Ankle-and-foot keypoint alignment for footwear previews.
* **Hats & Headwear:** Multi-angle headwear alignment for caps, hats, and beanies.

### 3. 💇 AI Hair & Beard Studio (`/dashboard/hair-beard`)
* **AI Hair Color Try-On:** Single-shade and multi-tone balayage / highlights with shine preservation.
* **Hairstyle Try-On:** Long waves, sleek bobs, pixie cuts, buzz cuts, and afro textures.
* **AI Beard Style Generator:** Realistic stubble, full beards, goatees, and tailored facial hair.

### 4. 🌟 AI Skin, Face & Body Studio (`/dashboard/skin-face`)
* **3D Body Reshape:** Natural silhouette sculpting with posture and perspective preservation.
* **AI Smile Enhancer:** Gentle, natural smile synthesis with photorealistic tooth whitening.
* **AI Aging Simulation:** Future and past age forecasting powered by generational facial genetics.
* **AI Abs Filter:** Realistic core definition with muscle shading that matches original lighting.

### 5. 🪄 AI Extras Studio (`/dashboard/extras`)
* **Object Removal Pro:** Interactive canvas brush with smart neural inpainting.
* **Background Removal & Studio Cutout:** One-click subject isolation with studio replacement gradients.
* **Photo Colorize:** Vibrant historical and vintage image color restoration with multi-variant options.
* **Image Extender / Outpainting:** Generative aspect expansion for social media banners, reels, and stories.

---

## ⚡ Technical Highlights & Key Features

* **Real-Time Before / After Split Slider:** Interactive split viewport enabling pixel-level comparison between original and transformed imagery.
* **Ultra-HD 4K Canvas Export:** Zero-compression downloads ready for digital ads, print media, and social platforms.
* **Proactive JWT Session Keep-Alive:** Advanced auth synchronization (`lib/auth-context.tsx`) powered by `@supabase/ssr` that refreshes sessions on tab focus, window visibility changes, and background intervals.
* **Zero-Flash Route Protection (`proxy.ts`):** High-speed Next.js 16 proxy/middleware verifying Supabase session cookies to prevent login flashes and redirect loops.
* **Stripe Subscription Billing & Customer Portal:**
  * Free Creator Tier (50 free credits on registration).
  * Basic Plan (\$9.99/mo, 450 credits).
  * Pro Plan (\$24.99/mo, 1,000 credits).
  * Self-service Stripe Customer Portal for 1-click plan upgrades, cancellations, and tax invoice receipts.
* **Idempotent Billing Fulfillment & Auto-Cancellation:** Backend PostgreSQL RPC (`fulfill_subscription_payment`) and Stripe REST API safeguards that eliminate double-crediting and cancel older parallel subscriptions when users upgrade.
* **Automatic Cloud Storage Ingestion:** Every generated asset and sample asset is automatically resolved and stored in Supabase Storage (`generated-images` public bucket) with persistent history tracking in `public.transformations`.

---

## 🏗 Architecture & Tech Stack

```mermaid
flowchart TD
    Client["Next.js 16 Frontend (React 19 + Tailwind v4)"]
    Proxy["Proxy Engine / Middleware (proxy.ts)"]
    Auth["Supabase Auth (OAuth + Email Verification Links)"]
    DB[("Supabase Postgres Database (RLS + Triggers)")]
    Storage[("Supabase Storage (generated-images)")]
    MCP["YouCam MCP Servers (Beauty, Fashion, Creators)"]
    Stripe["Stripe Billing & Customer Portal"]

    Client --> Proxy
    Proxy --> Client
    Client --> Auth
    Client --> DB
    Client --> Storage
    Client --> MCP
    Client --> Stripe
    Stripe --> DB
```

| Layer | Technology | Details |
|---|---|---|
| **Frontend Framework** | [Next.js 16.5.0](https://nextjs.org/) | App Router, Turbopack, Cache Components |
| **UI Library** | [React 19.3.0](https://react.dev/) | React Server Components, Client Studios |
| **Styling** | [Tailwind CSS v4](https://tailwindcss.com/) | Modern CSS variable styling, utility-first |
| **Component Kit** | [shadcn/ui](https://ui.shadcn.com/) | Base UI, Lucide React Icons |
| **Backend as a Service** | [Supabase](https://supabase.com/) | Managed PostgreSQL, Row-Level Security, Storage, Auth |
| **AI Integration** | Streamable JSON-RPC | YouCam Beauty, Fashion & Creators MCP Servers |
| **Payments** | [Stripe](https://stripe.com/) | Subscriptions, Checkout Sessions, Customer Portal |
| **Hosting & CDN** | [Vercel](https://vercel.com/) | Global edge network with SSL & `vercel.json` function config |

---

## 📂 Project Structure

```text
Beauty-Aura-AI/
├── app/
│   ├── api/
│   │   ├── auth/session/route.ts       # Secure session cookie manager
│   │   ├── beauty/generate/route.ts    # Beauty MCP endpoint + Supabase storage caching
│   │   ├── billing/checkout/route.ts   # Stripe Checkout session creator
│   │   ├── billing/portal/route.ts     # Stripe Customer Portal session creator
│   │   ├── billing/sync/route.ts       # Stripe instant fulfillment & deduplication
│   │   ├── extras/generate/route.ts    # Creators MCP endpoint (Inpainting/Cutout)
│   │   ├── fashion/generate/route.ts   # Fashion MCP endpoint (Clothes/Bags/Shoes)
│   │   ├── hair-beard/generate/route.ts# Hair & Beard MCP endpoint
│   │   ├── skin-face/generate/route.ts # Skin, Face & Body MCP endpoint
│   │   └── user/credits/route.ts       # User balance query endpoint
│   ├── auth/callback/page.tsx          # PKCE OAuth & email link callback handler
│   ├── dashboard/
│   │   ├── beauty/page.tsx             # AI Beauty Studio View
│   │   ├── billing/page.tsx            # Billing Studio & Stripe Portal
│   │   ├── extras/page.tsx             # AI Extras Studio View
│   │   ├── fashion/page.tsx            # AI Fashion Studio View
│   │   ├── hair-beard/page.tsx         # AI Hair & Beard Studio View
│   │   ├── projects/page.tsx           # My Transformations History View
│   │   └── skin-face/page.tsx          # AI Skin & Body Studio View
│   ├── forgot-password/page.tsx        # Password reset link request page
│   ├── reset-password/page.tsx         # Password update page (via recovery link)
│   ├── sign-in/page.tsx                # Sign in page
│   ├── sign-up/page.tsx                # Sign up & email verification link page
│   ├── layout.tsx                      # Root Layout with AuthProvider & metadata
│   ├── not-found.tsx                   # Custom luxury 404 error page
│   └── page.tsx                        # Landing page with interactive hero & pricing
├── components/
│   ├── dashboard/                      # Sidebar, top navigation, studio viewports
│   ├── landing/                        # Hero, studios showcase, comparison, pricing
│   └── ui/                             # Buttons, sliders, dialogs, badges, cards
├── lib/
│   ├── auth-context.tsx                # React Auth Context & session keep-alive
│   ├── auth-cookies.ts                 # Client/server session cookie sync
│   ├── supabase.ts                     # Supabase browser & server-admin clients
│   ├── utils.ts                        # Classnames merge & helpers
│   └── youcam-client.ts                # Streamable HTTP JSON-RPC MCP Client
├── public/                             # Static brand assets & sample imagery
├── .env.example                        # Documented environment variables template
├── proxy.ts                            # Next.js 16 route protection engine
├── vercel.json                         # Vercel serverless function duration config
└── tsconfig.json                       # TypeScript configuration
```

---

## 🚀 Quickstart & Local Development

### Prerequisites
* **Node.js**: `v20.x` or `v22.x` (Recommended)
* **Package Manager**: `npm`, `pnpm`, or `yarn`
* **Supabase Project**: [Supabase Dashboard](https://supabase.com/dashboard)
* **Stripe Test Account**: [Stripe Dashboard](https://dashboard.stripe.com)

### 1. Clone the Repository
```bash
git clone https://github.com/SufyanAli-7/Beauty-Aura-AI.git
cd Beauty-Aura-AI
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Setup Environment Variables
Copy the template and fill in your keys:
```bash
cp .env.example .env.local
```
*(See [Environment Variables Reference](#-environment-variables) below for details)*

### 4. Run the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Verify TypeScript & Production Build
```bash
npx tsc --noEmit
npm run build
```

---

## 🔐 Environment Variables

| Variable | Description | Required | Scope |
|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project API URL (e.g. `https://<ref>.supabase.co`) | **Yes** | Client & Server |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase Publishable (`sb_publishable_...`) or Anon Key | **Yes** | Client & Server |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase `service_role` / Secret Key for server API routes | **Yes** | Server Only |
| `STRIPE_TEST_SECRET_KEY` | Stripe Secret Key (`sk_test_...` or `sk_live_...`) | **Yes** | Server Only |
| `NEXT_YOUCAM_API_KEY` | YouCam AI Engine MCP API Key | **Yes** | Server Only |
| `NEXT_YOUCAM_SECRET_KEY` | YouCam RSA Secret Key for MCP handshake | **Yes** | Server Only |
| `NEXT_PUBLIC_APP_URL` | Canonical app URL (e.g. `http://localhost:3000`) | Optional | Client & Server |

---

## 🗄 Database & Backend Configuration

This project uses **Supabase** with PostgreSQL Row-Level Security (RLS):

* **`public.users`**: Stores user plan status, balance (`credits`), and Stripe customer/subscription IDs (auto-populated via `handle_new_user()` trigger on `auth.users`).
* **`public.transformations`**: Stores all past AI transformations with source image, output image URL, tool name, and metadata.
* **`public.billing_transactions`**: Transaction ledger recording purchases, credits added, and Stripe session/invoice references.
* **`public.deduct_user_credits(amount)`** & **`public.get_user_credits()`**: `SECURITY INVOKER` RPC functions respecting user RLS.
* **`public.fulfill_subscription_payment(...)`**: Idempotent subscription fulfillment RPC (`service_role` only) preventing duplicate allotments.
* **Storage Bucket (`generated-images`)**: Publicly readable bucket with authenticated upload/update policies.

---

## 🌐 Deployment

### Deploying to Vercel (Production)

1. Push your repository to GitHub (`main` branch).
2. Import the project in [Vercel](https://vercel.com/new).
3. Add all environment variables from `.env.example` into Vercel **Project Settings → Environment Variables** (set `NEXT_PUBLIC_APP_URL` to your `https://<your-app>.vercel.app` URL).
4. `vercel.json` is pre-configured with `maxDuration: 60` for `app/api/**/generate/route.ts` so long-running YouCam AI generations do not time out.
5. After deploying, add `https://<your-app>.vercel.app/**` to **Supabase Dashboard → Authentication → URL Configuration → Redirect URLs**.

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).

---

<div align="center">
  <sub>Crafted with passion for the future of AI fashion and generative aesthetics.</sub>
</div>
