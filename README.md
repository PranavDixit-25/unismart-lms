# UniSmart LMS

UniSmart is a modern, AI-powered Learning Management System (LMS) designed to streamline academic operations. It empowers administrators to manage faculty and students, and provides faculty members with intuitive dashboards for tracking attendance, managing class schedules, and gaining AI-driven insights.

![UniSmart Dashboard Preview](https://via.placeholder.com/1200x600?text=UniSmart+LMS)

## 🚀 Key Features

- **Dual Portals**: Dedicated, secure login experiences for both Administrators and Faculty members.
- **Smart Attendance Tracking**: Easy-to-use interfaces for faculty to track and analyze student attendance.
- **Dynamic Class Scheduling**: Admins can seamlessly schedule classes for faculty, which automatically sync to the faculty's personal daily dashboard.
- **Gemini AI Chat Widget**: An integrated floating AI assistant powered by Google's `gemini-1.5-flash-latest` model. It offers conversational help across the entire dashboard.
- **Excel Bulk Upload**: Efficiently import large batches of student records directly via Excel spreadsheets.
- **Responsive Design**: A sleek, modern UI built with Tailwind CSS, featuring glassmorphism elements and smooth micro-animations.

## 🛠️ Technology Stack

**Frontend (Client)**
- React.js 19
- Vite (Fast build tool)
- Tailwind CSS (Styling & Design System)
- React Router (Navigation)
- React Markdown (For formatting AI chat responses)

**Backend (Server)**
- Node.js & Express.js
- MongoDB & Mongoose (Database)
- JSON Web Tokens (JWT) for secure authentication
- `@google/generative-ai` (Google AI Studio SDK)
- `exceljs` (For spreadsheet processing)
- `bcryptjs` (Password hashing)

## ⚙️ Getting Started

### Prerequisites
- Node.js (v18 or higher recommended)
- MongoDB Atlas Account (or local MongoDB instance)
- Google AI Studio Account (for the Gemini API key)

### Installation

1. **Clone the repository** (or navigate to your local folder):
   ```bash
   cd unismart
   ```

2. **Install Backend Dependencies**:
   ```bash
   cd server
   npm install
   ```

3. **Install Frontend Dependencies**:
   ```bash
   cd ../client
   npm install
   ```

### Environment Variables

You need to create a `.env` file in the `server` directory and configure the following variables:

```env
# server/.env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=7d
PORT=5000
NODE_ENV=development

# Email configs (if applicable)
EMAIL_USER=your_email@example.com
EMAIL_PASS=your_email_password

# Gemini AI API Key
GEMINI_API_KEY=your_google_ai_studio_api_key
```

### Running the Application

To run both the backend and frontend simultaneously, you will need two separate terminal windows.

**Terminal 1 (Start the Backend Server):**
```bash
cd server
npm run dev
```
*(The server will start on `http://localhost:5000`)*

**Terminal 2 (Start the Frontend Client):**
```bash
cd client
npm run dev
```
*(The client will start on `http://localhost:3000`)*

---

## 🏗️ How I Built This

The development of UniSmart was an iterative process focused on solving core academic management challenges while maintaining a premium aesthetic.

1. **Foundation**: Started by setting up the MERN stack architecture, linking a robust Express API with MongoDB Atlas, and scaffolding a Vite React app.
2. **Authentication**: Implemented strict JWT-based role authorization to separate Admin capabilities from Faculty views.
3. **Core Modules**: Built out RESTful routes for `Users`, `Students`, `Faculty`, and `Schedules`. Ensured MongoDB references accurately linked students to assigned professors.
4. **UI/UX Polish**: Leveraged Tailwind CSS to build a highly interactive, responsive dashboard avoiding generic colors in favor of customized palettes.
5. **AI Integration**: Registered for Google AI Studio, integrated the `@google/generative-ai` SDK, and designed a custom floating chat widget to act as a 24/7 institutional assistant. 
6. **Troubleshooting**: Handled real-world network challenges like MongoDB IP Whitelisting conflicts and Gemini API role-history constraints.
