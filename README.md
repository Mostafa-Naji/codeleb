# 🧠 CodeLeb

[**Try CodeLeb**](https://codeleb.vercel.app/) · [Courses](https://codeleb.vercel.app/courses) · [Local setup](#local-setup)

![Next.js](https://img.shields.io/badge/Next.js-16-black) ![React](https://img.shields.io/badge/React-19-087EA4) ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6) ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1)

### Learn to Code. Complete Challenges. Level Up.

![CodeLeb Homepage](codeleb.png)

CodeLeb is a gamified programming education platform designed to make learning programming fun, interactive, and rewarding.

It combines structured learning paths, interactive exercises, coding challenges, and an XP-based progression system to help learners improve their programming skills — from **Beginner** to **Legend**.

---

## ✨ Features

### 📚 Structured Learning Paths
- Learn popular programming languages, including JavaScript, Python, Java, C++, Go, PHP, and more.
- Follow structured courses divided into sections and lessons.
- Practice through interactive exercises and examples.
- Track your learning progress.

### 💻 Interactive Coding Challenges
- Solve programming problems directly within the platform.
- Write and test code using an integrated code editor.
- Explore multiple programming languages.
- Practice with problem descriptions, input/output examples, and test cases.
- Choose challenges based on difficulty:
  - 🟢 Easy
  - 🟡 Medium
  - 🔴 Hard

### 🕹️ Gamified Learning
- Earn XP by completing learning activities and challenges.
- Level up as you make progress.
- Maintain your daily learning streak.
- Track completed sections and challenges.
- Compete with other learners through the leaderboard.

### 🏆 Rank System

Progress through seven ranks as you develop your programming skills:

| Rank | Level |
|---|---|
| 🐣 Beginner | Starting your journey |
| 👶 Junior | Building programming fundamentals |
| 💻 Mid | Developing stronger coding skills |
| 🧠 Senior | Improving problem-solving abilities |
| ⚔️ Expert | Advancing your programming knowledge |
| 🔥 Master | Demonstrating advanced skills |
| 🏆 Legend | Reaching the highest rank |

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 16, React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS 4 |
| Backend | Next.js API Routes & Server Actions |
| Database | PostgreSQL |
| Database Hosting | Neon |
| ORM | Prisma |
| Authentication | Clerk |
| Code Editor | CodeMirror |
| Code Execution | Piston API |
| Icons | Lucide React, Heroicons |

---

## 🏗️ Project Structure

```text
codeleb/
├── app/              # Application pages and API routes
├── components/       # Reusable UI components
├── constants/        # Application constants
├── lib/              # Utilities and shared logic
├── prisma/           # Database schema and migrations
├── public/           # Static assets
├── types/            # TypeScript type definitions
├── package.json
└── README.md
```

---

## Local setup

Use Node.js 22 or 24, npm, a separate PostgreSQL development database and a Clerk application with verified email addresses enabled.

```bash
git clone https://github.com/Mostafa-Naji/codeleb.git
cd codeleb
npm ci
cp .env.example .env
```

On Windows PowerShell use `Copy-Item .env.example .env`. Set the following values in `.env`.

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Server-side PostgreSQL connection string |
| `CLERK_SECRET_KEY` | Private Clerk credential |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Browser-facing Clerk key |
| `NEXT_PUBLIC_BASE_URL` | This instance’s origin, without a trailing slash |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` and `NEXT_PUBLIC_CLERK_SIGN_UP_URL` | Local routes for sign-in and registration |

Keep credentials out of Git. Use a fresh development database for the migrations. Course content requires separate data.

```bash
npx prisma generate
npx prisma migrate deploy
npm run dev
```

Open [localhost:3000](http://localhost:3000). Challenge submissions send source code to the Piston execution service. Do not include secrets or personal data in submissions.

### Privacy and testing

The public leaderboard returns a display name, avatar, profile ID, level and XP. Profile updates use the signed-in Clerk account, and the server grades exercises without sending the answer key to the browser.

Run `npm test` to check these boundaries with synthetic records and mocked services. The tests require no production credentials.

---

## 📦 Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Generate Prisma Client and build the application |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint |
| `npm test` | Check profile access, leaderboard privacy and exercise grading |

---

## 🎯 Project Goal

CodeLeb aims to make programming education more engaging by combining structured learning with hands-on coding practice and gamification.

Instead of simply reading tutorials, learners can practice, solve problems, track their progress, and grow through a rewarding learning experience.

---

## Project credits

CodeLeb was developed collaboratively by the [original CodeLeb team](https://github.com/AZZAM-K/codeleb). [Mostafa Naji](https://github.com/Mostafa-Naji) was a member of the original development team. See the [original repository’s contributor history](https://github.com/AZZAM-K/codeleb/graphs/contributors) for individual commit attribution.

Subsequent changes in this repository include the project walkthrough, homepage screenshot, privacy improvements, and regression tests.
