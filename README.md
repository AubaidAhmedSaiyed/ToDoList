# Web Development Projects — Full Documentation

VIDEO: https://youtu.be/hflAIwBZt7c

## Task 5 — To-Do List Web App (Taskpad)

### Objective
Build a task management application where users can add, delete, and mark tasks as complete. Tasks must persist after a page refresh using `localStorage`.

### Product Concept
**Taskpad** is designed with a warm, analogue paper-journal aesthetic — warm ivory tones, serif typography, terracotta accents — as a deliberate contrast to the typical cold, clinical to-do app.

### File Structure
```
todo-app/
├── index.html      — Markup
├── styles.css      — All styling
└── app.js          — All application logic and localStorage handling
```

### Features

#### Add Task
- Input field with `maxlength="120"` to prevent excessively long tasks
- Triggers on button click or `Enter` keypress
- Validates that the field is not empty before adding
- Duplicate detection: compares the new task text (lowercased) against all existing task texts. If a match is found, a hint message appears instead of adding
- New tasks are added to the **front** of the array (`tasks.unshift(...)`) so they appear at the top of the list
- If the user is on the "Completed" filter when a new task is added, the filter resets to "All" so the new task is visible immediately

#### Delete Task
- Each task has a trash icon button that is invisible by default (`opacity: 0`) and fades in on row hover (`opacity: 1`) — keeps the UI clean
- On click, a `.removing` CSS class is applied which triggers a `@keyframes slideOut` animation (slides right and collapses height)
- The actual array mutation and re-render happen inside the `animationend` event listener, so the animation completes before the DOM updates
- If the element is not found in the DOM (edge case), falls back to immediate deletion

#### Mark as Complete
- Each task has a circular button on the left
- On click, `task.done` is toggled in the array and saved to `localStorage`
- The circle fills green with a CSS-drawn checkmark (no image or icon library — pure `border` trick with `rotate(45deg)`)
- The task text gets `text-decoration: line-through` and colour fades to `var(--ink-faint)`
- Transitions are CSS-based so the change feels smooth

#### localStorage Persistence
- The storage key is `'taskpad_tasks'`
- Every mutation (add, toggle, delete, clear) calls `saveTasks()` which does `localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))`
- On page load, `loadTasks()` runs `JSON.parse(localStorage.getItem(STORAGE_KEY))` inside a `try/catch` — if the data is corrupted or missing, it silently falls back to an empty array
- After loading, `renderTasks()` rebuilds the entire list from the in-memory `tasks` array

#### Filters
- Three buttons: All, Active, Completed
- Active filter is stored in the module-level `let filter` variable
- `getFilteredTasks()` returns a subset of the array based on current filter
- Each filter has a unique empty state message (e.g. "All caught up!" for Active, "Nothing completed yet" for Completed)
- The active filter button gets a bottom border in terracotta colour

#### Progress Bar
- Calculates `done / total * 100` on every render
- CSS `width` transition on `.progress-fill` animates smoothly from value to value using `cubic-bezier(0.4, 0, 0.2, 1)`
- Shows "X of Y done" as a text label beside the bar

#### Clear Completed
- Button only appears when at least one task is done (toggled with `.hidden` class)
- Filters the array to keep only `task.done === false` tasks, saves, and re-renders

### Design System

| Token | Value |
|---|---|
| Paper background | `#f7f3ec` |
| Accent (Terracotta) | `#c0602a` |
| Completion green | `#4a7c59` |
| Display font | Lora (serif) |
| UI font | DM Sans |
| Date font | Caveat (handwritten) |

### Data Model
Each task is a plain object:
```javascript
{
  id: "lf3k2abc",       // generated via Date.now().toString(36) + random
  text: "Buy groceries",
  done: false,
  createdAt: 1718000000000
}
```

### Responsive Behaviour
- Layout is a centred single column (`max-width: 540px`) on all screen sizes — this is intentional, as a to-do app has no need for multi-column layout
- On very small screens (`≤400px`) the input row and card paddings tighten

