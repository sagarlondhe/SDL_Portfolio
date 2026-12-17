# Sagar Londhe — Full-Stack Developer Portfolio

A production-ready personal portfolio built with **Next.js (App Router)**, **React**, **TypeScript**, **Tailwind CSS**, **Motion**, and **Lucide React**, featuring a dark/light theme system, centralized resume-verified data, and a protected **CV Management & Dynamic Resume Upload System**.

---

## Technology Stack

- **Framework:** Next.js 15 (App Router) + React 19 + TypeScript
- **Styling:** Tailwind CSS v4 + CSS custom properties for Light/Dark themes
- **Animations:** Motion (`motion/react`) respecting `prefers-reduced-motion`
- **Icons:** Lucide React
- **CV Persistent Storage:** `@vercel/blob` (production) with local filesystem fallback (`./storage/cv`) for local development
- **Deployment Target:** Vercel

---

## Project Structure

```text
├── public/
│   └── resume/
│       └── Sagar_Londhe_Resume.pdf          # Bundled fallback CV PDF
├── postman/
│   ├── Sagar_Portfolio_CV_API.postman_collection.json
│   └── Sagar_Portfolio_CV_API.postman_environment.json
├── src/
│   ├── app/
│   │   ├── admin/cv/page.tsx                # Protected Admin CV Management Console
│   │   ├── api/
│   │   │   ├── admin/auth/{login,logout,session}/route.ts
│   │   │   ├── admin/cv/upload/route.ts
│   │   │   ├── admin/cv/history/route.ts
│   │   │   └── admin/cv/[id]/{route,publish/route}.ts
│   │   ├── api/contact/route.ts             # Contact form API (Resend or mailto fallback)
│   │   ├── api/cv/{latest,download}/route.ts
│   │   ├── globals.css
│   │   ├── layout.tsx                       # SEO metadata & anti-flash theme script
│   │   └── page.tsx
│   ├── components/                          # Reusable UI sections & modals
│   ├── data/portfolio.ts                    # Centralized editable portfolio content
│   ├── lib/
│   │   ├── admin-auth.ts                    # Bearer token + HMAC HttpOnly session auth
│   │   ├── api-response.ts                  # Consistent API responses & sanitization
│   │   ├── cv-storage.ts                    # Persistent CV storage (Vercel Blob / local)
│   │   ├── cv-validation.ts                 # Filename, date, PDF magic bytes & size checks
│   │   └── utils.ts
│   └── types/portfolio.ts
└── tests/                                   # Automated unit & validation tests
```

---

## Local Development Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local` and set your secrets:

```bash
cp .env.example .env.local
```

Key variables:
- `ADMIN_TOKEN`: Strong random secret (min 8 chars) used for `/admin/cv` and Postman API calls.
- `CV_MAX_FILE_SIZE_MB`: Maximum upload size in MB (default: `5`).
- `BLOB_READ_WRITE_TOKEN`: Optional locally (defaults to `./storage/cv`), **required on Vercel** for persistent CV uploads.
- `RESEND_API_KEY`: Optional. When omitted, the contact form gracefully offers a pre-filled `mailto:` fallback instead of pretending to send an email.

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the portfolio and [http://localhost:3000/admin/cv](http://localhost:3000/admin/cv) for the Admin CV Management Console.

---

## Testing & Production Build Verification

```bash
npm test         # Run unit & API validation tests
npm run lint     # Run ESLint checks
npm run typecheck # Run TypeScript compiler check
npm run build    # Build production bundle
npm run start    # Serve production build locally
```

---

## Contact Form Integration

`POST /api/contact` validates `fullName`, `email`, `subject`, `message`, and an anti-spam honeypot field, then selects the first configured server delivery provider:
1. **Gmail / Custom SMTP (Nodemailer — Recommended):** Set `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=465`, `SMTP_SECURE=true`, `SMTP_USER=your-gmail`, and `SMTP_PASS=your-16-char-app-password` in `.env.local` or Vercel Environment Variables.
2. **Resend API:** Set `RESEND_API_KEY`, `CONTACT_FROM_EMAIL`, and `CONTACT_TO_EMAIL`.
3. **Web3Forms:** Set `WEB3FORMS_ACCESS_KEY`.
4. **Without a configured provider:** The API returns `{ delivered: false, fallback: "mailto", mailtoUrl }` and the UI presents an explicit **Open Pre-filled Email Draft** button without pretending an email was sent.

You can check active provider detection via `GET /api/contact`.

---

## CV Management System & Postman Testing

### Naming Convention
Uploaded PDFs must match:
`Sagar_MERN_Stack_CV_DD_MMM_YYYY.pdf` (e.g., `Sagar_MERN_Stack_CV_16_Dec_2026.pdf`).

### Endpoints
- `POST /api/admin/cv/upload` — Upload PDF (`multipart/form-data`, fields: `file`, optional `publish`)
- `GET /api/cv/latest` — Public metadata for the active published CV
- `GET /api/cv/download` — Public binary PDF download of the active CV
- `GET /api/admin/cv/history` — List all historical CV versions (Admin)
- `PATCH /api/admin/cv/:id/publish` — Publish a specific version (only one active at a time)
- `DELETE /api/admin/cv/:id` — Delete a CV version

### Using Postman
1. Import `postman/Sagar_Portfolio_CV_API.postman_collection.json` and `postman/Sagar_Portfolio_CV_API.postman_environment.json`.
2. Set `BASE_URL` (e.g., `http://localhost:3000`) and `ADMIN_TOKEN` in the environment.
3. For **1. Upload New CV**, open **Body → form-data**, select your `.pdf` file on the `file` row, and send.

---

## Updating Portfolio Content

All personal information, skills, work experience, projects, education, and social links live in:
`src/data/portfolio.ts`

- **Add Live Demo / GitHub Links to Projects:** Replace `liveDemoUrl: null` or `githubUrl: null` on any project entry in `src/data/portfolio.ts` with the live URL string.
- **Update Resume via UI or API:** Use `/admin/cv` or `POST /api/admin/cv/upload` without modifying code. To update the static fallback PDF, replace `public/resume/Sagar_Londhe_Resume.pdf`.

---

## Deploying to Vercel

1. Push this repository to GitHub.
2. Import the repository in **Vercel**.
3. In Vercel Project Settings → **Storage**, create a **Vercel Blob** store (which automatically provisions `BLOB_READ_WRITE_TOKEN`).
4. Add environment variables in Vercel Project Settings:
   - `ADMIN_TOKEN`
   - `NEXT_PUBLIC_SITE_URL` (your Vercel URL)
   - `RESEND_API_KEY` (optional, for direct contact emails)
5. Deploy. Vercel runs `npm run build` automatically.
