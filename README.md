# Eventify – Event Ticket Booking System

A full-stack web application that allows users to discover upcoming events, book tickets, manage bookings, and cancel reservations. Administrators can manage events and available ticket seats.

## Features

### User Features
- User registration and login.
- JWT-based authentication.
- Browse upcoming events.
- Search events by name and venue.
- Filter events by category.
- Filter events by price range and date range.
- Book multiple tickets.
- View personal bookings.
- Cancel bookings before the event starts.
- Automatic seat availability updates.

### Admin Features
- Create new events.
- View existing events.
- Update event information.
- Delete events.
- Add additional seats to existing events.
- Admin-only access to event management operations.

### Booking Validations
- Prevent booking more tickets than available seats.
- Prevent booking past events.
- Prevent duplicate booking cancellation.
- Restore available seats when a booking is cancelled.
- Restrict users to viewing and managing their own bookings.

## Technologies Used

**Backend**
- Python
- Django
- Django REST Framework
- SQLite
- Simple JWT

**Frontend**
- React
- Vite
- JavaScript
- Tailwind CSS

**Tools**
- Visual Studio Code
- Git
- GitHub
- Postman (if used)

## Project Structure

```text
Incubyte_Event_Booking/
│
├── backend/
│   ├── config/
│   ├── accounts/
│   ├── events/
│   ├── bookings/
│   ├── manage.py
│   └── db.sqlite3
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── App.jsx
│   │   └── index.css
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/raship8605/Incubyte_Event_Booking.git
cd Incubyte_Event_Booking
```

### 2. Backend Setup

Open a terminal:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv .venv
```

Activate the environment on Windows:

```powershell
..\.venv\Scripts\activate
```

Install dependencies:

```bash
pip install django djangorestframework djangorestframework-simplejwt django-cors-headers
```

Apply migrations:

```bash
python manage.py migrate
```

Create an administrator account:

```bash
python manage.py createsuperuser
```

Start the Django server:

```bash
python manage.py runserver
```

Backend URL:

http://127.0.0.1:8000/

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the React development server:

```bash
npm run dev
```

Frontend URL:

http://localhost:5173/

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | User login and JWT tokens |

### Events

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/events/` | List upcoming events |
| POST | `/api/events/` | Create an event (Admin) |
| GET | `/api/events/search/` | Search and filter events |
| PUT | `/api/events/{id}/` | Update an event (Admin) |
| DELETE | `/api/events/{id}/` | Delete an event (Admin) |
| POST | `/api/events/{id}/add-seats/` | Add available seats (Admin) |
| POST | `/api/events/{id}/book/` | Book event tickets |

### Bookings

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/bookings/me/` | View personal bookings |
| POST | `/api/bookings/{id}/cancel/` | Cancel a booking |

## Running Tests

To execute the backend test suite:

```bash
cd backend
python manage.py test
```

**Latest test result:**

- Total tests: 31
- Passed: 31
- Failed: 0

## Production Build

To build the React frontend:

```bash
cd frontend
npm run build
```

The production build is generated in the `frontend/dist/` directory.

## AI Usage

AI tools were used as development assistance during this project for:
- Understanding implementation approaches.
- Debugging errors.
- Reviewing code and resolving issues.
- Improving frontend styling.
- Preparing documentation.

AI assistance and prompts will be documented transparently in the project's `prompts/` directory, along with the required AI usage disclosure.

## Future Improvements

- Automated email booking confirmations.
- Online payment integration.
- Event reminder notifications.
- Deployment to a production hosting platform.

## Author

**Rashi Pardeshi**

GitHub: [raship8605](https://github.com/raship8605)
