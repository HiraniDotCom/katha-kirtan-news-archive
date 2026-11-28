# Swaminarayan Original Sampraday Archive

A curated web archive of popular YouTube content dedicated to followers of the **Swaminarayan Original Sampraday of Sanatan Dharma**, as established and ordained by **Shree Sahajanand Swami**. This platform organizes spiritual media and live streams while allowing community members to suggest new videos for admin review.

## ✨ Features

* **Categorized Video Archive:** Browse curated YouTube videos organized into **Katha**, **Kirtan**, **News/Updates**, and **Live Darshan**.
* **Community Suggestions:** Open submission flow enabling any devotee or visitor to suggest YouTube links for inclusion in the archive.
* **Admin Moderation via Google Sign-In:** Authenticated admin dashboard powered by Firebase Google Sign-In to review suggestions, add new content, and delete entries.
* **Responsive Interface:** Built with Tailwind CSS and Next.js for fast, responsive viewing across desktop and mobile devices.

## 🛠️ Tech Stack

* **Framework:** [Next.js](https://nextjs.org) (App Router)
* **Language:** [TypeScript](https://typescriptlang.org)
* **Styling:** [Tailwind CSS](https://tailwindcss.com)
* **Database & Auth:** [Firebase](https://google.com) (Cloud Firestore & Google Authentication)
* **Email Notifications:** [EmailJS](https://emailjs.com)

## 🚀 Getting Started

### Prerequisites

* Node.js (v18 or higher)
* npm, yarn, or pnpm
* A Firebase project with **Firestore Database** and **Authentication (Google Provider)** enabled
* An [EmailJS](https://emailjs.com) account with a configured email service and template

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/HiraniDotCom/katha-kirtan-news-archive
   cd katha-kirtan-news-archive
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Environment Variables:**
   Create a `.env.local` file in the root directory and add your Firebase and EmailJS configuration keys:
   ```env
   # Firebase Configuration
   NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project_://firebaseapp.com
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project_://appspot.com
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id

   # EmailJS Configuration (User Suggestions)
   NEXT_PUBLIC_EMAILJS_SERVICE_ID=your_service_id
   NEXT_PUBLIC_EMAILJS_TEMPLATE_ID=your_template_id
   NEXT_PUBLIC_EMAILJS_PUBLIC_KEY=your_public_key
   ```

4. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser to view the application.

## 🔒 Firebase Security Rules

Configure your Firestore Security Rules so that anyone can view approved videos and submit suggestions, while only authorized admin Google accounts can publish or delete content:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Helper function to verify admin email
    function isAdmin() {
      return request.auth != null && request.auth.token.email in [
        'your-admin-email@gmail.com'
      ];
    }

    // Published archive items (Katha, Kirtan, News/Updates, Live Darshan)
    match /videos/{document=**} {
      allow read: if true;
      allow create, update, delete: if isAdmin();
    }

    // Community-submitted YouTube suggestions
    match /suggestions/{document=**} {
      allow create: if true;
      allow read, update, delete: if isAdmin();
    }
  }
}
```

## 📁 Project Structure

```text
├── app/                  # Next.js App Router pages, layouts, and API routes
├── public/               # Static assets and icons
├── .env.local            # Local environment variables (git-ignored)
├── next.config.ts        # Next.js configuration
├── package.json          # Project dependencies and scripts
└── tsconfig.json         # TypeScript configuration
```

## 🤝 Contributing

Community members can suggest relevant Katha, Kirtan, News/Updates, or Live Darshan YouTube links directly through the app's suggestion feature. For code improvements or bug fixes, please open an issue or submit a pull request on [GitHub](https://github.com/HiraniDotCom/katha-kirtan-news-archive).

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).
