# Stockly

Stockly is a responsive inventory and expense tracker built with React, Vite, TypeScript, Tailwind CSS, Firebase Authentication, and Cloud Firestore.

## Run locally

1. Copy `.env.example` to `.env`.
2. Fill in the Firebase web app values for `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, and `VITE_FIREBASE_APP_ID`.
3. In Firebase Console, enable Google under **Authentication → Sign-in method**.
4. Publish `firestore.rules` to the same Firebase project (for example, `firebase deploy --only firestore:rules` with the Firebase CLI configured).
5. Run `npm install`, then `npm run dev`.

Firebase keys are supplied through Vite environment variables; do not commit a populated `.env` file.

## Workspace permissions

Firestore rules are the source of truth for access control. Owners and editors can make inventory, stock movement, and budget changes; viewers are read-only. Only owners can change workspace membership or delete a workspace. The UI also hides edit actions from viewers, but that is not a security boundary.
