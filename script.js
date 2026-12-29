/* ==========================================================================
   SDM Technology - Week 2 To-Do App
   Vanilla JavaScript: DOM manipulation, event handling & localStorage
   ========================================================================== */

"use strict";

/* ---------- 1. Constants and DOM references ---------- */

// Key used to store the task array in browser LocalStorage
const STORAGE_KEY = "sdm_week2_todo_tasks";

// Static SVG icons inserted into elements created with document.createElement()
const CHECK_ICON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" ' +
  'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  '<polyline points="20 6 9 17 4 12"></polyline></svg>';

const TRASH_ICON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
  'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  '<polyline points="3 6 5 6 21 6"></polyline>' +
  '<path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>' +
  "</svg>";

const EMPTY_MESSAGES = {
  all: {
    title: "No tasks yet",
    description: "Add your first task above to get started.",
  },
  active: {
    title: "No active tasks",
    description: "You are all caught up! Everything on your list is done.",
  },
  completed: {
    title: "No completed tasks",
    description: "Tick off a task and it will appear here.",
  },
};

// Grab elements once so the rest of the code stays clean and readable
const currentDateEl = document.querySelector("#current-date");
const totalCountEl = document.querySelector("#total-count");
const activeCountEl = document.querySelector("#active-count");
const completedCountEl = document.querySelector("#completed-count");
const progressPercentEl = document.querySelector("#progress-percent");
const progressBarEl = document.querySelector("#progress-bar");
const progressFillEl = document.querySelector("#progress-fill");
const taskForm = document.querySelector("#task-form");
const taskInput = document.querySelector("#task-input");
const formMessage = document.querySelector("#form-message");
const filterTabs = document.querySelector("#filter-tabs");
const clearCompletedButton = document.querySelector("#clear-completed-button");
const taskList = document.querySelector("#task-list");
const emptyState = document.querySelector("#empty-state");
const emptyTitle = document.querySelector("#empty-title");
const emptyDescription = document.querySelector("#empty-description");
const confirmModal = document.querySelector("#confirm-modal");
const modalTaskName = document.querySelector("#modal-task-name");
const modalCancelButton = document.querySelector("#modal-cancel-button");
const modalConfirmButton = document.querySelector("#modal-confirm-button");
const toast = document.querySelector("#toast");
const toastIcon = document.querySelector("#toast-icon");
const toastMessage = document.querySelector("#toast-message");

/* ---------- 2. Application state ---------- */

let tasks = loadTasks(); // Array of { id, text, completed, createdAt }
let activeFilter = "all"; // "all" | "active" | "completed"
let pendingDeleteId = null; // ID of the task waiting for delete confirmation
let lastFocusedElement = null; // Restores keyboard focus after closing the modal
let toastTimer = null;
let messageTimer = null;

/* ---------- 3. LocalStorage helpers ---------- */

/**
 * Read and parse saved tasks from LocalStorage.
 * Returns an empty array when nothing is saved or the data is invalid.
 */
function loadTasks() {
  try {
    const storedData = localStorage.getItem(STORAGE_KEY);
    if (!storedData) {
      return [];
    }

    const parsedTasks = JSON.parse(storedData);
    if (!Array.isArray(parsedTasks)) {
      return [];
    }

    // Keep only well-formed task objects so bad data cannot break the UI
    return parsedTasks
      .filter(
        (item) =>
          item &&
          typeof item.id === "string" &&
          typeof item.text === "string" &&
          item.text.trim() !== ""
      )
      .map((item) => ({
        id: item.id,
        text: item.text,
        completed: Boolean(item.completed),
        createdAt: item.createdAt || new Date().toISOString(),
      }));
  } catch (error) {
    console.warn("Unable to load tasks from LocalStorage:", error);
    return [];
  }
}

/**
 * Save the current task list to LocalStorage as a JSON string.
 * Called after every add, delete, toggle and clear action.
 */
function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    console.warn("Unable to save tasks to LocalStorage:", error);
    showToast("Could not save tasks in this browser.", "error");
  }
}

/* ---------- 4. Small utility functions ---------- */

/** Generate a simple unique ID for a new task. */
function createTaskId() {
  return Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7);
}

/** Format a timestamp into a short, friendly "Added ..." label. */
function formatCreatedAt(isoString) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return "Added just now";
  }

  const formatted = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);

  return "Added " + formatted;
}

/** Display today's date in the header. */
function displayCurrentDate() {
  const now = new Date();
  currentDateEl.textContent = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(now);
  currentDateEl.dateTime = now.toISOString().slice(0, 10);
}

/** Show a short inline message under the task input. */
function showFormMessage(message, type) {
  clearTimeout(messageTimer);
  formMessage.textContent = message;
  formMessage.className = "form-message" + (type ? " is-" + type : "");

  if (message) {
    messageTimer = setTimeout(() => {
      formMessage.textContent = "";
      formMessage.className = "form-message";
    }, 3500);
  }
}

