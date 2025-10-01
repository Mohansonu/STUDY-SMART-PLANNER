// Empty tasks array (no default tasks)
let tasks = [];
let events = [];
let currentDate = new Date();
let currentMonth = currentDate.getMonth();
let currentYear = currentDate.getFullYear();
let selectedDate = null;

// DOM Elements
const taskForm = document.getElementById('task-form');
const tasksContainer = document.getElementById('tasks-container');
const totalTasksEl = document.getElementById('total-tasks');
const completedTasksEl = document.getElementById('completed-tasks');
const pendingTasksEl = document.getElementById('pending-tasks');
const progressFill = document.getElementById('progress-fill');
const progressPercent = document.getElementById('progress-percent');
const deadlinesList = document.getElementById('deadlines-list');
const navLinks = document.querySelectorAll('.nav-link');
const tabContents = document.querySelectorAll('.tab-content');
const eventForm = document.getElementById('event-form');
const calendarDays = document.getElementById('calendar-days');
const currentMonthEl = document.getElementById('current-month');
const prevMonthBtn = document.getElementById('prev-month');
const nextMonthBtn = document.getElementById('next-month');
const eventsList = document.getElementById('events-list');
const calendarTaskModal = document.getElementById('calendar-task-modal');
const modalDateTitle = document.getElementById('modal-date-title');
const dateTasksList = document.getElementById('date-tasks-list');
const closeModalBtn = document.querySelector('.close-modal');
const getStartedBtn = document.getElementById('get-started-btn');

// Settings elements
const taskReminders = document.getElementById('task-reminders');
const deadlineAlerts = document.getElementById('deadline-alerts');
const dailyGoals = document.getElementById('daily-goals');
const weeklyReports = document.getElementById('weekly-reports');
const reminderTime = document.getElementById('reminder-time');
const themeSelect = document.getElementById('theme-select');
const fontSize = document.getElementById('font-size');
const compactView = document.getElementById('compact-view');
const showCompleted = document.getElementById('show-completed');
const exportData = document.getElementById('export-data');
const clearData = document.getElementById('clear-data');

// Initialize the app
function init() {
    renderTasks();
    updateStats();
    updateDeadlines();
    generateCalendar();
    updateEvents();
    loadSettings();
    
    // Add form submit events
    taskForm.addEventListener('submit', addTask);
    eventForm.addEventListener('submit', addEvent);
    
    // Add calendar navigation events
    prevMonthBtn.addEventListener('click', () => changeMonth(-1));
    nextMonthBtn.addEventListener('click', () => changeMonth(1));
    
    // Add tab navigation events
    navLinks.forEach(link => {
        link.addEventListener('click', switchTab);
    });
    
    // Add settings event listeners
    taskReminders.addEventListener('change', saveSettings);
    deadlineAlerts.addEventListener('change', saveSettings);
    dailyGoals.addEventListener('change', saveSettings);
    weeklyReports.addEventListener('change', saveSettings);
    reminderTime.addEventListener('change', saveSettings);
    themeSelect.addEventListener('change', saveSettings);
    fontSize.addEventListener('change', saveSettings);
    compactView.addEventListener('change', saveSettings);
    showCompleted.addEventListener('change', saveSettings);
    exportData.addEventListener('click', exportUserData);
    clearData.addEventListener('click', clearAllData);
    
    // Add modal event listeners
    closeModalBtn.addEventListener('click', closeModal);
    calendarTaskModal.addEventListener('click', (e) => {
        if (e.target === calendarTaskModal) {
            closeModal();
        }
    });
    
    // Add get started button event
    getStartedBtn.addEventListener('click', () => {
        document.getElementById('task-form').scrollIntoView({ behavior: 'smooth' });
    });
}

// Switch between tabs
function switchTab(e) {
    const targetTab = e.currentTarget.getAttribute('data-tab');
    
    // Update active nav link
    navLinks.forEach(link => {
        link.classList.remove('active');
    });
    e.currentTarget.classList.add('active');
    
    // Show target tab content
    tabContents.forEach(tab => {
        tab.classList.remove('active');
    });
    document.getElementById(targetTab).classList.add('active');
}

