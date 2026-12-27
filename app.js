
require('dotenv').config();

const express = require('express');
const cors = require('cors');

const app = express();

// Middleware
app.use(express.json());
app.use(cors());

// Homepage
app.get('/', (req, res) => {
  res.status(200).send('Todo API is running. Visit /todos');
});

// Initial todos
let todos = [
  { id: 1, task: 'Learn Node.js', completed: false },
  { id: 2, task: 'Build CRUD API', completed: false },
  { id: 3, task: 'Eat this Night', completed: true },
  { id: 4, task: 'Have my bath this Night', completed: true }
];

// Generate unique IDs
let nextTodoId = Math.max(0, ...todos.map(todo => todo.id)) + 1;

// GET ALL TODOS
app.get('/todos', (req, res) => {
  res.status(200).json(todos);
});

// GET ACTIVE TODOS
app.get('/todos/active', (req, res) => {
  const activeTodos = todos.filter(todo => !todo.completed);

  res.status(200).json(activeTodos);
});

// GET COMPLETED TODOS
app.get('/todos/completed', (req, res) => {
  const completedTodos = todos.filter(todo => todo.completed);

  res.status(200).json(completedTodos);
});

// GET A SINGLE TODO
app.get('/todos/:id', (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({
      error: 'Invalid todo ID'
    });
  }

  const todo = todos.find(todo => todo.id === id);

  if (!todo) {
    return res.status(404).json({
      message: 'Todo not found'
    });
  }

  res.status(200).json(todo);
});

// CREATE A NEW TODO
app.post('/todos', (req, res) => {
  const { task, completed } = req.body;

  if (typeof task !== 'string' || !task.trim()) {
    return res.status(400).json({
      error: 'A valid task is required'
    });
  }

  if (
    completed !== undefined &&
    typeof completed !== 'boolean'
  ) {
    return res.status(400).json({
      error: 'Completed must be true or false'
    });
  }

  const newTodo = {
    id: nextTodoId++,
    task: task.trim(),
    completed: completed ?? false
  };

  todos.push(newTodo);

  res.status(201).json(newTodo);
});

// UPDATE A TODO (PATCH)
app.patch('/todos/:id', (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({
      error: 'Invalid todo ID'
    });
  }

  const todo = todos.find(todo => todo.id === id);

  if (!todo) {
    return res.status(404).json({
      message: 'Todo not found'
    });
  }

  const { task, completed } = req.body;

  if (task === undefined && completed === undefined) {
    return res.status(400).json({
      error: 'Provide task or completed to update'
    });
  }

  if (
    task !== undefined &&
    (typeof task !== 'string' || !task.trim())
  ) {
    return res.status(400).json({
      error: 'Task must be a non-empty string'
    });
  }

  if (
    completed !== undefined &&
    typeof completed !== 'boolean'
  ) {
    return res.status(400).json({
      error: 'Completed must be true or false'
    });
  }

  if (task !== undefined) {
    todo.task = task.trim();
  }

  if (completed !== undefined) {
    todo.completed = completed;
  }

  res.status(200).json(todo);
});

// DELETE A TODO
app.delete('/todos/:id', (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({
      error: 'Invalid todo ID'
    });
  }

  const initialLength = todos.length;

  todos = todos.filter(todo => todo.id !== id);

  if (todos.length === initialLength) {
    return res.status(404).json({
      error: 'Todo not found'
    });
  }

  res.status(204).send();
});

// HANDLE UNKNOWN ROUTES
app.use((req, res) => {
  res.status(404).json({
    error: 'Route not found'
  });
});

// HANDLE SERVER ERRORS
app.use((err, req, res, next) => {
  console.error(err);

  if (res.headersSent) {
    return next(err);
  }

  if (err instanceof SyntaxError && err.status === 400) {
    return res.status(400).json({
      error: 'Invalid JSON format'
    });
  }

  res.status(500).json({
    error: 'Internal server error'
  });
});

// START SERVER
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
