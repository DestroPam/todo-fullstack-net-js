const API_URL = 'http://localhost:5274/api/tasks'; // ИЗМЕНИ НА СВОЙ АДРЕС (http или https!)

const taskInput = document.getElementById('taskInput');
const addButton = document.getElementById('addButton');
const taskList = document.getElementById('taskList');
const filterBtns = document.querySelectorAll('.filter-btn');

let currentFilter = 'all';

// Загрузка задач при старте
document.addEventListener('DOMContentLoaded', () => {
    fetchTasks();
    setupEventListeners();
});

function setupEventListeners() {
    addButton.addEventListener('click', addTask);
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTask();
    });

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            fetchTasks();
        });
    });
}

async function fetchTasks() {
    try {
        const response = await fetch(API_URL);
        const tasks = await response.json();
        renderTasks(tasks);
    } catch (error) {
        console.error('Ошибка загрузки задач:', error);
        taskList.innerHTML = '<li class="task-item">Не удалось загрузить задачи...</li>';
    }
}

function renderTasks(tasks) {
    taskList.innerHTML = '';

    const filteredTasks = tasks.filter(task => {
        if (currentFilter === 'active') return !task.isCompleted;
        if (currentFilter === 'completed') return task.isCompleted;
        return true;
    });

    if (filteredTasks.length === 0) {
        taskList.innerHTML = '<li class="task-item">Нет задач</li>';
        return;
    }

    filteredTasks.forEach(task => {
        const li = document.createElement('li');
        li.className = 'task-item';
        if (task.isCompleted) li.classList.add('completed');

        li.innerHTML = `
            <input type="checkbox" ${task.isCompleted ? 'checked' : ''}>
            <span class="task-text">${escapeHtml(task.title)}</span>
            <button class="delete-btn">Удалить</button>
        `;

        // Чекбокс — переключение статуса
        li.querySelector('input[type="checkbox"]').addEventListener('change', () => {
            toggleTask(task.id, !task.isCompleted);
        });

        // Кнопка удаления
        li.querySelector('.delete-btn').addEventListener('click', () => {
            deleteTask(task.id);
        });

        taskList.appendChild(li);
    });
}

async function addTask() {
    const title = taskInput.value.trim();
    if (!title) return;

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title })
        });

        if (response.ok) {
            taskInput.value = '';
            fetchTasks();
        }
    } catch (error) {
        console.error('Ошибка добавления задачи:', error);
    }
}

async function toggleTask(id, isCompleted) {
    try {
        await fetch(`${API_URL}/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ isCompleted })
        });
        fetchTasks();
    } catch (error) {
        console.error('Ошибка обновления задачи:', error);
    }
}

async function deleteTask(id) {
    try {
        await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
        fetchTasks();
    } catch (error) {
        console.error('Ошибка удаления задачи:', error);
    }
}

// Защита от XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}