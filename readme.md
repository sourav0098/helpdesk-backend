# HelpDesk – Customer Support Ticketing System

HelpDesk is a customer support ticketing system that simplifies support operations through a centralized platform for managing customer requests. Customers can create and track support tickets, agents can manage and resolve assigned issues, and administrators can oversee users, assign tickets, and monitor support activities.

Built with Node.js, Express, and MongoDB, the project follows RESTful API architecture and implements JWT authentication, role-based access control, and refresh-token-based session management.

## Tech Stack

- Node.js & Express.js
- MongoDB & Mongoose
- JWT Authentication
- bcryptjs
- express-validator
- Helmet & Morgan

## Features

### Authentication & Security
- User registration and login
- JWT access and refresh tokens
- Short-lived access tokens and long-lived refresh tokens
- Refresh token rotation
- Refresh token hashing before database storage
- Refresh token reuse detection
- Session management and revocation
- Logout and session invalidation
- Password hashing using bcryptjs
- Role-based access control

### Ticket Management
- Create, view, update, and delete tickets
- Assign tickets to agents
- Ticket comments
- Status and priority management
- Filtering and pagination
- Role-based ticket permissions

### Administration
- Admin dashboard analytics
- View and manage users
- Create and manage agent accounts
- Activate and deactivate user accounts
- Automatically revoke active sessions when an account is deactivated

## Installation

Clone the repository:

```bash
git clone YOUR_REPOSITORY_URL
cd helpdesk
npm install
```

Create a `.env` file in the backend root directory:

```env
PORT=3000
MONGO_URI=your_mongodb_connection_string

JWT_SECRET_KEY=your_access_token_secret
JWT_REFRESH_SECRET=your_refresh_token_secret

JWT_ACCESS_EXPIRES=your_access_token_expiry
JWT_REFRESH_EXPIRES=your_refresh_token_expiry
```

## Run the Application

Start the development server:

```bash
npm run dev
```

## Project Architecture

The backend follows a modular MVC-style structure, separating routes, controllers, services, models, middleware, validators, and utility functions.