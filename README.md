# Grocery Delivery App - Documentation

## Overview

React Native grocery app built with Expo, Firebase, and React Native Paper. Features user authentication, CRUD operations for groceries, real-time sync, search, and password management.

## Features

- ✅ Email/password authentication (login/signup)
- ✅ Grocery CRUD operations (Add, View, Edit, Delete)
- ✅ Real-time Firestore synchronization
- ✅ Search functionality
- ✅ Change password
- ✅ User profile management
- ✅ Material Design UI

## Project Structure

```
app/
├── _layout.tsx          # Root layout with providers
├── login.tsx            # Login screen
├── signup.tsx           # Signup screen
├── add-item.tsx         # Add grocery modal
├── edit-item.tsx        # Edit grocery modal
└── (tabs)/
    ├── index.tsx        # Home (grocery list with search)
    └── profile.tsx      # Profile (change password, logout)
components/
└── AuthGuard.tsx        # Route protection
contexts/
└── AuthContext.tsx       # Auth state management
config/
└── firebase.ts          # Firebase config
```

## Core Components

### Root Layout (`app/_layout.tsx`)

Sets up providers (PaperProvider, AuthProvider, AuthGuard) and Stack navigation.

### AuthContext (`contexts/AuthContext.tsx`)

Manages authentication state. Provides: `login()`, `signup()`, `logout()`, `updatePassword()`.

### AuthGuard (`components/AuthGuard.tsx`)

Redirects unauthenticated users to login, authenticated users away from auth screens.

### Firebase Config (`config/firebase.ts`)

Exports `auth`, `db`, and `storage` instances.

## Screens

### Login (`app/login.tsx`)

Email/password login with validation and error handling.

### Signup (`app/signup.tsx`)

User registration with password confirmation and validation.

### Home (`app/(tabs)/index.tsx`)

- Displays grocery list with real-time Firestore updates
- Search bar filters by name/description
- FAB button to add items
- Edit/Delete actions per item
- Delete confirmation dialog

### Add Item (`app/add-item.tsx`)

Form with name, price, quantity, description. Creates Firestore document with `userId`.

### Edit Item (`app/edit-item.tsx`)

Pre-populated form to update existing items. Fetches item by ID from route params.

### Profile (`app/(tabs)/profile.tsx`)

- Displays user email and ID
- Change password dialog (new password + confirm)
- Logout button

## Firebase Integration

### Authentication

- Email/password auth
- Auth state persistence
- Password update via `updatePassword()`

### Firestore

**Collection:** `groceries`

**Document Structure:**

```typescript
{
  name: string;
  price: number;
  quantity: number;
  description?: string;
  userId: string;
  createdAt: Timestamp;
  updatedAt?: Timestamp;
}
```

**Security Rules:**

```javascript
match /groceries/{itemId} {
  allow read, write: if request.auth != null &&
    resource.data.userId == request.auth.uid;
}
```

## Data Flow

**Authentication:**
User action → AuthContext → Firebase Auth → State update → Navigation

**Groceries:**
Home screen → Firestore query (filtered by userId) → onSnapshot listener → Real-time updates

**Search:**
Search query → Filter items array → Update displayed list

## Navigation

```
App Start → AuthGuard
  ├─ Not authenticated → Login → Signup (optional)
  └─ Authenticated → Tabs
      ├─ Home (Groceries)
      │   ├─ Add Item (Modal)
      │   └─ Edit Item (Modal)
      └─ Profile
          ├─ Change Password (Dialog)
          └─ Logout → Login
```

## Setup

1. **Install dependencies:**

   ```bash
   yarn install
   ```

2. **Configure Firebase:**

   - Update `config/firebase.ts` with your Firebase config
   - Enable Email/Password authentication
   - Create Firestore database
   - Set security rules

3. **Run:**
   ```bash
   yarn start
   ```

## Key Dependencies

- `expo` - Framework
- `expo-router` - File-based routing
- `firebase` - Firebase SDK
- `react-native-paper` - Material Design components
- `@react-native-async-storage/async-storage` - Local storage

## Search Feature

- Search bar at top of home screen
- Filters by item name and description (case-insensitive)
- Real-time filtering as user types
- Shows "No items found" when no matches

## Change Password Feature

- Accessible from Profile screen
- Dialog with new password and confirm fields
- Validation: minimum 6 characters, passwords must match
- Uses Firebase `updatePassword()` API
- Success/error notifications

## Security

- All routes protected by AuthGuard
- Firestore queries filtered by userId
- Client-side input validation
- Secure password handling

---

**Version:** 1.0.0 | **Last Updated:** November 2024
