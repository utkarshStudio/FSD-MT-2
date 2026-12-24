# Student Record Management API - Set A

**FSD Workshop-1 | MT-2 Practical Assessment | Express.js and MongoDB**

This project implements Set A exactly around the required `Student` model, `studentDB` database, `students` collection, and CRUD endpoints.

## Requirements

- Node.js (LTS recommended)
- MongoDB Community Server running locally
- Postman or Thunder Client

## Project setup

Open a terminal in this project directory and run:

```bash
npm install
```

Make sure the local MongoDB server is running. The application uses this connection string:

```text
mongodb://127.0.0.1:27017/studentDB
```

Start the API:

```bash
npm start
```

The Express server starts on port `3000` only after the MongoDB connection succeeds.

## Student fields

| Field | Type | Required |
|---|---|---|
| `name` | String | Yes |
| `age` | Number | Yes |
| `course` | String | Yes |
| `branch` | String | Yes |

## API endpoints

Base URL: `http://localhost:3000`

| Operation | Method | Endpoint | Success status |
|---|---|---|---|
| Create | POST | `/students` | 201 |
| Read all | GET | `/students` | 200 |
| Update by ID | PUT | `/students/:id` | 200 |
| Delete by ID | DELETE | `/students/:id` | 200 |

### 1. Create a student

`POST http://localhost:3000/students`

Choose **Body → raw → JSON** in Postman:

```json
{
  "name": "Aarav Sharma",
  "age": 20,
  "course": "B.Tech",
  "branch": "CSE"
}
```

Create at least three records for the practical test. You can use these additional sample bodies:

```json
{
  "name": "Diya Verma",
  "age": 19,
  "course": "B.Tech",
  "branch": "IT"
}
```

```json
{
  "name": "Rohan Singh",
  "age": 21,
  "course": "B.Tech",
  "branch": "ECE"
}
```

Expected: `201 Created` and the saved MongoDB document, including its `_id`.

### 2. Read all students

`GET http://localhost:3000/students`

Expected: `200 OK` and a JSON array containing all student documents.

### 3. Update a student

Copy an `_id` returned by POST or GET and replace `STUDENT_ID` below:

`PUT http://localhost:3000/students/STUDENT_ID`

```json
{
  "age": 21,
  "branch": "CSE-AI"
}
```

Expected: `200 OK` and the updated document. The implementation uses `findByIdAndUpdate()` with `{ $set: req.body }` and `{ new: true, runValidators: true }`.

### 4. Delete a student

`DELETE http://localhost:3000/students/STUDENT_ID`

Expected: `200 OK` and a success message.

## Negative tests (required)

- Send PUT with an invalid ID such as `not-an-object-id`: expected `400 Bad Request`.
- Send DELETE with an invalid ID such as `not-an-object-id`: expected `400 Bad Request`.
- Send PUT and DELETE with a valid-looking but non-existing ObjectId such as `64b000000000000000000001`: expected `404 Not Found`.
- Send POST without a required field or with an invalid age: expected `400 Bad Request`.

## Practical test sequence

1. Start MongoDB, then run `npm start`.
2. In Postman/Thunder Client, create at least three students (POST).
3. Retrieve and verify all records (GET).
4. Update one existing student using its actual `_id` (PUT).
5. Delete one existing student using its actual `_id` (DELETE).
6. Test invalid and non-existing IDs for both PUT and DELETE.
7. Verify the `studentDB` database and `students` collection in MongoDB Compass or `mongosh`.

Example MongoDB shell checks:

```javascript
use studentDB
db.students.find()
db.students.countDocuments()
```

## GitHub submission

Initialize and push this project to your individual GitHub repository:

```bash
git init
git add server.js package.json package-lock.json README.md .gitignore
git commit -m "Complete FSD MT-2 Set A Student CRUD API"
git branch -M main
git remote add origin YOUR_GITHUB_REPOSITORY_URL
git push -u origin main
```

Do not upload `node_modules`.

## Notes

- `express.json()` is registered before the routes.
- All records are persisted in MongoDB; no in-memory array is used.
- `Student` is explicitly mapped to the `students` collection.
- The API returns `404` when a valid ID does not identify an existing student.
- Run the tests in your own local MongoDB/Postman environment and retain your actual screenshots/results for submission. A ZIP alone does not prove that endpoints were executed or pushed to GitHub.
