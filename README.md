# College Event Management

A full-stack MERN app where students can browse college events and register for them, and an admin can add and remove events.

**Live:** https://internship-training-event-managemen.vercel.app

## Screenshots

| Home | Login |
|---|---|
| ![Home page](screenshots/home.jpg) | ![Login page](screenshots/login.jpg) |

| Events (student) | Admin panel |
|---|---|
| ![Events page](screenshots/events.jpg) | ![Admin panel](screenshots/admin.jpg) |

## Features

**Students**
- Sign up and log in
- See all events with date and venue
- Register with a short form (name, register number, course, class)
- Get a confirmation email

**Admin**
- Add and delete events
- See total events, registrations and students
- See the details of everyone registered for each event

## Tech stack

- **Frontend:** React, React Router, Vite
- **Backend:** Node.js, Express
- **Database:** MongoDB with Mongoose
- **Login:** bcrypt for password hashing, JWT for tokens
- **Email:** Nodemailer with Gmail
- **Hosting:** Vercel (frontend and backend), MongoDB Atlas (database)

## Run it locally

You need Node.js, and MongoDB running on your computer.

**1. Backend**

Create a file named `.env` inside `backend`:

```
PORT=4000
MONGO_URI=mongodb://127.0.0.1:27017/events
JWT_SECRET=any-long-random-text
ADMIN_EMAIL=admin@college.com
EMAIL_USER=your-gmail-address
EMAIL_PASS=your-gmail-app-password
```

`EMAIL_PASS` is a Google app password, not the normal Gmail password. Leave both email lines empty to run without emails.

Then run:

```
cd backend
npm install
npm run dev
```

**2. Frontend** (in a second terminal)

```
cd frontend
npm install
npm run dev
```

Open http://localhost:5173

**3. Log in as admin**

Sign up with the email you set as `ADMIN_EMAIL`. That account becomes the admin, and every other account is a student.

## API

| Method | URL | Who can use it | What it does |
|---|---|---|---|
| POST | `/api/signup` | Anyone | Create an account |
| POST | `/api/login` | Anyone | Log in and get a token |
| GET | `/api/events` | Anyone | List all events |
| POST | `/api/events` | Admin | Add an event |
| DELETE | `/api/events/:id` | Admin | Delete an event |
| POST | `/api/events/:id/register` | Logged in | Register for an event and send the email |
| GET | `/api/admin/events` | Admin | List events with the students' details |

Protected routes need the header `Authorization: Bearer <token>`.

## Folder structure

```
event-management/
├── backend/
│   └── server.js        models, login check, email and API routes
├── frontend/
│   └── src/
│       ├── api.js       sends requests to the backend
│       ├── App.jsx      navbar and page routes
│       ├── components/  Ticket (one event card), RegisterForm
│       └── pages/       Home, Login, Events, Admin
└── screenshots/
```

## Author

Kaustubh G R
