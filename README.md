# 🧠 CodeLeb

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

## 🚀 Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js
- npm
- PostgreSQL database
- Git

You will also need the required authentication and database configuration for the project.

### 1. Clone the repository

```bash
git clone https://github.com/Mostafa-Naji/codeleb.git
cd codeleb
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root and configure the environment variables required by the application.

Do not commit your `.env` file or expose secret keys.

### 4. Generate Prisma Client

```bash
npx prisma generate
```

### 5. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📦 Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Generate Prisma Client and build the application |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint |

---

## 🎯 Project Goal

CodeLeb aims to make programming education more engaging by combining structured learning with hands-on coding practice and gamification.

Instead of simply reading tutorials, learners can practice, solve problems, track their progress, and grow through a rewarding learning experience.

---

## 👨‍💻 Author

**Mostafa Naji**

- GitHub: [@Mostafa-Naji](https://github.com/Mostafa-Naji)

---

⭐ If you find CodeLeb interesting, consider giving the repository a star!
