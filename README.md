# 💻 Institutional Space & Resource Management Platform – Frontend

This is the **React (Vite + TypeScript)** frontend for the Institutional Space & Resource Management Platform (Capstone Project by Team Tech Innovators).  
It provides an intuitive dashboard for students, staff, and admins to manage room bookings, chat, and resource allocation.

---

## ✨ Features
- **Modern React 18** with **Vite** for fast development
- **TypeScript**-based strongly-typed components
- **Tailwind CSS** for responsive UI
- **React Router DOM v6** for clean navigation
- **Axios** integrated with backend APIs
- **Authentication + JWT token storage**
- **Real-time Chat UI** using WebSockets
- **Role-based Dashboards** (Admin / User)
- **Reusable UI components** and clean state management
- **Docker ready** for seamless deployment

---

## 🧠 Tech Stack
| Layer | Technology |
|:------|:------------|
| Framework | React 18 + Vite |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Routing | React Router DOM |
| State Management | React Context / Hooks |
| API | Axios + REST + WebSocket |
| Build | Vite |
| Deployment | Docker / Nginx |

---

## 📁 Folder Structure
```
capstone-frontend/
 ├── src/
 │   ├── api/             # Axios service wrappers
 │   ├── components/      # Shared UI components
 │   ├── pages/           # Page-level components
 │   ├── context/         # Auth & state providers
 │   ├── hooks/           # Custom hooks
 │   ├── utils/           # Helper functions
 │   ├── assets/          # Static assets
 │   └── main.tsx         # App entry point
 ├── public/
 ├── package.json
 ├── tailwind.config.js
 ├── vite.config.ts
 └── README.md
```

---

## ⚙️ Local Setup

### 1️⃣ Prerequisites
- Node.js 20+  
- npm or yarn  

### 2️⃣ Install Dependencies
```bash
npm install
```

### 3️⃣ Configure Environment
Create a `.env` file in the project root:
```
VITE_API_URL=http://localhost:8080
```

### 4️⃣ Run in Development
```bash
npm run dev
```
Frontend runs at → `http://localhost:5173`

---

## 🔗 Backend Integration
The frontend connects automatically to the backend API defined in `VITE_API_URL`.

Example:
```ts
axios.get(`${import.meta.env.VITE_API_URL}/api/rooms`);
```

---

## 🧪 Build for Production
```bash
npm run build
npm run preview
```

---

## 🐳 Docker (optional)
```bash
docker build -t capstone-frontend .
docker run -p 5173:5173 capstone-frontend
```
Or use in a combined `docker-compose.yml` with backend + database.

---

## 📜 License
This project is developed for the Sheridan College 2025 Capstone Program – *Educational Use Only*.
