# VTrack Frontend

> A lightweight, responsive frontend for the VTrack real-time GPS tracking platform.

---

# Overview

VTrack Frontend is a static web application built using HTML, CSS and Vanilla JavaScript.

It communicates with the VTrack Spring Boot backend through REST APIs to provide secure authentication, live GPS tracking, user management and administrative features.

---

# Features

## Authentication

- User Registration
- Login
- Logout
- Change Password
- Forgot Password
- Password Reset

## User Features

- Live GPS Tracking
- Route History
- Clear Route
- User Profile

## Admin Features

- Live Dashboard
- User Management
- Role Management
- Password Reset
- Audit Log Viewer

## UI

- Responsive Design
- Dark Theme
- Toast Notifications
- Custom 404 Page
- Mobile Friendly
- Interactive Maps using Leaflet.js

---

# Tech Stack

- HTML5
- CSS3
- Vanilla JavaScript
- Leaflet.js
- OpenStreetMap
- Nginx (Production Hosting)

---

# Folder Structure

```
location
│
├── assets
│   └── favicon.png
│
├── css
│   ├── dashboard.css
│   ├── admin-dashboard.css
│   ├── home.css
│   ├── profile.css
│   ├── style.css
│   └── 404.css
│
├── js
│   ├── components
│   ├── api.js
│   ├── auth.js
│   ├── config.js
│   ├── constants.js
│   ├── toast.js
│   ├── app.js
│   ├── dashboard.js
│   ├── admin-dashboard.js
│   └── ...
│
├── index.html
├── login.html
├── signup.html
├── dashboard.html
├── admin-dashboard.html
├── profile.html
├── forgot-password.html
├── reset-password.html
├── change-password.html
└── 404.html
```

---

# Pages

| Page | Description |
|-------|-------------|
| Home | Landing page |
| Login | User authentication |
| Signup | User registration |
| Dashboard | Live GPS tracking |
| Admin Dashboard | User administration |
| Profile | User profile |
| Forgot Password | Request password reset |
| Reset Password | Set new password |
| Change Password | Update current password |
| 404 | Custom error page |

---

# Backend

This frontend communicates with the VTrack Backend.

Repository:

https://github.com/VirNotFound/vtrack-backend

---

# Configuration

API endpoint is configured inside:

```
js/config.js
```

Example:

```javascript
API_BASE_URL = "https://vtrack.space";
```

---

# Deployment

The frontend is deployed as static files behind Nginx.

Production architecture:

```
Browser
     │
     ▼
Nginx
     │
     ▼
Static HTML/CSS/JS
     │
     ▼
Spring Boot REST API
     │
     ▼
PostgreSQL
```

---

# Browser Support

- Google Chrome
- Microsoft Edge
- Mozilla Firefox
- Brave

---

# Screenshots

Screenshots of the following pages will be added:

- Home
- Login
- Dashboard
- Admin Dashboard
- Profile

---

# Future Improvements

- PWA Support
- Push Notifications
- Offline Mode
- Dark/Light Theme Toggle
- Dashboard System Metrics
- Live User Status
- Better Mobile Experience

---

# Version

```
v1.0.0
```

Initial production release.

---

# Related Repository

Backend

https://github.com/VirNotFound/vtrack-backend

---

# Author

**Virendra**

GitHub

https://github.com/VirNotFound
