# MotoLogger

MotoLogger is a premium, minimal, and fully-featured Progressive Web App (PWA) designed to help car owners track their vehicle maintenance, mileage, service logs, and upcoming reminders.

## Live Hosted URL

👉 **App URL:** [https://motologger-ac304.web.app](https://motologger-ac304.web.app)
👉 **Firebase Console:** [https://console.firebase.google.com/project/motologger-ac304/overview](https://console.firebase.google.com/project/motologger-ac304/overview)
## Features
- **Garage Management:** Add, edit, and manage multiple vehicles.
- **Service Logs:** Record maintenance history, costs, and upload receipt images.
- **Reminders:** Set custom reminders for oil changes, brake checks, and more. Track overdue and upcoming tasks.
- **Progressive Web App (PWA):** Installable on Android, iOS, and Desktop browsers with offline caching capabilities.
- **Dark Mode:** A sleek, non-intrusive dark mode that flips the mood of the app.
- **Authentication:** Secure login and profile management using Firebase Authentication.

## Technology Stack
- **Frontend:** React (Vite), Tailwind CSS, React Router
- **Backend/Database:** Firebase (Firestore & Authentication)
- **PWA:** Custom Service Worker, Web App Manifest

## Setup Instructions

To run this project locally, follow these steps:

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed on your machine.

### 1. Clone the repository
```bash
git clone https://github.com/sathikasilva/motologger.git
cd motologger
```

### 2. Install dependencies
```bash
npm install
```

### 3. Environment Variables
Create a `.env` file in the root directory and add your Firebase configuration:
```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

### 4. Run the development server
```bash
npm run dev
```
The application will be available at `http://localhost:5173`.

### 5. Build for Production
```bash
npm run build
```
