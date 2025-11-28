# Task Planner - User Guide

## 📋 Description

Task Planner is a simple and convenient web application for task management. It allows you to create, edit, filter, and organize your tasks with an intuitive interface.

## 🚀 Getting Started

### Installation

1. Download all project files:
   (Or clone git clone git@git.platform.alem.school:daabdrakh/task-planner.git) 
   - `index.html`
   - `style.css`
   - `script.js`

2. Place all files in one folder

3. Open `index.html` in your web browser

The application is ready to use! All data is saved locally in your browser.

## ✨ Main Features

### Adding a Task

1. Enter the task text in the input field at the top of the page
2. Click the **"Add Task"** button or press **Enter**
3. The task will appear in the list below

### Managing Tasks

- **Mark as completed** — click the checkbox to the left of the task
- **Edit** — click the **"Edit"** button to the right of the task
- **Delete** — click the **"Delete"** button to the right of the task

### Selecting Multiple Tasks

- **Simple selection** — click on a task (not on buttons or checkbox)
- **Multiple selection** — click on multiple tasks
- **Range selection** — hold **Shift** and click on another task to select all tasks between them

When tasks are selected, a bulk actions panel will appear with buttons:
- **Mark Complete** — mark all selected tasks as completed
- **Delete** — delete all selected tasks

### Filtering Tasks

Use the **filter** dropdown menu:
- **All Tasks** — show all tasks
- **Active** — show only active tasks
- **Completed** — show only completed tasks

### Sorting Tasks

Use the **sort** dropdown menu:
- **Custom Order** — your own order (draggable)
- **Sort by Title** — alphabetical sorting
- **Sort by Date** — sort by creation date
- **Sort by Status** — sort by status (active → completed)

### Dragging Tasks

When **"Custom Order"** mode is selected:
1. Hover over a task
2. Hold down the left mouse button
3. Drag the task to the desired location
4. Release the mouse button

## 💾 Data Storage

All your tasks are automatically saved in the browser's local storage (LocalStorage). Data is saved:
- When adding a new task
- When editing a task
- When changing task status
- When deleting a task
- When changing task order

Your tasks will remain accessible even after closing the browser!

## 🔗 URL Parameters

The application updates the URL with information about the current state:
- `filter` — current filter (active/completed)
- `sort` — current sorting (title/date/status)
- `total` — total number of tasks
- `completed` — number of completed tasks

You can share the URL with configured filters and sorting.

## 📱 Responsive Design

The application is fully adapted for mobile devices and works correctly on screens of any size.

## 🎨 Interface Features

- Modern gradient design
- Smooth animations and transitions
- Visual feedback on interaction
- Clear icons and buttons
- Empty state with hints for new users

## ⌨️ Keyboard Shortcuts

- **Enter** — add task (when focus is in the input field)
- **Shift + click** — select range of tasks

## 🔒 Privacy

All data is stored locally in your browser. No information is sent to external servers.

---

**Enjoy using Task Planner! 🎯**

---

Made by **daabdrakh**