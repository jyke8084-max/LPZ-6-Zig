let tasks = [];
let currentCategoryFilter = 'all';
let currentSearchQuery = '';
let currentSort = 'default';

// Загрузка из localStorage
function loadTasks() {
    const saved = localStorage.getItem('tasks');
    if (saved) {
        tasks = JSON.parse(saved);
    } else {
        // Примеры задач
        tasks = [
            {
                id: Date.now(),
                text: 'Сдать отчет по проекту',
                priority: 'high',
                category: 'work',
                dueDate: '2024-03-20',
                createdAt: Date.now(),
                updatedAt: Date.now()
            },
            {
                id: Date.now() + 1,
                text: 'Купить продукты',
                priority: 'low',
                category: 'home',
                dueDate: '',
                createdAt: Date.now(),
                updatedAt: Date.now()
            },
            {
                id: Date.now() + 2,
                text: 'Подготовиться к экзамену',
                priority: 'medium',
                category: 'study',
                dueDate: new Date().toISOString().split('T')[0],
                createdAt: Date.now(),
                updatedAt: Date.now()
            }
        ];
    }
}

function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// ========== РАБОТА С ДАТАМИ (задание №2) ==========
function isOverdue(dueDate) {
    if (!dueDate) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dueDate);
    due.setHours(0, 0, 0, 0);
    return due < today;
}

function isToday(dueDate) {
    if (!dueDate) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dueDate);
    due.setHours(0, 0, 0, 0);
    return due.getTime() === today.getTime();
}


function getFilteredTasks() {
    let filtered = tasks.filter(task => {
        // Фильтр по категории
        if (currentCategoryFilter !== 'all' && task.category !== currentCategoryFilter) {
            return false;
        }
        // Поиск по тексту
        if (currentSearchQuery && !task.text.toLowerCase().includes(currentSearchQuery.toLowerCase())) {
            return false;
        }
        return true;
    });
    return filtered;
}

// ========== СОРТИРОВКА (задания №1 и №2) ==========
function sortTasks(tasksArray) {
    const sorted = [...tasksArray];
    
    if (currentSort === 'priority') {
        // Сортировка по приоритету: высокие сверху
        const priorityOrder = { high: 1, medium: 2, low: 3 };
        sorted.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
    } 
    else if (currentSort === 'deadline') {
        // Сортировка по срокам: просроченные, сегодня, остальные
        sorted.sort((a, b) => {
            const aOverdue = isOverdue(a.dueDate);
            const bOverdue = isOverdue(b.dueDate);
            if (aOverdue !== bOverdue) return aOverdue ? -1 : 1;
            
            const aToday = isToday(a.dueDate);
            const bToday = isToday(b.dueDate);
            if (aToday !== bToday) return aToday ? -1 : 1;
            
            if (!a.dueDate && !b.dueDate) return 0;
            if (!a.dueDate) return 1;
            if (!b.dueDate) return -1;
            return new Date(a.dueDate) - new Date(b.dueDate);
        });
    }
    // По умолчанию - по дате создания (новые сверху)
    else {
        sorted.sort((a, b) => b.createdAt - a.createdAt);
    }
    
    return sorted;
}

// ========== ПОДСВЕТКА ПОИСКА (задание №4) ==========
function highlightText(text, query) {
    if (!query) return text;
    const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
    return text.replace(regex, '<span class="highlight">$1</span>');
}


function render() {
    let filtered = getFilteredTasks();
    const sorted = sortTasks(filtered);
    
    // Обновляем фильтры категорий с количеством
    renderCategoryFilters();
    
    const tasksList = document.getElementById('tasksList');
    
    if (sorted.length === 0) {
        tasksList.innerHTML = '<div class="empty-message">📭 Ничего не найдено</div>';
        return;
    }
    
    tasksList.innerHTML = sorted.map(task => {
        // Определяем классы
        let priorityClass = `priority-${task.priority}`;
        let overdueClass = isOverdue(task.dueDate) ? 'overdue' : '';
        let todayClass = isToday(task.dueDate) ? 'today' : '';
        
        // Приоритет текстом
        const priorityText = {
            high: '🔴 Высокий',
            medium: '🟡 Средний',
            low: '🟢 Низкий'
        }[task.priority];
        
        // Категория текстом
        const categoryText = {
            work: '💼 Работа',
            study: '📚 Учеба',
            personal: '❤️ Личное',
            home: '🏠 Дом'
        }[task.category];
        
        // Дата
        const dateText = task.dueDate ? `📅 ${task.dueDate}` : '⏳ Без срока';
        
        // Подсветка поиска в тексте
        const highlightedText = highlightText(task.text, currentSearchQuery);
        
        return `
            <div class="task-item ${priorityClass} ${overdueClass} ${todayClass}" data-id="${task.id}">
                <div class="task-content">
                    <div class="task-info">
                        <div class="task-text" data-id="${task.id}">${highlightedText}</div>
                        <div class="task-meta">
                            <span class="priority-badge">${priorityText}</span>
                            <span class="category-badge">${categoryText}</span>
                            <span class="date-badge">${dateText}</span>
                            ${task.updatedAt !== task.createdAt ? `<span class="date-badge">✏️ изменено ${new Date(task.updatedAt).toLocaleDateString()}</span>` : ''}
                        </div>
                    </div>
                    <div class="task-actions">
                        <button class="edit-btn" data-id="${task.id}">✏️</button>
                        <button class="delete-btn" data-id="${task.id}">🗑️</button>
                    </div>
                </div>
            </div>
        `;
    }).join('');
    
    // Добавляем обработчики для двойного клика (задание №5)
    document.querySelectorAll('.task-text').forEach(el => {
        el.addEventListener('dblclick', (e) => {
            e.stopPropagation();
            const taskId = parseInt(el.dataset.id);
            startEditing(taskId);
        });
    });
    
    // Обработчики для кнопок редактирования и удаления
    document.querySelectorAll('.edit-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const taskId = parseInt(btn.dataset.id);
            startEditing(taskId);
        });
    });
    
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const taskId = parseInt(btn.dataset.id);
            deleteTask(taskId);
        });
    });
}