// Render tasks to the DOM
function renderTasks() {
    tasksContainer.innerHTML = '';
    
    if (tasks.length === 0) {
        tasksContainer.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-clipboard-list"></i>
                <p>No tasks yet. Add your first task above!</p>
            </div>
        `;
        return;
    }
    
    // Sort tasks: incomplete first, then by priority
    const sortedTasks = [...tasks].sort((a, b) => {
        if (a.completed !== b.completed) {
            return a.completed ? 1 : -1;
        }
        
        const priorityOrder = { high: 3, medium: 2, low: 1 };
        return priorityOrder[b.priority] - priorityOrder[a.priority];
    });
    
    sortedTasks.forEach(task => {
        const taskEl = document.createElement('div');
        taskEl.className = 'task-item';
        taskEl.innerHTML = `
            <div class="task-checkbox ${task.completed ? 'checked' : ''}" data-id="${task.id}">
                ${task.completed ? '<i class="fas fa-check"></i>' : ''}
            </div>
            <div class="task-content">
                <div class="task-title ${task.completed ? 'completed' : ''}">${task.title}</div>
                <div class="task-description">${task.description}</div>
                <div class="task-meta">
                    <span><i class="far fa-calendar"></i> ${formatDate(task.deadline)}</span>
                    <span class="deadline-priority priority-${task.priority}">${task.priority.toUpperCase()}</span>
                    <span><i class="fas fa-tag"></i> ${task.category}</span>
                </div>
            </div>
            <div class="task-actions">
                <button class="task-action-btn edit-btn" data-id="${task.id}">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="task-action-btn delete-btn" data-id="${task.id}">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        tasksContainer.appendChild(taskEl);
    });
    
    // Add event listeners for task actions
    document.querySelectorAll('.task-checkbox').forEach(checkbox => {
        checkbox.addEventListener('click', toggleTask);
    });
    
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', deleteTask);
    });
    
    document.querySelectorAll('.edit-btn').forEach(btn => {
        btn.addEventListener('click', editTask);
    });
}

// Add a new task
function addTask(e) {
    e.preventDefault();
    
    const title = document.getElementById('task-title').value;
    const description = document.getElementById('task-description').value;
    const deadline = document.getElementById('task-deadline').value;
    const priority = document.getElementById('task-priority').value;
    const category = document.getElementById('task-category').value;
    
    if (!title) {
        alert('Please enter a task title');
        return;
    }
    
    const newTask = {
        id: Date.now(), // Simple ID generation
        title,
        description,
        deadline,
        priority,
        category,
        completed: false
    };
    
    tasks.push(newTask);
    renderTasks();
    updateStats();
    updateDeadlines();
    generateCalendar(); // Refresh calendar to show new task deadlines
    
    // Reset the form
    taskForm.reset();
}

// Toggle task completion
function toggleTask(e) {
    const taskId = parseInt(e.currentTarget.dataset.id);
    const task = tasks.find(t => t.id === taskId);
    
    if (task) {
        task.completed = !task.completed;
        renderTasks();
        updateStats();
        updateDeadlines();
        generateCalendar();
    }
}

// Delete a task
function deleteTask(e) {
    const taskId = parseInt(e.currentTarget.dataset.id);
    
    if (confirm('Are you sure you want to delete this task?')) {
        tasks = tasks.filter(t => t.id !== taskId);
        renderTasks();
        updateStats();
        updateDeadlines();
        generateCalendar(); // Refresh calendar
        
        // If modal is open, refresh it
        if (selectedDate) {
            showTasksForDate(selectedDate);
        }
    }
}

// Edit a task
function editTask(e) {
    const taskId = parseInt(e.currentTarget.dataset.id);
    const task = tasks.find(t => t.id === taskId);
    
    if (task) {
        // Prefill the form with task data
        document.getElementById('task-title').value = task.title;
        document.getElementById('task-description').value = task.description;
        document.getElementById('task-deadline').value = task.deadline;
        document.getElementById('task-priority').value = task.priority;
        document.getElementById('task-category').value = task.category;
        
        // Remove the task from the list
        tasks = tasks.filter(t => t.id !== taskId);
        
        // Update UI
        renderTasks();
        updateStats();
        updateDeadlines();
        generateCalendar();
        
        // Scroll to the form
        document.getElementById('task-form').scrollIntoView({ behavior: 'smooth' });
    }
}