/** Show a temporary toast notification in the bottom corner. */
function showToast(message, type) {
  clearTimeout(toastTimer);

  const icons = { success: "✓", error: "!", info: "i" };
  toast.className = "toast is-" + type;
  toastIcon.textContent = icons[type] || icons.info;
  toastMessage.textContent = message;
  toast.hidden = false;

  toastTimer = setTimeout(() => {
    toast.hidden = true;
  }, 3200);
}

/** Clear validation styling as soon as the user starts typing again. */
function clearInputError() {
  taskInput.classList.remove("is-invalid");
  if (formMessage.classList.contains("is-error")) {
    showFormMessage("", "");
  }
}

/* ---------- 5. Rendering ---------- */

/**
 * Build one task card element using document.createElement().
 * Task text is inserted with textContent so user input is never treated as HTML.
 */
function createTaskElement(task) {
  const card = document.createElement("li");
  card.className = "task-card" + (task.completed ? " is-completed" : "");
  card.dataset.id = task.id;
  card.dataset.completed = String(task.completed);

  // Custom checkbox wrapped in a label so both the box and label are clickable
  const checkLabel = document.createElement("label");
  checkLabel.className = "task-check-wrap";

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.className = "task-checkbox";
  checkbox.dataset.action = "toggle";
  checkbox.checked = task.completed;
  checkbox.setAttribute(
    "aria-label",
    (task.completed ? "Mark as active: " : "Mark as completed: ") + task.text
  );

  const customCheckbox = document.createElement("span");
  customCheckbox.className = "custom-checkbox";
  customCheckbox.setAttribute("aria-hidden", "true");
  customCheckbox.innerHTML = CHECK_ICON;

  checkLabel.append(checkbox, customCheckbox);

  // Task description and timestamp
  const body = document.createElement("div");
  body.className = "task-body";

  const textEl = document.createElement("p");
  textEl.className = "task-text";
  textEl.textContent = task.text;

  const metaEl = document.createElement("span");
  metaEl.className = "task-meta";
  metaEl.textContent = formatCreatedAt(task.createdAt);

  body.append(textEl, metaEl);

  // Delete button (handled through event delegation on the list)
  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.className = "btn-delete";
  deleteButton.dataset.action = "delete";
  deleteButton.title = "Delete task";
  deleteButton.setAttribute("aria-label", "Delete task: " + task.text);
  deleteButton.innerHTML = TRASH_ICON;

  card.append(checkLabel, body, deleteButton);
  return card;
}

/** Return only the tasks that match the currently selected filter. */
function getVisibleTasks() {
  if (activeFilter === "active") {
    return tasks.filter((task) => !task.completed);
  }
  if (activeFilter === "completed") {
    return tasks.filter((task) => task.completed);
  }
  return tasks;
}

/** Recalculate and display all counters, progress and filter tab counts. */
function updateStats() {
  const total = tasks.length;
  const completed = tasks.filter((task) => task.completed).length;
  const active = total - completed;
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

  totalCountEl.textContent = total;
  activeCountEl.textContent = active;
  completedCountEl.textContent = completed;

  document.querySelector('[data-count="all"]').textContent = total;
  document.querySelector('[data-count="active"]').textContent = active;
  document.querySelector('[data-count="completed"]').textContent = completed;

  progressPercentEl.textContent = percent + "%";
  progressFillEl.style.width = percent + "%";
  progressBarEl.setAttribute("aria-valuenow", String(percent));
}

/** Show or hide the friendly empty-state panel based on the current filter. */
function updateEmptyState(visibleCount) {
  if (visibleCount > 0) {
    emptyState.hidden = true;
    return;
  }

  const message = EMPTY_MESSAGES[activeFilter];
  emptyTitle.textContent = message.title;
  emptyDescription.textContent = message.description;
  emptyState.hidden = false;
}

/** Highlight the selected filter tab for mouse and assistive technology users. */
function updateFilterButtons() {
  const buttons = filterTabs.querySelectorAll(".filter-btn");
  buttons.forEach((button) => {
    const isSelected = button.dataset.filter === activeFilter;
    button.classList.toggle("is-active", isSelected);
    button.setAttribute("aria-selected", String(isSelected));
  });
}

/** Rebuild the task list and refresh all statistics. */
function renderTasks() {
  const visibleTasks = getVisibleTasks();

  // Clear the list, then insert all visible cards in one operation
  taskList.innerHTML = "";
  const fragment = document.createDocumentFragment();
  visibleTasks.forEach((task) => {
    fragment.appendChild(createTaskElement(task));
  });
  taskList.appendChild(fragment);

  updateStats();
  updateEmptyState(visibleTasks.length);
}

