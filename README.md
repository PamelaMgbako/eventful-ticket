# Eventful – Event Management and Ticketing API

Eventful is a backend API for managing events, handling event applications, issuing tickets, processing payments, and validating event attendance using QR codes.

## Live Deployment

- **Hosted API:** https://eventfuly-ticket.onrender.com
- **Swagger API Documentation:** https://eventfuly-ticket.onrender.com/api-docs/
- **GitHub Repository:** https://github.com/PamelaMgbako/eventful-ticket

## Features

### Authentication and Authorization
- User registration and login.
- JWT-based authentication.
- Role-based access for event creators and event attendees.
- Email verification token support.

### Event Management
- Create, publish, retrieve, update, and delete events.
- View events created by a creator.
- Apply to published events.
- View event applications and applicants.
- Generate shareable event links.

### Ticketing and Payments
- Purchase event tickets.
- Paystack payment initialization and verification.
- Automatic ticket generation after successful payment.
- QR code generation for tickets.
- QR code validation.
- Prevention of duplicate ticket purchases and repeated QR scans.

### Reminders and Notifications
- Custom reminders for event attendees.
- Custom reminders for event creators.
- Scheduled email reminders using Resend and node-cron.

### Analytics
- Per-event and all-time ticket analytics.
- QR scan analytics.
- Unique attendee analytics.
- Ticket purchaser analytics.
- Creator payment records.

### Performance and API Documentation
- Redis caching for published events.
- Cache invalidation when events are updated, published, or deleted.
- API rate limiting.
- Swagger API documentation.

## Technologies Used

- **Node.js** – JavaScript runtime.
- **TypeScript** – Backend development.
- **Express.js** – API framework.
- **MongoDB Atlas** – Database.
- **Mongoose** – MongoDB object modelling.
- **JWT** – Authentication.
- **bcrypt** – Password hashing.
- **Paystack** – Payment processing.
- **Redis** – Caching.
- **QRCode** – QR code generation.
- **Resend** – Email delivery.
- **node-cron** – Scheduled reminders.
- **Swagger UI** – API documentation.

## Installation and Setup

### Prerequisites

Ensure you have the following installed or available:

- Node.js and npm.
- MongoDB Atlas account or a running MongoDB instance.
- Redis server or hosted Redis instance.
- Paystack account and API keys.
- Resend account and API key.

### 1. Clone the repository

```bash
git clone https://github.com/PamelaMgbako/eventful-ticket.git
```

Navigate into the project:

```bash
cd eventful-ticket
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root and add the following:

```env
PORT=3000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
PAYSTACK_SECRET_KEY=your_paystack_secret_key
PAYSTACK_PUBLIC_KEY=your_paystack_public_key
REDIS_URL=redis://localhost:6379
RESEND_API_KEY=your_resend_api_key
```

Replace the placeholder values with your actual credentials.

**Important:** Never commit your `.env` file or expose your API keys and secrets. Ensure `.env` is included in `.gitignore`.

### 4. Start Redis

Ensure your Redis server is running and accessible using the `REDIS_URL` configured in your environment.

For a hosted Redis service, replace the local Redis URL with the connection URL supplied by your provider.

### 5. Start the development server

```bash
npm run dev
```

The API runs locally at:

```text
http://localhost:3000
```

### 6. Run TypeScript type checking

```bash
npm run typecheck
```

### 7. Build the project

```bash
npm run build
```

### 8. Start the production server

```bash
npm start
```

## API Documentation

Swagger UI provides interactive API documentation, including available endpoints and their HTTP methods.

**Live API Documentation:**

https://eventfuly-ticket.onrender.com/api-docs/

**Local API Documentation:**

http://localhost:3000/api-docs/

The documentation covers authentication, event management, applications, ticket purchases, payments, reminders, analytics, and other available API endpoints.

## Project Structure

```text
eventful-ticket/
├── src/
│   ├── config/
│   │   ├── emailService.ts
│   │   ├── redis.ts
│   │   ├── reminderScheduler.ts
│   │   └── swagger.ts
│   ├── controllers/
│   ├── middlewares/
│   ├── models/
│   ├── routes/
│   ├── app.ts
│   └── server.ts
├── .gitignore
├── package.json
└── README.md
```

## Security Notes

- Passwords are hashed before storage.
- Protected routes require JWT authentication.
- Role-based authorization restricts access to relevant operations.
- Sensitive credentials are configured through environment variables.
- Rate limiting helps protect the API against excessive requests.
- Ticket validation prevents previously used tickets from being scanned again.

## Author

Developed as part of the Eventful Backend Examination Project.