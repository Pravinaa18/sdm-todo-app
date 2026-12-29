# SDM Technology — Week 2 To-Do Application

A modern, responsive To-Do web application built for the **SDM Technology Full Stack Development Internship (Week 2)**. It lets you add, complete, filter and delete tasks, shows live statistics, and saves everything automatically in the browser using LocalStorage — no backend or build step required.

---

## Technologies Used

| Technology | Purpose |
| --- | --- |
| HTML5 | Semantic page structure |
| CSS3 | Responsive dashboard layout, animations and styling |
| Vanilla JavaScript (ES6) | DOM manipulation, event handling and application logic |
| Browser LocalStorage | Persisting tasks across page refreshes and browser sessions |

No frameworks, libraries, Node.js, backend servers or paid APIs are used.

---

## Features

- **Add tasks** via the input field using the **Add Task** button or the **Enter** key.
- **Prevent empty tasks** with inline and toast validation messages.
- **Duplicate protection** — the same task name (case-insensitive) cannot be added twice.
- **Mark tasks complete / active** with custom animated checkboxes.
- **Delete individual tasks** with a confirmation modal before removal.
- **Clear Completed** button to remove all finished tasks at once.
- **Instant filtering** — All Tasks, Active and Completed with live counts.
- **Live statistics** — total, active and completed counts plus a completion progress bar.
- **Automatic LocalStorage persistence** — tasks are saved whenever they are added, deleted or toggled, and restored on reload.
- **Current date** displayed in the header.
- **Success / info / error feedback** through toast notifications.
- **Friendly empty states** tailored to the selected filter.
- **Responsive design** for desktop, tablet and mobile screens.
- **Accessible** — semantic HTML, ARIA labels, keyboard support and visible focus states.

---

## Project Folder Structure

```text
SDM-Week2-TodoApp/
├── index.html   # Page structure and semantic markup
├── style.css    # Dashboard styling, transitions and responsive breakpoints
├── script.js    # Task logic, DOM manipulation, event handling and LocalStorage
├── README.md    # Project documentation
└── .gitignore   # Files excluded from Git
```

---

## How to Run Locally

1. Download or clone this repository.
2. Open the `SDM-Week2-TodoApp` folder.
3. Double-click `index.html` to open it directly in any modern browser (Chrome, Edge, Firefox or Safari).

**Optional — run with a local server:**

```bash
cd SDM-Week2-TodoApp
python3 -m http.server 8000
```

Then visit [http://localhost:8000](http://localhost:8000).

No installation, dependencies or build commands are needed.

---

## Testing Checklist

- [x] Adding a task (button and Enter key)
- [x] Deleting a task with confirmation (and Cancel / Escape)
- [x] Completing and uncompleting tasks
- [x] Filtering: All Tasks, Active, Completed
- [x] Refreshing the page and verifying saved tasks
- [x] Clearing completed tasks
- [x] Empty task validation
- [x] Duplicate task validation
- [x] Statistics and progress bar updates
- [x] Responsive layout at desktop, tablet and mobile widths

---

## Screenshots

> Add your own screenshots to a `screenshots/` folder and update the paths below before submitting.

### Desktop Dashboard

![Desktop view](screenshots/desktop-dashboard.png)

### Mobile View

![Mobile view](screenshots/mobile-dashboard.png)

**How to capture a professional screenshot:**
1. Open the app in Chrome and add 4–6 realistic tasks; complete 2 of them so the stats and progress bar look lively.
2. Press `F12` to open DevTools, then press `Ctrl + Shift + M` (Windows/Linux) or `Cmd + Shift + M` (macOS) to toggle device mode.
3. Choose **Desktop 1280 × 800** for the desktop shot and **iPhone 13 / 390 × 844** for the mobile shot.
4. Use the DevTools menu (`⋮`) → **Capture screenshot** to save a clean PNG without browser chrome.
5. Save the files as `screenshots/desktop-dashboard.png` and `screenshots/mobile-dashboard.png`, then commit them.

---

## Links

- **GitHub Repository:** `https://github.com/your-username/SDM-Week2-TodoApp` *(replace with your repository URL)*
- **Live Demo (GitHub Pages):** `https://your-username.github.io/SDM-Week2-TodoApp/` *(replace with your Pages URL)*

---

## Pushing This Project to GitHub

Run these commands from inside the `SDM-Week2-TodoApp` folder:

```bash
# 1. Initialise Git (skip if the folder is already a repository)
git init

# 2. Stage all project files
git add .

# 3. Create a meaningful commit
git commit -m "Add responsive Week 2 To-Do app with filters and LocalStorage"

# 4. Create an empty repository named SDM-Week2-TodoApp on github.com, then connect it
git branch -M main
git remote add origin https://github.com/your-username/SDM-Week2-TodoApp.git

# 5. Push to GitHub
git push -u origin main
```

> If you already cloned an empty repository from GitHub, skip `git init` and `git remote add origin` — just run `git add .`, `git commit -m "..."`, and `git push -u origin main`.

---

## Deploying with GitHub Pages

1. Push your project to GitHub (see above).
2. Open your repository on GitHub and go to **Settings → Pages**.
3. Under **Build and deployment → Source**, select **Deploy from a branch**.
4. Choose branch **`main`** and folder **`/ (root)`**, then click **Save**.
5. Wait a minute and open the URL shown at the top of the Pages section:
   `https://your-username.github.io/SDM-Week2-TodoApp/`
6. Paste that URL into the **Live Demo** section of this README.

Because this project is plain HTML, CSS and JavaScript, GitHub Pages serves it directly with no build configuration.

---

## Author

SDM Technology Full Stack Development Internship — Week 2 Submission
