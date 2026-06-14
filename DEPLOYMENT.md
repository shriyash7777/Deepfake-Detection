# Deployment Guide: Firebase + Firestore + Vercel

This guide covers deploying your Next.js + TypeScript + Tailwind deepfake detection app with Firebase Authentication and Firestore.

---

## Part 1: Firebase Setup (Step-by-Step)

### Step 1: Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click **"Create a project"**
3. Enter a project name (e.g., "Deepfake Detector")
4. Click **"Continue"**
5. (Optional) Enable Google Analytics; you can toggle it on or off
6. Click **"Create project"**
7. Wait for the project to be created (1-2 minutes)

### Step 2: Register Your Web App

1. In the Firebase Console, go to your project
2. Click the **"<>" icon** (Web) to add a web app
3. Enter an app nickname (e.g., "Deepfake Detector Web")
4. **DO NOT** check "Also set up Firebase Hosting for this app" (you'll deploy via Vercel instead)
5. Click **"Register app"**
6. Firebase will display your **Web App Configuration** — copy the entire config object:
   ```javascript
   {
     apiKey: "AIza...",
     authDomain: "myproject.firebaseapp.com",
     projectId: "myproject-abc123",
     storageBucket: "myproject.appspot.com",
     messagingSenderId: "123456789",
     appId: "1:123456789:web:abc..."
   }
   ```
7. Keep this open — you'll need it in **Codebase Setup** (Step 2)
8. Click **"Continue to console"**

### Step 3: Enable Firebase Authentication (Email/Password)

1. In the Firebase Console, go to **"Build"** → **"Authentication"**
2. Click the **"Get Started"** button
3. Click on the **"Email/Password"** provider
4. Toggle **"Enable"** (the switch should turn blue)
5. Keep **"Email link (passwordless sign-in)"** disabled
6. Click **"Save"**
7. ✅ Email/Password authentication is now enabled

### Step 4: Create a Firestore Database

1. In the Firebase Console, go to **"Build"** → **"Firestore Database"**
2. Click **"Create database"**
3. Select **"Production mode"** (the app enforces security rules)
4. Click **"Next"**
5. Choose a location closest to your users (e.g., **"us-central1"** for North America)
6. Click **"Enable"**
7. Wait for the database to be created (1-2 minutes)

### Step 5: Configure Firestore Security Rules

1. In Firestore, go to the **"Rules"** tab
2. Replace the entire rules with the following **secure rules** for authenticated users only:
   ```firestore
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       // Authenticated users can read/write their own scans
       match /scans/{scanId} {
         allow read, write: if request.auth != null && request.auth.uid == resource.data.userId;
         allow create: if request.auth != null && request.auth.uid == request.resource.data.userId;
       }
       
       // Authenticated users can read/write findings for their own scans
       match /detectionFindings/{findingId} {
         allow read, write: if request.auth != null && 
           get(/databases/$(database)/documents/scans/$(get(resource.data.scanId).data.scanId || '')).data.userId == request.auth.uid;
         allow create: if request.auth != null;
       }
       
       // Deny all other access
       match /{document=**} {
         allow read, write: if false;
       }
     }
   }
   ```
3. Click **"Publish"**
4. ✅ Firestore security rules are now active

---

## Part 2: Codebase Setup

### Step 1: Update Firebase Configuration

1. Open `lib/firebase.ts` in your codebase
2. Replace the `firebaseConfig` object with your actual config from **Part 1, Step 2**:
   ```typescript
   const firebaseConfig = {
     apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || 'YOUR_API_KEY',
     authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || 'your-project.firebaseapp.com',
     projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'your-project-id',
     storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || 'your-project.appspot.com',
     messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || 'YOUR_SENDER_ID',
     appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || 'YOUR_APP_ID',
   }
   ```

### Step 2: Set Environment Variables Locally

1. Create a `.env.local` file in the root of your project (if it doesn't exist)
2. Add your Firebase config as environment variables:
   ```
   NEXT_PUBLIC_FIREBASE_API_KEY=AIza...
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=myproject.firebaseapp.com
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=myproject-abc123
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=myproject.appspot.com
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
   NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abc...
   ```
   - These are prefixed with `NEXT_PUBLIC_` because the app needs them in the browser
   - Replace values with your actual config from **Part 1, Step 2**

### Step 3: Verify Firestore Collections

The app expects these Firestore collections:
- **`scans`** — stores scan records with fields: `userId`, `fileName`, `fileSize`, `uploadedAt`, `analysisCompletedAt`, `overallRiskScore`, `status`
- **`detectionFindings`** — stores detection results with fields: `scanId`, `detectionType`, `confidence`, `severity`, `description`, `details`, `createdAt`

These collections are created automatically when the app stores data. No manual setup is required.

### Step 4: Verify No SQL Schemas Needed

✅ **No SQL migrations or schema files to manage**. Firestore is schemaless — collections and documents are created on-demand by the app code (`lib/firestore.ts`).

### Step 5: Test Locally

1. Run the dev server:
   ```bash
   pnpm dev
   ```
2. Navigate to `http://localhost:3000`
3. Sign up with a test email (e.g., `test@example.com`)
4. Upload and analyze a test image
5. Verify the scan appears in your Firestore **"scans"** collection in the Firebase Console
6. ✅ Local testing is complete

---

## Part 3: Vercel Deployment

### Step 1: Connect Your GitHub Repository to Vercel

1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Click **"New Project"**
3. Select **"Import Git Repository"**
4. Search for your repository name
5. Click **"Import"**
6. Vercel will detect Next.js automatically

### Step 2: Configure Build Settings

1. In the Vercel import dialog, verify:
   - **Framework Preset**: `Next.js`
   - **Root Directory**: `.` (default)
   - **Build Command**: Leave as default (Vercel auto-detects)
   - **Output Directory**: Leave as default
2. Click **"Continue"** (or **"Deploy"** if no further options appear)

### Step 3: Set Environment Variables in Vercel

1. Before clicking **"Deploy"**, you should see an **"Environment Variables"** section
2. Add all six Firebase config variables:
   - **Name**: `NEXT_PUBLIC_FIREBASE_API_KEY` | **Value**: `AIza...` (from Part 1, Step 2)
   - **Name**: `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | **Value**: `myproject.firebaseapp.com`
   - **Name**: `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | **Value**: `myproject-abc123`
   - **Name**: `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | **Value**: `myproject.appspot.com`
   - **Name**: `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | **Value**: `123456789`
   - **Name**: `NEXT_PUBLIC_FIREBASE_APP_ID` | **Value**: `1:123456789:web:abc...`
3. Click **"Deploy"**
4. Vercel will start building your app (2-5 minutes)

### Step 4: Trigger a Production Build (if already deployed)

If you've already deployed and need to update environment variables:

1. Go to your Vercel project dashboard
2. Click **"Settings"** → **"Environment Variables"**
3. Add or update any Firebase variables
4. Go to **"Deployments"** tab
5. Find your latest deployment, click the **"..."** menu, and select **"Redeploy"**
6. Vercel will rebuild with the new environment variables

### Step 5: Verify Deployment

1. Vercel will give you a deployment URL (e.g., `https://my-app.vercel.app`)
2. Open the URL in your browser
3. You should see the **Sign In** page
4. Sign up with a test account
5. Upload and analyze a test image
6. Check the Firebase Console → **Firestore** to confirm scans are being saved
7. ✅ Deployment is complete

### Step 6: Optional—Add a Custom Domain

1. In Vercel, go to your project **Settings** → **Domains**
2. Click **"Add Domain"**
3. Enter your custom domain
4. Follow Vercel's DNS setup instructions
5. Your app will be accessible at your custom domain

---

## Troubleshooting

### Issue: "Firebase Config Error" or Missing API Key

**Solution**: Verify all six environment variables are set in Vercel:
1. Go to **Settings** → **Environment Variables**
2. Confirm all `NEXT_PUBLIC_FIREBASE_*` variables are present
3. Click **Redeploy** under **Deployments**

### Issue: Sign In Works But Data Not Saving to Firestore

**Solution**:
1. Check Firebase Console → **Firestore** → **Rules**
2. Ensure your rules match the ones in **Part 1, Step 5**
3. Check the **Logs** tab in Firestore to see if access is denied
4. Verify the authenticated user's `uid` matches the `userId` in saved documents

### Issue: "Cannot Find Module 'firebase'"

**Solution**: Ensure dependencies are installed:
```bash
pnpm install
```

### Issue: App Loads But Shows Blank Page or Console Errors

**Solution**:
1. Open your browser console (F12)
2. Check for any errors mentioning Firebase or environment variables
3. Verify all six `NEXT_PUBLIC_FIREBASE_*` variables are in Vercel environment
4. Redeploy with the latest variables

---

## Summary Checklist

- [ ] Firebase project created
- [ ] Web app registered
- [ ] Firebase Authentication (Email/Password) enabled
- [ ] Firestore database created in Production mode
- [ ] Firestore security rules published
- [ ] `lib/firebase.ts` updated with real config
- [ ] `.env.local` populated with Firebase variables
- [ ] App tested locally and data saved to Firestore
- [ ] GitHub repo connected to Vercel
- [ ] All six `NEXT_PUBLIC_FIREBASE_*` variables set in Vercel
- [ ] Production build deployed successfully
- [ ] App accessible and data saving to Firestore in production

---

## Next Steps

After deployment:
1. Share your app URL with testers
2. Monitor Firebase usage in the Firebase Console
3. Scale security rules as needed based on user behavior
4. Monitor Firestore costs and optimize queries if necessary

For questions, refer to:
- [Firebase Documentation](https://firebase.google.com/docs)
- [Vercel Documentation](https://vercel.com/docs)
- [Next.js Documentation](https://nextjs.org/docs)
