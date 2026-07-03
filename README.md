<div align="center">

# ⚔️ Strike Frontier

**A tactical browser-based shooter game built with React, Express & Socket.IO**

[![Live Demo](https://img.shields.io/badge/Play-Live_Demo-red?style=for-the-badge)](http://localhost:3000)
[![GitHub](https://img.shields.io/badge/GitHub-Repository-181717?style=for-the-badge&logo=github)](https://github.com/Bhanu-3479/Strike-Frontier)

</div>

---

## 🎮 About

**Strike Frontier** is a fast-paced, top-down tactical shooter game playable directly in the browser. Command your operator through increasingly challenging missions, eliminate hostile targets, earn credits, and climb the global leaderboard — all with real-time multiplayer updates.

## ✨ Features

- **🕹️ Tactical Gameplay** — Move your operator and shoot enemies across progressively harder levels with dynamic enemy AI (sine, bounce, and random movement patterns)
- **📱 Cross-Platform Controls** — Full keyboard support for desktop (WASD/Arrow keys + Space) and virtual joystick + fire button for mobile/tablet
- **🏪 Armory & Marketplace** — Purchase and equip weapons (Pistol, SMG, Shotgun, Plasma Rifle) with unique damage and fire rate stats
- **👤 Character Customization** — Unlock and equip character skins and tactical gear in the Barracks
- **📋 Daily Missions** — Randomly generated daily objectives (kills, score, levels) with credit rewards that reset every 24 hours
- **🏆 Global Leaderboard** — Real-time leaderboard powered by Socket.IO with live score broadcasting
- **📊 Personal Records** — Track your highest score across all missions
- **💾 Persistent Progress** — User profiles saved locally and synced to a PostgreSQL database via Prisma ORM
- **🎵 Dynamic Audio** — Procedurally generated sound effects using the Web Audio API (shoot, hit, reward sounds)
- **🔐 Multi-Account Support** — Multiple user profiles stored locally with server-side sync

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 19, TypeScript, Tailwind CSS v4, Motion (Framer Motion), Lucide Icons |
| **Backend** | Express.js, Socket.IO, Node.js |
| **Database** | PostgreSQL with Prisma ORM (pg adapter) |
| **Build Tools** | Vite, esbuild, tsx |
| **Dev Tools** | TypeScript, ESLint |

## 📁 Project Structure

```
strike-frontier/
├── src/
│   ├── components/
│   │   ├── AuthScreen.tsx      # Login/registration screen
│   │   ├── MainMenu.tsx        # Main hub with navigation
│   │   ├── GameScreen.tsx      # Core game loop & rendering
│   │   ├── Marketplace.tsx     # Weapon & skin shop
│   │   ├── Customize.tsx       # Loadout/equipment screen
│   │   ├── Leaderboard.tsx     # Real-time global rankings
│   │   ├── DailyMissions.tsx   # Daily objectives panel
│   │   └── Records.tsx         # Personal best records
│   ├── hooks/
│   │   └── useGameStore.ts     # Central state management
│   ├── lib/
│   │   └── audio.ts            # Web Audio API sound engine
│   ├── App.tsx                 # Root component & routing
│   ├── main.tsx                # React entry point
│   ├── types.ts                # TypeScript interfaces
│   ├── constants.ts            # Game config, weapons, skins
│   └── index.css               # Global styles
├── server.ts                   # Express + Socket.IO server
├── prisma/
│   └── schema.prisma           # Database schema
├── package.json
├── tsconfig.json
├── vite.config.ts
└── index.html
```

## 🚀 Getting Started

### Prerequisites

- **Node.js** (v18 or higher)
- **PostgreSQL** database (optional — the app works without it using local storage)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/Bhanu-3479/Strike-Frontier.git
   cd Strike-Frontier
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**

   Create a `.env` file in the root directory:
   ```env
   DATABASE_URL="postgresql://user:password@host:5432/dbname?sslmode=verify-full"
   ```
   > **Note:** The database is optional. The game will run with local storage if `DATABASE_URL` is not set.

4. **Run in development mode**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build

```bash
npm run build
npm start
```

## 📜 Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server with hot reload |
| `npm run build` | Generate Prisma client, build frontend (Vite) & backend (esbuild) |
| `npm start` | Run the production build |
| `npm run lint` | Type-check with TypeScript |
| `npm run clean` | Remove the `dist/` directory |

## 🎯 How to Play

1. **Enter your callsign** on the login screen
2. **Hit Deploy** from the main menu to start a mission
3. **Desktop:** Move with `A/D` or `←/→` keys, shoot with `Space` or click
4. **Mobile:** Use the virtual joystick to move, tap the red fire button to shoot
5. **Eliminate all targets** to complete the level and earn credits
6. **Claim your rewards** and use credits to buy weapons and skins in the Armory
7. **Complete daily missions** for bonus credits
8. **Climb the leaderboard** and set new personal records!

## 🤝 Contributing

Contributions are welcome! Feel free to open issues or submit pull requests.

## 📄 License

This project is licensed under the [Apache-2.0 License](LICENSE).

---

<div align="center">
  <sub>Built with ❤️ by <a href="https://github.com/Bhanu-3479">Bhanu</a></sub>
</div>