function startEditing(taskId) {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;
    
    const taskElement = document.querySelector(`.task-item[data-id="${taskId}"]`);
    const textElement = taskElement.querySelector('.task-text');
    const originalText = task.text;
    
    // Создаем поле ввода
    const input = document.createElement('input');
    input.type = 'text';
    input.value = originalText;
    input.className = 'edit-input';
    
    // Заменяем текст на поле ввода
    textElement.replaceWith(input);
    input.focus();
    
    function saveEdit() {
        const newText = input.value.trim();
        if (newText && newText !== originalText) {
            task.text = newText;
            task.updatedAt = Date.now();
            saveTasks();
        }
        render();
    }
    
    function cancelEdit() {
        render();
    }
    
    input.addEventListener('blur', saveEdit);
    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            saveEdit();
        } else if (e.key === 'Escape') {
            cancelEdit();
        }
    });
}

function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    saveTasks();
    render();
}

// ========== ФИЛЬТРЫ КАТЕГОРИЙ (задание №3) ==========
function renderCategoryFilters() {
    const categories = ['all', 'work', 'study', 'personal', 'home'];
    const categoryNames = {
        all: 'Все',
        work: 'Работа',
        study: 'Учеба',
        personal: 'Личное',
        home: 'Дом'
    };
    
    // Подсчет количества задач в каждой категории
    const counts = {};
    categories.forEach(cat => {
        if (cat === 'all') {
            counts[cat] = tasks.length;
        } else {
            counts[cat] = tasks.filter(t => t.category === cat).length;
        }
    });
    
    const filtersHtml = categories.map(cat => `
        <button class="cat-filter ${currentCategoryFilter === cat ? 'active' : ''}" data-category="${cat}">
            ${categoryNames[cat]}
            <span class="cat-count">${counts[cat]}</span>
        </button>
    `).join('');
    
    document.getElementById('categoryFilters').innerHTML = filtersHtml;
    
    // Добавляем обработчики
    document.querySelectorAll('.cat-filter').forEach(btn => {
        btn.addEventListener('click', () => {
            currentCategoryFilter = btn.dataset.category;
            render();
        });
    });
}

function addTask() {
    const textInput = document.getElementById('taskInput');
    const text = textInput.value.trim();
    
    if (!text) {
        alert('Введите текст задачи!');
        return;
    }
    
    const priority = document.getElementById('prioritySelect').value;
    const category = document.getElementById('categorySelect').value;
    const dueDate = document.getElementById('dateInput').value;
    
    const newTask = {
        id: Date.now(),
        text: text,
        priority: priority,
        category: category,
        dueDate: dueDate || '',
        createdAt: Date.now(),
        updatedAt: Date.now()
    };
    
    tasks.push(newTask);
    saveTasks();
    
    // Очищаем форму
    textInput.value = '';
    document.getElementById('dateInput').value = '';
    
    render();
}

// ========== ПОИСК (задание №4) ==========
function initSearch() {
    const searchInput = document.getElementById('searchInput');
    searchInput.addEventListener('input', (e) => {
        currentSearchQuery = e.target.value;
        render();
    });
}

function initSorting() {
    const sortBtns = document.querySelectorAll('.sort-btn');
    sortBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const sortType = btn.dataset.sort;
            currentSort = sortType;
            
            // Обновляем активную кнопку
            sortBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            render();
        });
    });
}

// ========== ТЁМНАЯ ТЕМА (задание №6) ==========
function initTheme() {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        document.body.classList.add('dark');
        document.body.classList.remove('light');
        document.getElementById('themeToggle').textContent = '☀️ Светлая тема';
    } else {
        document.body.classList.add('light');
        document.body.classList.remove('dark');
        document.getElementById('themeToggle').textContent = '🌙 Тёмная тема';
    }
}

function toggleTheme() {
    if (document.body.classList.contains('light')) {
        document.body.classList.remove('light');
        document.body.classList.add('dark');
        localStorage.setItem('theme', 'dark');
        document.getElementById('themeToggle').textContent = '☀️ Светлая тема';
    } else {
        document.body.classList.remove('dark');
        document.body.classList.add('light');
        localStorage.setItem('theme', 'light');
        document.getElementById('themeToggle').textContent = '🌙 Тёмная тема';
    }
}


function init() {
    loadTasks();
    initTheme();
    initSearch();
    initSorting();
    
    document.getElementById('addTaskBtn').addEventListener('click', addTask);
    document.getElementById('taskInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTask();
    });
    document.getElementById('themeToggle').addEventListener('click', toggleTheme);
    
    render();
}

// Запуск приложения
init();