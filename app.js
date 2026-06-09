const STORAGE_KEY = 'taskpad_tasks';
let a;
let tasks = [];
let filter = 'all';

const taskInput    = document.getElementById('task-input');
const addBtn       = document.getElementById('add-btn');
const taskList     = document.getElementById('task-list');
const emptyState   = document.getElementById('empty-state');
const emptyTitle   = document.getElementById('empty-title');
const emptySub     = document.getElementById('empty-sub');
const progressFill = document.getElementById('progress-fill');
const progressLabel= document.getElementById('progress-label');
const remainingCount = document.getElementById('remaining-count');
const clearBtn     = document.getElementById('clear-btn');
const inputHint    = document.getElementById('input-hint');
const headerDate   = document.getElementById('header-date');
const filterBtns   = document.querySelectorAll('.filter-btn');

function formatDate() {
  return new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    tasks = raw ? JSON.parse(raw) : [];
  } catch {
    tasks = [];
  }
}

function getFilteredTasks() {
  if (filter === 'active') return tasks.filter(t => !t.done);
  if (filter === 'completed') return tasks.filter(t => t.done);
  return tasks;
}

function updateProgress() {
  const total = tasks.length;
  const done = tasks.filter(t => t.done).length;
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);
  progressFill.style.width = pct + '%';
  progressLabel.textContent = `${done} of ${total} done`;
}

function updateFooter() {
  const active = tasks.filter(t => !t.done).length;
  const completed = tasks.filter(t => t.done).length;
  remainingCount.textContent = active === 1 ? '1 task left' : `${active} tasks left`;
  clearBtn.classList.toggle('hidden', completed === 0);
}

function renderTasks() {
  const visible = getFilteredTasks();
  taskList.innerHTML = '';

  if (visible.length === 0) {
    taskList.classList.add('hidden');
    emptyState.classList.remove('hidden');
    if (filter === 'active') {
      emptyTitle.textContent = 'All caught up!';
      emptySub.textContent = 'No active tasks — great work.';
    } else if (filter === 'completed') {
      emptyTitle.textContent = 'Nothing completed yet';
      emptySub.textContent = 'Finish a task and it will appear here.';
    } else {
      emptyTitle.textContent = 'Nothing here yet';
      emptySub.textContent = 'Add a task above to get started.';
    }
  } else {
    taskList.classList.remove('hidden');
    emptyState.classList.add('hidden');

    visible.forEach(task => {
      const li = document.createElement('li');
      li.className = 'task-item' + (task.done ? ' done' : '');
      li.dataset.id = task.id;

      const check = document.createElement('button');
      check.className = 'task-check' + (task.done ? ' checked' : '');
      check.setAttribute('aria-label', task.done ? 'Mark as active' : 'Mark as complete');
      check.addEventListener('click', () => toggleTask(task.id));

      const text = document.createElement('span');
      text.className = 'task-text';
      text.textContent = task.text;

      const del = document.createElement('button');
      del.className = 'task-del';
      del.setAttribute('aria-label', 'Delete task');
      del.innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>`;
      del.addEventListener('click', () => deleteTask(task.id));

      li.appendChild(check);
      li.appendChild(text);
      li.appendChild(del);
      taskList.appendChild(li);
    });
  }

  updateProgress();
  updateFooter();
}

function addTask() {
  const text = taskInput.value.trim();
  if (!text) {
    inputHint.textContent = 'Please enter a task first.';
    taskInput.focus();
    setTimeout(() => { inputHint.textContent = ''; }, 2000);
    return;
  }
  if (tasks.some(t => t.text.toLowerCase() === text.toLowerCase())) {
    inputHint.textContent = 'This task already exists.';
    setTimeout(() => { inputHint.textContent = ''; }, 2000);
    return;
  }

  tasks.unshift({ id: generateId(), text, done: false, createdAt: Date.now() });
  saveTasks();
  taskInput.value = '';
  inputHint.textContent = '';

  if (filter === 'completed') {
    filter = 'all';
    filterBtns.forEach(b => b.classList.toggle('active', b.dataset.filter === 'all'));
  }

  renderTasks();
}

function toggleTask(id) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;
  task.done = !task.done;
  saveTasks();
  renderTasks();
}

function deleteTask(id) {
  const li = taskList.querySelector(`[data-id="${id}"]`);
  if (li) {
    li.classList.add('removing');
    li.addEventListener('animationend', () => {
      tasks = tasks.filter(t => t.id !== id);
      saveTasks();
      renderTasks();
    }, { once: true });
  } else {
    tasks = tasks.filter(t => t.id !== id);
    saveTasks();
    renderTasks();
  }
}

function clearCompleted() {
  tasks = tasks.filter(t => !t.done);
  saveTasks();
  renderTasks();
}

addBtn.addEventListener('click', addTask);
taskInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') addTask();
});
taskInput.addEventListener('input', () => {
  if (inputHint.textContent) inputHint.textContent = '';
});

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filter = btn.dataset.filter;
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderTasks();
  });
});

clearBtn.addEventListener('click', clearCompleted);

headerDate.textContent = formatDate();
loadTasks();
renderTasks();
taskInput.focus();