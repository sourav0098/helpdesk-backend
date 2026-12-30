# HelpDesk – Customer Support Ticketing System

A customer support ticketing system where customers can raise and track issues, agents can manage assigned tickets, and administrators can manage users and monitor support activities.

## Tech Stack
- Node.js & Express.js
- MongoDB & Mongoose
- JWT & bcryptjs
- express-validator
- Helmet, Morgan & cookie-parser

## Features
- User registration and login
- HttpOnly cookie-based authentication
- Access and refresh token rotation
- Session management and revocation
- CSRF protection
- Password hashing
- Role-based access control
- Ticket creation, management and assignment
- Ticket comments and discussions
- Status, priority filtering and pagination
- Admin dashboard and user management
- Account activation and deactivation

## Installation

```bash
git clone YOUR_REPOSITORY_URL
cd helpdesk
npm install
```

Create a `.env` file:

```env
PORT=3000
NODE_ENV=development
MONGO_URI=your_mongodb_uri
CLIENT_URL=http://localhost:5173

JWT_SECRET_KEY=your_access_secret
JWT_REFRESH_KEY=your_refresh_secret
CSRF_SECRET=your_csrf_secret

JWT_ACCESS_EXPIRES=your_access_expiry
JWT_REFRESH_EXPIRES=your_refresh_expiry
```

## Run

```bash
npm run dev
```