// Update statistics
function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const pending = total - completed;
    const progress = total > 0 ? (completed / total) * 100 : 0;
    
    totalTasksEl.textContent = total;
    completedTasksEl.textContent = completed;
    pendingTasksEl.textContent = pending;
    progressFill.style.width = `${progress}%`;
    progressPercent.textContent = `${Math.round(progress)}%`;
}

// Update deadlines list
function updateDeadlines() {
    const upcomingTasks = tasks
        .filter(task => !task.completed && task.deadline)
        .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
        .slice(0, 3); // Show only the next 3 deadlines
    
    if (upcomingTasks.length === 0) {
        deadlinesList.innerHTML = `
            <div class="empty-state">
                <i class="far fa-calendar"></i>
                <p>No upcoming deadlines</p>
            </div>
        `;
        return;
    }
    
    deadlinesList.innerHTML = '';
    upcomingTasks.forEach(task => {
        const deadlineEl = document.createElement('div');
        deadlineEl.className = 'deadline-item';
        deadlineEl.innerHTML = `
            <div class="deadline-date">
                <div class="deadline-day">${new Date(task.deadline).getDate()}</div>
                <div class="deadline-month">${new Date(task.deadline).toLocaleString('en', { month: 'short' })}</div>
            </div>
            <div class="deadline-content">
                <h4>${task.title}</h4>
                <p>${task.description}</p>
                <span class="deadline-priority priority-${task.priority}">${task.priority.toUpperCase()}</span>
            </div>
        `;
        deadlinesList.appendChild(deadlineEl);
    });
}

// Calendar Functions
function generateCalendar() {
    // Clear the calendar
    calendarDays.innerHTML = '';
    
    // Set the current month display
    currentMonthEl.textContent = `${new Date(currentYear, currentMonth).toLocaleString('default', { month: 'long' })} ${currentYear}`;
    
    // Generate day headers
    const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    daysOfWeek.forEach(day => {
        const dayHeader = document.createElement('div');
        dayHeader.className = 'calendar-day-header';
        dayHeader.textContent = day;
        calendarDays.appendChild(dayHeader);
    });
    
    // Get first day of month and number of days
    const firstDay = new Date(currentYear, currentMonth, 1).getDay();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const daysInPrevMonth = new Date(currentYear, currentMonth, 0).getDate();
    
    // Previous month days
    for (let i = firstDay - 1; i >= 0; i--) {
        const day = document.createElement('div');
        day.className = 'calendar-day other-month';
        day.textContent = daysInPrevMonth - i;
        calendarDays.appendChild(day);
    }
    
    // Current month days
    const today = new Date();
    for (let i = 1; i <= daysInMonth; i++) {
        const day = document.createElement('div');
        day.className = 'calendar-day';
        
        // Check if it's today
        if (i === today.getDate() && currentMonth === today.getMonth() && currentYear === today.getFullYear()) {
            day.classList.add('current');
        }
        
        // Check if there are tasks or events on this day
        const hasTask = tasks.some(task => {
            if (!task.deadline) return false;
            const taskDate = new Date(task.deadline);
            return taskDate.getDate() === i && 
                   taskDate.getMonth() === currentMonth && 
                   taskDate.getFullYear() === currentYear;
        });
        
        const hasEvent = events.some(event => {
            if (!event.date) return false;
            const eventDate = new Date(event.date);
            return eventDate.getDate() === i && 
                   eventDate.getMonth() === currentMonth && 
                   eventDate.getFullYear() === currentYear;
        });
        
        if (hasTask || hasEvent) {
            day.classList.add('has-event');
        }
        
        // Add click event to show tasks for this date
        day.addEventListener('click', () => {
            selectedDate = new Date(currentYear, currentMonth, i);
            showTasksForDate(selectedDate);
        });
        
        day.textContent = i;
        calendarDays.appendChild(day);
    }
    
    // Next month days
    const totalCells = 42; // 6 rows x 7 days
    const remainingCells = totalCells - (firstDay + daysInMonth);
    for (let i = 1; i <= remainingCells; i++) {
        const day = document.createElement('div');
        day.className = 'calendar-day other-month';
        day.textContent = i;
        calendarDays.appendChild(day);
    }
}

