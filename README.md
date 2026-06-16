# ⏱️ StudyFlow — Peak Performance & Focus Tracker

[![Vite Build](https://img.shields.io/badge/Build%20Tool-Vite-646CFF?style=for-the-badge&logo=vite)](https://vitejs.dev/)
[![React Version](https://img.shields.io/badge/Built%20with-React%2018-blue?style=for-the-badge&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/Typed%20with-TypeScript-3178C6?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![TailwindCSS](https://img.shields.io/badge/Styled%20with-TailwindCSS-06B6D4?style=for-the-badge&logo=tailwindcss)](https://tailwindcss.com/)

StudyFlow is a high-performance, single-page web application designed for students and developers to optimize study cycles, track work sessions, and view performance insights in real time. 

Built with **React 18**, **TypeScript**, and **Tailwind CSS**, the application features a dark glassmorphic design system tailored for modern monitors.

---

## 🚀 Key Modules & Features

*   **🍅 Pomodoro Focus Engine**: 
    *   Pre-configured intervals for **Work (25m)**, **Short Break (5m)**, and **Long Break (15m)**.
    *   SVG circular progress ring demonstrating smooth visual feedback.
    *   Self-contained audio alarm alerts utilizing the browser **Web Audio API** (no external media dependencies).
*   **📋 LocalStorage-Backed Task Tracker**:
    *   Add, complete, and delete tasks with automatic state synchronization to your browser's persistent database.
    *   Select category tags (`Study`, `Coding`, `Research`, `Intern`) to group active workloads.
    *   Dynamic session progress calculator (e.g. `67% Done` metric overlay).
*   **📊 Performance Metrics Dashboard**:
    *   **Focus Minutes Tracker**: Tracks cumulative study minutes.
    *   **Task Logs**: Tracks total tasks completed.
    *   **Daily Score Rating**: Renders a dynamic productivity rating (e.g. `🔥 Elite`, `⚡ Good`, `🌱 Starting`) depending on cumulative minutes.
*   **💡 Dynamic Study Insights**:
    *   Integrated slider rotating proven learning methodologies (Feynman Technique, Active Recall, Spaced Repetition).

---

## 📂 Project Structure

```
studyflow/
├── public/                     # Static assets
├── src/
│   ├── assets/                 # SVGs and logo resources
│   ├── App.tsx                 # Core application engine, UI & Pomodoro logic
│   ├── index.css               # Tailwind CSS directives & global scrollbars
│   ├── main.tsx                # Client-side render entrypoint
│   └── vite-env.d.ts           # Vite TypeScript types definition
├── index.html                  # HTML entrypoint & metadata tags
├── package.json                # Project configurations & dependency tree
├── postcss.config.js           # PostCSS compiler configuration
├── tailwind.config.js          # Tailwind design system tokens
├── tsconfig.json               # Main TypeScript compiler configuration
├── vite.config.ts              # Vite compiler config
└── README.md                   # Project documentation
```

---

## ⚙️ Setup & Local Installation

### Prerequisites
*   [Node.js](https://nodejs.org/) (v16.x or higher)
*   [npm](https://www.npmjs.com/) (Package manager)

### Steps

1.  **Clone the Repository**:
    ```bash
    git clone https://github.com/Lakshayg136/studyflow.git
    cd studyflow
    ```

2.  **Install Dependencies**:
    ```bash
    npm install
    ```

3.  **Run Development Server**:
    ```bash
    npm run dev
    ```
    This launches the local server at `http://localhost:5173/`.

4.  **Create Production Bundle**:
    ```bash
    npm run build
    ```
    Creates optimized static files inside the `dist/` directory, ready to be hosted on Vercel or Netlify.

---

## 👨‍💻 Developer & Author

*   **Lakshay Gupta** — Computer Science student at Chandigarh University & Technical Intern at Maruti Suzuki.
*   **Email**: [lakshayg136@gmail.com](mailto:lakshayg136@gmail.com)
*   **Portfolio**: [personal-portfolio-tau-hazel-19.vercel.app](https://personal-portfolio-tau-hazel-19.vercel.app/)

---

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.
