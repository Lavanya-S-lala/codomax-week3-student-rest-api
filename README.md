# Student Management REST API — Week 3 (Codomax Digital Solutions Internship)

A RESTful backend API for registering, retrieving, searching, updating, and deleting student records, built with **Node.js**, **Express.js**, and **MySQL**.

## Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Verifies API and MySQL database connectivity |
| `GET` | `/api/students` | Lists all students (supports `?search=` and `?department=`) |
| `GET` | `/api/students/:id` | Retrieves a single student by ID |
| `POST` | `/api/students` | Registers a new student with payload validation |
| `PUT` | `/api/students/:id` | Updates an existing student record |
| `DELETE` | `/api/students/:id` | Deletes a student record |

## Setup

1. Run `sql/schema.sql` in MySQL to create the `student_management` database, `students` table, and seed records.
2. Copy `.env.example` to `.env` and fill in your MySQL credentials.
3. Install dependencies and start the server:

```bash
npm install
npm start
```

## Testing

- Run automated API tests:

```bash
npm test
```

- Import `postman/Student_Management_API.postman_collection.json` into Postman to test all endpoints interactively.
