const todoForm = document.getElementById("todo-form");
const todoInput = document.getElementById("todo-input");
const subjectSelect = document.getElementById("subject-select");
const dueDateInput = document.getElementById("due-date");
const timePeriodSelect = document.getElementById("time-period");
const todoList = document.getElementById("todo-list");
const totalCount = document.getElementById("total-count");
const completedCount = document.getElementById("completed-count");
const clearCompleted = document.getElementById("clear-completed");
const clearAll = document.getElementById("clear-all");
const toggleFilter = document.getElementById("toggle-filter");
const noteForm = document.getElementById("note-form");
const noteInput = document.getElementById("note-input");
const noteList = document.getElementById("note-list");
const noteCount = document.getElementById("note-count");
const dashTotal = document.getElementById("dash-total");
const dashCompleted = document.getElementById("dash-completed");
const dashNotes = document.getElementById("dash-notes");
const studyMessage = document.getElementById("study-message");
const quoteText = document.getElementById("quote-text");
const navButtons = document.querySelectorAll(".nav-btn");
const pages = document.querySelectorAll(".page");
const subjectButtons = document.querySelectorAll(".subject-btn");

const TODOS_KEY = "ssc-todo-list";
const NOTES_KEY = "ssc-study-notes";
let todos = JSON.parse(localStorage.getItem(TODOS_KEY)) || [];
let notes = JSON.parse(localStorage.getItem(NOTES_KEY)) || [];
let showMode = "all";

const quotes = [
  "Small daily progress leads to big SSC success.",
  "Today’s effort creates tomorrow’s confidence.",
  "Stay steady and let the habit of study carry you forward.",
  "A clear plan makes every study session more powerful.",
  "Write one more note, solve one more problem, and keep going."
];

function saveTodos() {
  localStorage.setItem(TODOS_KEY, JSON.stringify(todos));
}

function saveNotes() {
  localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
}

