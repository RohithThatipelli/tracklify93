# Tracklify

**Tracklify** is a premium, full-stack MERN application tailored to bridge the workflow between **Freelancers** and **Clients**. It allows freelancers to manage projects, track time dynamically, and generate professional PDF invoices that clients can pay directly using a Razorpay integration. 

---

## ⚡ Key Features

**For Freelancers:**
- 🖌️ **Modern Dashboard**: Track total earnings, active projects, and logged hours visually.
- 🕒 **Dynamic Time Tracking**: Start, pause, or manually log your hours with a live timer widget and animated rings.
- 🧾 **1-Click Invoice Generation**: Auto-calculate hours × rate and instantly download styled PDF receipts or submit them to clients.
- 🗂️ **Project Management**: View and organize assignments, manage your profile skills, and see client contacts.

**For Clients:**
- 🏢 **Client Dashboard**: Maintain complete financial oversight showing total invoices mapped against paid vs. unpaid statuses.
- 👥 **Freelancer Discovery**: Search and organize hired freelancers.
- 💳 **Direct Checkout**: View pending freelancer invoices and securely pay them live via **Razorpay**.

---

## 🛠️ Technology Stack

- **Frontend:** React.js, Tailwind CSS (Glassmorphic Design), React Router DOM, Lucide Icons, Axios, React Hot Toast.
- **Backend:** Node.js, Express.js, JWT Authentication, bcryptjs.
- **Database:** MongoDB (Mongoose Schema mapping).
- **Core Integrations:** `pdfkit` (invoice generation), `razorpay` (payment gateway handling).
- **Dev-Ops:** `concurrently` (unified local spin-up target).

---

## 🚀 Getting Started Locally

### 1. Requirements
Ensure you have the following installed on your machine:
- [Node.js](https://nodejs.org/en/) (v16.14.0 or above)
- [MongoDB](https://www.mongodb.com/) (running on `localhost:27017` or Atlas link)

### 2. Environment Setup

**Backend `backend/.env`:**
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/tracklify
JWT_SECRET=super_secret_jwt_key
RAZORPAY_KEY_ID=your_razorpay_key_here
RAZORPAY_KEY_SECRET=your_razorpay_secret_here
NODE_ENV=development
```

**Frontend `frontend/.env`:**
```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_RAZORPAY_KEY=your_razorpay_key_here
```

### 3. Installation & Run

We use unified `npm` scripts to bootstrap the whole application seamlessly.

```bash
# 1. Install dependencies for the root, frontend, and backend folders
npm run install:all

# 2. Run the application (Localhost:3000 mapping to Localhost:5000)
npm start
```

*(Note: If MongoDB is absent or offline, an In-Memory testing database automatically initializes and creates sample user accounts.)*

---

## 📁 Project Structure

```bash
tracklify/
│
├── backend/                  # Express.js Server
│   ├── config/               # Database connection strings (db.js)
│   ├── controllers/          # API Route Logic (auth, invoice, client)
│   ├── middleware/           # JWT Route Guards
│   ├── models/               # Mongoose definitions (User, Project, TimeLog)
│   └── routes/               # API Endpoints
│
├── frontend/                 # React Application
│   ├── public/               
│   ├── src/                  
│   │   ├── components/       # Reusable UI (Navbar, Sidebar, Layout)
│   │   ├── pages/            # Core Pages (Dashboards, Registration, Timers)
│   │   └── services/         # Axios interceptors handling API flow
│   └── tailwind.config.js    # Custom brand colors & class mapping
│
└── package.json              # Unified workflow runner
```

## 🔒 Security
- Passwords are encrypted on submission using `bcryptjs`.
- Session persistence is strictly managed through encrypted `JWT` bearer tokens. Routes missing local storage keys forcibly navigate to the root domain.

## ✨ Designed & Orchestrated
Engineered to operate securely and feel like a modern, fully scaled micro-SaaS ecosystem.