/* ---------- 6. Task operations ---------- */

/** Handle form submission (click on Add Task or press Enter). */
function handleAddTask(event) {
  event.preventDefault();
  clearInputError();

  const text = taskInput.value.trim();

  // Validation 1: do not allow empty or whitespace-only tasks
  if (text === "") {
    taskInput.classList.add("is-invalid");
    showFormMessage("Please enter a task before adding.", "error");
    showToast("Please enter a task first.", "error");
    taskInput.focus();
    return;
  }

  // Validation 2: handle duplicate task names (case-insensitive)
  const isDuplicate = tasks.some(
    (task) => task.text.trim().toLowerCase() === text.toLowerCase()
  );
  if (isDuplicate) {
    taskInput.classList.add("is-invalid");
    showFormMessage("This task already exists in your list.", "error");
    showToast("That task is already on your list.", "error");
    taskInput.focus();
    taskInput.select();
    return;
  }

  // Create, save and display the new task (newest first)
  const newTask = {
    id: createTaskId(),
    text: text,
    completed: false,
    createdAt: new Date().toISOString(),
  };
  tasks.unshift(newTask);
  saveTasks();
  renderTasks();

  taskForm.reset();
  taskInput.focus();
  showFormMessage("Task added successfully!", "success");
  showToast("Task added successfully!", "success");
}

/** Toggle a task's completed status by ID. */
function toggleTask(id) {
  const task = tasks.find((item) => item.id === id);
  if (!task) {
    return;
  }

  task.completed = !task.completed;
  saveTasks();
  renderTasks();
  showToast(task.completed ? "Task marked as completed!" : "Task moved back to active.", "success");
}

/** Permanently delete a task by ID. */
function deleteTask(id) {
  tasks = tasks.filter((task) => task.id !== id);
  saveTasks();
  renderTasks();
  showToast("Task deleted.", "info");
}

/** Remove every completed task after counting how many were removed. */
function clearCompletedTasks() {
  const completedCount = tasks.filter((task) => task.completed).length;

  if (completedCount === 0) {
    showToast("No completed tasks to clear.", "info");
    return;
  }

  tasks = tasks.filter((task) => !task.completed);
  saveTasks();
  renderTasks();
  showToast(
    "Cleared " + completedCount + (completedCount === 1 ? " completed task." : " completed tasks."),
    "success"
  );
}

/* ---------- 7. Delete confirmation modal ---------- */

function openDeleteModal(id, triggerElement) {
  const task = tasks.find((item) => item.id === id);
  if (!task) {
    return;
  }

  pendingDeleteId = id;
  lastFocusedElement = triggerElement || document.activeElement;
  modalTaskName.textContent = task.text;
  confirmModal.hidden = false;
  modalCancelButton.focus();
}

function closeDeleteModal() {
  confirmModal.hidden = true;
  pendingDeleteId = null;

  if (lastFocusedElement && document.contains(lastFocusedElement)) {
    lastFocusedElement.focus();
  }
  lastFocusedElement = null;
}

/* ---------- 8. Event listeners ---------- */

// Add task form (submit is triggered by both the button and the Enter key)
taskForm.addEventListener("submit", handleAddTask);
taskInput.addEventListener("input", clearInputError);

// Filter buttons: event delegation on the filter container
filterTabs.addEventListener("click", (event) => {
  const button = event.target.closest(".filter-btn");
  if (!button) {
    return;
  }

  activeFilter = button.dataset.filter;
  updateFilterButtons();
  renderTasks();
});

// Task list: event delegation for checkboxes (change) and delete buttons (click)
taskList.addEventListener("change", (event) => {
  if (!event.target.matches(".task-checkbox")) {
    return;
  }
  const card = event.target.closest(".task-card");
  toggleTask(card.dataset.id);
});

taskList.addEventListener("click", (event) => {
  const deleteButton = event.target.closest('[data-action="delete"]');
  if (!deleteButton) {
    return;
  }
  const card = deleteButton.closest(".task-card");
  openDeleteModal(card.dataset.id, deleteButton);
});

// Clear completed tasks
clearCompletedButton.addEventListener("click", clearCompletedTasks);

// Modal buttons, backdrop click and Escape key
modalCancelButton.addEventListener("click", closeDeleteModal);
modalConfirmButton.addEventListener("click", () => {
  if (pendingDeleteId) {
    deleteTask(pendingDeleteId);
  }
  closeDeleteModal();
});
confirmModal.addEventListener("click", (event) => {
  if (event.target === confirmModal) {
    closeDeleteModal();
  }
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !confirmModal.hidden) {
    closeDeleteModal();
  }
});

/* ---------- 9. Initialise the app on page load ---------- */

displayCurrentDate();
updateFilterButtons();
renderTasks();