function formatDate(dateString) {
  if (!dateString) return "No deadline";
  const date = new Date(dateString);
  return date.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

function updateStats() {
  const total = todos.length;
  const completed = todos.filter((task) => task.done).length;
  totalCount.textContent = `${total} task${total !== 1 ? "s" : ""}`;
  completedCount.textContent = `${completed} completed`;
  dashTotal.textContent = total;
  dashCompleted.textContent = completed;
  dashNotes.textContent = notes.length;

  if (total === 0) {
    studyMessage.textContent = "A strong start begins with one task. Add your first SSC task to get moving.";
  } else if (completed === total) {
    studyMessage.textContent = "Excellent work! You finished all tasks. Add a fresh challenge to keep your momentum.";
  } else {
    studyMessage.textContent = `You're making progress. ${total - completed} task${total - completed !== 1 ? "s" : ""} remain.`;
  }
}

function selectQuote() {
  const index = Math.floor(Math.random() * quotes.length);
  quoteText.textContent = quotes[index];
}

function createTodoItem(todo) {
  const item = document.createElement("li");
  item.className = "todo-item";
  if (todo.done) item.classList.add("completed");

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = todo.done;
  checkbox.addEventListener("change", () => {
    todo.done = checkbox.checked;
    item.classList.toggle("completed", todo.done);
    saveTodos();
    updateStats();
  });

  const textContainer = document.createElement("div");
  textContainer.style.display = "grid";
  textContainer.style.gap = "6px";

  const text = document.createElement("span");
  text.textContent = todo.text;

  const badge = document.createElement("span");
  badge.className = "badge";
  badge.textContent = todo.subject;

  const details = document.createElement("div");
  details.className = "todo-details";
  const due = document.createElement("span");
  due.textContent = `Due ${formatDate(todo.dueDate)} • ${todo.timePeriod}`;
  details.append(due);

  textContainer.append(text, badge, details);

  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.textContent = "✕";
  deleteBtn.title = "Remove task";
  deleteBtn.addEventListener("click", () => {
    todos = todos.filter((item) => item.id !== todo.id);
    saveTodos();
    renderTodos();
  });

  item.append(checkbox, textContainer, deleteBtn);
  return item;
}

function renderTodos() {
  todoList.innerHTML = "";
  const filtered = todos.filter((todo) => {
    if (showMode === "active") return !todo.done;
    if (showMode === "completed") return todo.done;
    return true;
  });

  if (filtered.length === 0) {
    const empty = document.createElement("li");
    empty.className = "todo-item";
    empty.style.justifyContent = "center";
    empty.textContent = showMode === "completed" ? "No completed tasks yet." : showMode === "active" ? "No active tasks right now." : "No tasks yet. Add one to begin your SSC prep journey!";
    todoList.appendChild(empty);
  } else {
    filtered.forEach((todo) => todoList.appendChild(createTodoItem(todo)));
  }
  updateStats();
}

function addTodo(text, subject, dueDate, timePeriod) {
  todos.unshift({
    id: Date.now(),
    text: text.trim(),
    subject,
    dueDate,
    timePeriod,
    done: false,
  });
  saveTodos();
  renderTodos();
}

function createNoteItem(note) {
  const item = document.createElement("li");
  item.className = "note-item";

  const content = document.createElement("p");
  content.textContent = note.text;

  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.textContent = "✕";
  deleteBtn.title = "Remove note";
  deleteBtn.addEventListener("click", () => {
    notes = notes.filter((item) => item.id !== note.id);
    saveNotes();
    renderNotes();
  });

  item.append(content, deleteBtn);
  return item;
}

function renderNotes() {
  noteList.innerHTML = "";
  if (notes.length === 0) {
    const empty = document.createElement("li");
    empty.className = "note-item";
    empty.style.justifyContent = "center";
    empty.textContent = "No notes yet. Capture your study ideas here.";
    noteList.appendChild(empty);
  } else {
    notes.forEach((note) => noteList.append(createNoteItem(note)));
  }
  noteCount.textContent = `${notes.length} note${notes.length !== 1 ? "s" : ""} saved`;
  dashNotes.textContent = notes.length;
}

function addNote(text) {
  notes.unshift({
    id: Date.now(),
    text: text.trim(),
  });
  saveNotes();
  renderNotes();
}

function showView(viewId) {
  pages.forEach((page) => page.classList.toggle("active", page.id === `${viewId}-view`));
  navButtons.forEach((button) => button.classList.toggle("active", button.dataset.view === viewId));
}

todoForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = todoInput.value;
  const subject = subjectSelect.value;
  const dueDate = dueDateInput.value;
  const timePeriod = timePeriodSelect.value;

  if (!text.trim()) {
    todoInput.focus();
    return;
  }
  addTodo(text, subject, dueDate, timePeriod);
  todoInput.value = "";
  dueDateInput.value = "";
  timePeriodSelect.value = "Morning";
  todoInput.focus();
});

toggleFilter.addEventListener("click", () => {
  if (showMode === "all") {
    showMode = "active";
    toggleFilter.textContent = "Show completed";
  } else if (showMode === "active") {
    showMode = "completed";
    toggleFilter.textContent = "Show all";
  } else {
    showMode = "all";
    toggleFilter.textContent = "Show active";
  }
  renderTodos();
});

clearCompleted.addEventListener("click", () => {
  todos = todos.filter((task) => !task.done);
  saveTodos();
  renderTodos();
});

clearAll.addEventListener("click", () => {
  if (todos.length === 0) return;
  const confirmClear = confirm("Clear all tasks? This cannot be undone.");
  if (confirmClear) {
    todos = [];
    saveTodos();
    renderTodos();
  }
});

noteForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = noteInput.value;
  if (!text.trim()) {
    noteInput.focus();
    return;
  }
  addNote(text);
  noteInput.value = "";
  noteInput.focus();
});

navButtons.forEach((button) => {
  button.addEventListener("click", () => showView(button.dataset.view));
});

subjectButtons.forEach((button) => {
  button.addEventListener("click", () => {
    showView("tasks");
    subjectSelect.value = button.textContent;
  });
});

selectQuote();
renderTodos();
renderNotes();
updateStats();