function changeMonth(direction) {
    currentMonth += direction;
    
    if (currentMonth < 0) {
        currentMonth = 11;
        currentYear--;
    } else if (currentMonth > 11) {
        currentMonth = 0;
        currentYear++;
    }
    
    generateCalendar();
}

// Show tasks for a specific date
function showTasksForDate(date) {
    const dateString = date.toISOString().split('T')[0];
    const tasksForDate = tasks.filter(task => task.deadline === dateString);
    
    modalDateTitle.textContent = `Tasks for ${formatDate(dateString)}`;
    dateTasksList.innerHTML = '';
    
    if (tasksForDate.length === 0) {
        dateTasksList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-clipboard-list"></i>
                <p>No tasks for this date</p>
            </div>
        `;
    } else {
        tasksForDate.forEach(task => {
            const taskEl = document.createElement('div');
            taskEl.className = 'date-task-item';
            taskEl.innerHTML = `
                <div class="date-task-info">
                    <div class="date-task-title">${task.title}</div>
                    <div class="date-task-meta">
                        <span class="deadline-priority priority-${task.priority}">${task.priority.toUpperCase()}</span>
                        <span><i class="fas fa-tag"></i> ${task.category}</span>
                        <span><i class="fas ${task.completed ? 'fa-check-circle' : 'fa-clock'}"></i> ${task.completed ? 'Completed' : 'Pending'}</span>
                    </div>
                </div>
                <div class="date-task-actions">
                    <button class="task-action-btn toggle-complete-btn" data-id="${task.id}">
                        <i class="fas ${task.completed ? 'fa-undo' : 'fa-check'}"></i>
                    </button>
                    <button class="task-action-btn edit-btn" data-id="${task.id}">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="task-action-btn delete-btn" data-id="${task.id}">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            `;
            dateTasksList.appendChild(taskEl);
        });
        
        // Add event listeners for task actions in modal
        dateTasksList.querySelectorAll('.toggle-complete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const taskId = parseInt(e.currentTarget.dataset.id);
                toggleTaskFromModal(taskId);
            });
        });
        
        dateTasksList.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const taskId = parseInt(e.currentTarget.dataset.id);
                editTaskFromModal(taskId);
            });
        });
        
        dateTasksList.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const taskId = parseInt(e.currentTarget.dataset.id);
                deleteTaskFromModal(taskId);
            });
        });
    }
    
    calendarTaskModal.style.display = 'flex';
}

// Toggle task completion from modal
function toggleTaskFromModal(taskId) {
    const task = tasks.find(t => t.id === taskId);
    
    if (task) {
        task.completed = !task.completed;
        renderTasks();
        updateStats();
        updateDeadlines();
        generateCalendar();
        showTasksForDate(selectedDate); // Refresh modal
    }
}

// Edit task from modal
function editTaskFromModal(taskId) {
    const task = tasks.find(t => t.id === taskId);
    
    if (task) {
        // Prefill the form with task data
        document.getElementById('task-title').value = task.title;
        document.getElementById('task-description').value = task.description;
        document.getElementById('task-deadline').value = task.deadline;
        document.getElementById('task-priority').value = task.priority;
        document.getElementById('task-category').value = task.category;
        
        // Remove the task from the list
        tasks = tasks.filter(t => t.id !== taskId);
        
        // Update UI
        renderTasks();
        updateStats();
        updateDeadlines();
        generateCalendar();
        
        // Close modal and switch to home tab
        closeModal();
        document.querySelector('.nav-link[data-tab="home"]').click();
        
        // Scroll to the form
        document.getElementById('task-form').scrollIntoView({ behavior: 'smooth' });
    }
}

// Delete task from modal
function deleteTaskFromModal(taskId) {
    if (confirm('Are you sure you want to delete this task?')) {
        tasks = tasks.filter(t => t.id !== taskId);
        renderTasks();
        updateStats();
        updateDeadlines();
        generateCalendar();
        showTasksForDate(selectedDate); // Refresh modal
    }
}

// Close modal
function closeModal() {
    calendarTaskModal.style.display = 'none';
    selectedDate = null;
}

// Add a new event
function addEvent(e) {
    e.preventDefault();
    
    const title = document.getElementById('event-title').value;
    const date = document.getElementById('event-date').value;
    const description = document.getElementById('event-description').value;
    
    if (!title || !date) {
        alert('Please enter both event title and date');
        return;
    }
    
    const newEvent = {
        id: Date.now(),
        title,
        date,
        description
    };
    
    events.push(newEvent);
    updateEvents();
    generateCalendar(); // Refresh calendar to show new event
    
    // Reset the form
    eventForm.reset();
}

// Update events list
function updateEvents() {
    if (events.length === 0) {
        eventsList.innerHTML = `
            <div class="empty-state">
                <i class="far fa-calendar-check"></i>
                <p>No upcoming events</p>
            </div>
        `;
        return;
    }
    
    // Sort events by date
    const sortedEvents = [...events].sort((a, b) => new Date(a.date) - new Date(b.date));
    
    eventsList.innerHTML = '';
    sortedEvents.forEach(event => {
        const eventEl = document.createElement('div');
        eventEl.className = 'event-item';
        eventEl.innerHTML = `
            <div class="event-date">${formatDate(event.date)}</div>
            <div class="event-title">${event.title}</div>
            <div class="event-desc">${event.description}</div>
        `;
        eventsList.appendChild(eventEl);
    });
}

// Settings Functions
function loadSettings() {
    const settings = JSON.parse(localStorage.getItem('studysmart-settings')) || {};
    
    taskReminders.checked = settings.taskReminders !== false;
    deadlineAlerts.checked = settings.deadlineAlerts !== false;
    dailyGoals.checked = settings.dailyGoals || false;
    weeklyReports.checked = settings.weeklyReports !== false;
    reminderTime.value = settings.reminderTime || '30';
    themeSelect.value = settings.theme || 'light';
    fontSize.value = settings.fontSize || 'medium';
    compactView.checked = settings.compactView || false;
    showCompleted.checked = settings.showCompleted !== false;
    
    applySettings();
}

function saveSettings() {
    const settings = {
        taskReminders: taskReminders.checked,
        deadlineAlerts: deadlineAlerts.checked,
        dailyGoals: dailyGoals.checked,
        weeklyReports: weeklyReports.checked,
        reminderTime: reminderTime.value,
        theme: themeSelect.value,
        fontSize: fontSize.value,
        compactView: compactView.checked,
        showCompleted: showCompleted.checked
    };
    
    localStorage.setItem('studysmart-settings', JSON.stringify(settings));
    applySettings();
}

function applySettings() {
    // Apply theme
    if (themeSelect.value === 'dark') {
        document.body.style.backgroundColor = '#1a1a1a';
        document.body.style.color = '#f0f0f0';
    } else {
        document.body.style.backgroundColor = '#f1f5f9';
        document.body.style.color = '#1e293b';
    }
    
    // Apply font size
    document.body.style.fontSize = 
        fontSize.value === 'small' ? '14px' : 
        fontSize.value === 'large' ? '18px' : '16px';
    
    // Show notification
    if (this !== init) {
        showNotification('Settings saved successfully!');
    }
}

function exportUserData() {
    const data = {
        tasks: tasks,
        events: events,
        settings: JSON.parse(localStorage.getItem('studysmart-settings')) || {}
    };
    
    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'studysmart-data.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showNotification('Data exported successfully!');
}

function clearAllData() {
    if (confirm('Are you sure you want to clear all data? This action cannot be undone.')) {
        tasks = [];
        events = [];
        localStorage.removeItem('studysmart-settings');
        renderTasks();
        updateStats();
        updateDeadlines();
        updateEvents();
        generateCalendar();
        loadSettings();
        
        showNotification('All data cleared successfully!');
    }
}

function showNotification(message) {
    // Create notification element
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.style.position = 'fixed';
    notification.style.bottom = '20px';
    notification.style.right = '20px';
    notification.style.backgroundColor = 'var(--primary)';
    notification.style.color = 'white';
    notification.style.padding = '12px 20px';
    notification.style.borderRadius = '8px';
    notification.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)';
    notification.style.zIndex = '1000';
    notification.style.transition = 'opacity 0.3s ease';
    
    document.body.appendChild(notification);
    
    // Remove notification after 3 seconds
    setTimeout(() => {
        notification.style.opacity = '0';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Format date for display
function formatDate(dateString) {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
}

// Initialize the application
document.addEventListener('DOMContentLoaded', init);