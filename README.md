# Library Management System (Django REST API + React)

A full-stack Library Management System built with a modular **Django REST Framework** backend (`SQLite`) under `backend/` and a **React** frontend (`JavaScript`, `Bootstrap 5`, `CSS`, `HTML`) under `frontend/`.

## Features

1. **Authentication (`users`)**: Librarian registration, token-based login, and logout.
2. **Members Management (`members`)**: Create, search, view, edit, and delete library members, plus view overdue amount due.
3. **Books Management (`books`)**: Create, search, view, edit, and delete books with automatic stock availability status.
4. **Book Lending & Returns (`borrowing`)**: Lend one or multiple books to a member, track overdue books, and process returns with overdue fine payments.
5. **Payments (`payments`)**: View, search, and remove borrowing fee and overdue fine transactions.
6. **Dashboard & Choices (`library`)**: Library overview metrics, recently added books, and form dropdown choices.

## Tech Stack

- **Backend**: Python, Django 5.2, Django REST Framework, `django-cors-headers`, SQLite
- **Frontend**: React, Vite, React Router, JavaScript (ES6+), Bootstrap 5, Bootstrap Icons, CSS, HTML

## Project Structure

```text
Library-Management-System-Django/
├── backend/
│   ├── core/           # Django project settings and root URL routing (/api/, /admin/)
│   ├── users/          # Custom Librarian user model & token auth API (/api/auth/)
│   ├── members/        # Library members CRUD API (/api/members/)
│   ├── books/          # Book catalog CRUD API (/api/books/)
│   ├── borrowing/      # Book lending & return API (/api/borrowed-books/)
│   ├── payments/       # Transactions & payment history API (/api/payments/)
│   ├── library/        # Dashboard & choices API (/api/dashboard/, /api/choices/)
│   ├── manage.py
│   └── requirements.txt
└── frontend/           # React + Bootstrap 5 single-page application
```

## Local Setup

### 1. Backend (Django REST API)

Create and activate the virtual environment inside `backend/`:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

On macOS/Linux:

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
```

Install Python dependencies, apply migrations, and start the Django API server:

```bash
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

The API runs at `http://127.0.0.1:8000/api/`.

### 2. Frontend (React + Bootstrap)

In a separate terminal:

```bash
cd frontend
npm install
npm run dev
```

The React app runs at `http://127.0.0.1:5173` and proxies `/api` requests to `http://127.0.0.1:8000`.

## Running Backend Tests

```bash
cd backend
python manage.py test
```
