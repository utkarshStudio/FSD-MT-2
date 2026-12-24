const express = require('express');
const mongoose = require('mongoose');

const app = express();
const PORT = 3000;
const MONGO_URL = 'mongodb://127.0.0.1:27017/studentDB';

// Middleware to read JSON request bodies.
app.use(express.json());

// Mongoose schema and model. Mongoose maps Student to the students collection.
const studentSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true },
    age: { type: Number, required: [true, 'Age is required'], min: [1, 'Age must be greater than 0'] },
    course: { type: String, required: [true, 'Course is required'], trim: true },
    branch: { type: String, required: [true, 'Branch is required'], trim: true }
  },
  { versionKey: false }
);

const Student = mongoose.model('Student', studentSchema, 'students');

// API landing page for the browser root URL.
app.get('/', (req, res) => {
  res.type('html').send(`
    <!doctype html>
    <html lang="en">
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>Student Record Management API</title>
        <style>
          body { font-family: Arial, sans-serif; max-width: 720px; margin: 60px auto; padding: 0 20px; color: #1f2937; }
          h1 { margin-bottom: 8px; }
          code { background: #f3f4f6; padding: 3px 6px; border-radius: 4px; }
          a { color: #2563eb; }
        </style>
      </head>
      <body>
        <h1>Student Record Management API</h1>
        <p>The API is running successfully.</p>
        <p><a href="/students">View all students</a></p>
        <p>Endpoints: <code>POST /students</code>, <code>GET /students</code>, <code>PUT /students/:id</code>, <code>DELETE /students/:id</code></p>
      </body>
    </html>
  `);
});

// Check that the request body is a non-empty JSON object.
function validateBody(req, res, next) {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    return res.status(400).json({ message: 'Request body must be a JSON object.' });
  }
  if (Object.keys(req.body).length === 0) {
    return res.status(400).json({ message: 'Request body cannot be empty.' });
  }
  next();
}

// CREATE: Add a student.
app.post('/students', validateBody, async (req, res, next) => {
  try {
    const { name, age, course, branch } = req.body;
    if (name === undefined || age === undefined || course === undefined || branch === undefined) {
      return res.status(400).json({ message: 'All fields are required: name, age, course and branch.' });
    }

    const student = new Student({ name, age, course, branch });
    const savedStudent = await student.save();
    return res.status(201).json(savedStudent);
  } catch (error) {
    next(error);
  }
});

// READ: Retrieve all students.
app.get('/students', async (req, res, next) => {
  try {
    const students = await Student.find();
    return res.status(200).json(students);
  } catch (error) {
    next(error);
  }
});

// UPDATE: Update a student by MongoDB ID using $set.
app.put('/students/:id', validateBody, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid student ID.' });
    }

    const updatedStudent = await Student.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    if (!updatedStudent) {
      return res.status(404).json({ message: 'Student not found.' });
    }
    return res.status(200).json(updatedStudent);
  } catch (error) {
    next(error);
  }
});

// DELETE: Delete a student by MongoDB ID.
app.delete('/students/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid student ID.' });
    }

    const deletedStudent = await Student.findByIdAndDelete(req.params.id);
    if (!deletedStudent) {
      return res.status(404).json({ message: 'Student not found.' });
    }
    return res.status(200).json({ message: 'Student deleted successfully.', student: deletedStudent });
  } catch (error) {
    next(error);
  }
});

// Handle unknown routes.
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found.' });
});

// Central error handler for malformed JSON, Mongoose validation and DB errors.
app.use((error, req, res, next) => {
  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    return res.status(400).json({ message: 'Invalid JSON request body.' });
  }
  if (error.name === 'ValidationError' || error.name === 'CastError') {
    return res.status(400).json({ message: error.message });
  }
  console.error(error);
  return res.status(500).json({ message: 'Internal server error.' });
});

// Start Express only after MongoDB connects successfully.
mongoose
  .connect(MONGO_URL)
  .then(() => {
    console.log('Connected to MongoDB: studentDB');
    app.listen(PORT, () => {
      console.log(`Server is running at http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error('MongoDB connection failed:', error.message);
    process.exit(1);
  });
