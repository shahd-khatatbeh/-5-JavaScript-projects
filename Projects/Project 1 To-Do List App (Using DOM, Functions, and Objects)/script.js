class TodoApp {
    constructor() {
        // Initialize properties
        this.tasks = [];
        this.currentFilter = 'all';
        this.taskIdCounter = 1;
        
        // DOM Elements
        this.elements = {
            todoForm: document.getElementById('todoForm'),
            taskInput: document.getElementById('taskInput'),
            tasksList: document.getElementById('tasksList'),
            emptyState: document.getElementById('emptyState'),
            totalTasks: document.getElementById('totalTasks'),
            completedTasks: document.getElementById('completedTasks'),
            pendingTasks: document.getElementById('pendingTasks'),
            clearAllBtn: document.getElementById('clearAllBtn'),
            filterButtons: document.querySelectorAll('[data-filter]')
        };
        
        // Initialize the app
        this.init();
    }

    // Initialize the application
    init() {
        this.loadFromStorage();
        this.bindEvents();
        this.renderTasks();
        this.updateStats();
    }

    // Bind event listeners
    bindEvents() {
        // Add task form submission
        this.elements.todoForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.addTask();
        });

        // Clear all tasks
        this.elements.clearAllBtn.addEventListener('click', () => {
            this.clearAllTasks();
        });

        // Filter buttons
        this.elements.filterButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                this.setFilter(e.target.dataset.filter);
            });
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 'Enter') {
                this.addTask();
            }
        });
    }

    // Task object factory
    createTask(text) {
        return {
            id: this.taskIdCounter++,
            text: text.trim(),
            completed: false,
            createdAt: new Date().toISOString(),
            completedAt: null
        };
    }

    // Add new task
    addTask() {
        const taskText = this.elements.taskInput.value.trim();
        
        if (taskText === '') {
            this.showAlert('Please enter a task text', 'warning');
            return;
        }

        if (taskText.length > 100) {
            this.showAlert('Task text is too long (less than 100 characters)', 'warning');
            return;
        }

        const task = this.createTask(taskText);
        this.tasks.unshift(task); // Add to beginning of array
        
        this.elements.taskInput.value = '';
        this.saveToStorage();
        this.renderTasks();
        this.updateStats();
        this.showAlert('Task added successfully', 'success');
    }

    // Toggle task completion
    toggleTask(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task) {
            task.completed = !task.completed;
            task.completedAt = task.completed ? new Date().toISOString() : null;
            
            this.saveToStorage();
            this.renderTasks();
            this.updateStats();
            
            const message = task.completed ? 'Task completed' : 'Task completion canceled';
            this.showAlert(message, task.completed ? 'success' : 'info');
        }
    }

    // Edit task
    editTask(taskId, newText) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task && newText.trim()) {
            task.text = newText.trim();
            this.saveToStorage();
            this.renderTasks();
            this.showAlert('Task updated', 'info');
        }
    }

    // Delete task
    deleteTask(taskId) {
        const taskIndex = this.tasks.findIndex(t => t.id === taskId);
        if (taskIndex !== -1) {
            this.tasks.splice(taskIndex, 1);
            this.saveToStorage();
            this.renderTasks();
            this.updateStats();
            this.showAlert('Task deleted', 'danger');
        }
    }

    // Clear all tasks
    clearAllTasks() {
        if (this.tasks.length === 0) return;
        
        if (confirm('Are you sure you want to delete all tasks?')) {
            this.tasks = [];
            this.saveToStorage();
            this.renderTasks();
            this.updateStats();
            this.showAlert('All tasks have been deleted', 'info');
        }
    }

    // Set filter
    setFilter(filter) {
        this.currentFilter = filter;
        
        // Update active filter button
        this.elements.filterButtons.forEach(button => {
            button.classList.remove('active');
            if (button.dataset.filter === filter) {
                button.classList.add('active');
            }
        });
        
        this.renderTasks();
    }

    // Get filtered tasks
    getFilteredTasks() {
        switch (this.currentFilter) {
            case 'completed':
                return this.tasks.filter(task => task.completed);
            case 'pending':
                return this.tasks.filter(task => !task.completed);
            default:
                return this.tasks;
        }
    }

    // Render tasks
    renderTasks() {
        const filteredTasks = this.getFilteredTasks();
        const tasksContainer = this.elements.tasksList;
        
        // Clear existing tasks
        tasksContainer.innerHTML = '';
        
        // Show/hide empty state
        if (filteredTasks.length === 0) {
            this.elements.emptyState.style.display = 'block';
            this.elements.emptyState.innerHTML = `
                <div class="text-center py-4">
                    <i class="bi bi-search display-4 text-muted mb-3"></i>
                    <h5 class="text-muted">No results found</h5>
                </div>
            `;
            this.elements.clearAllBtn.style.display = 'none';
        } else {
            this.elements.emptyState.style.display = 'none';
            this.elements.clearAllBtn.style.display = this.tasks.length > 0 ? 'inline-block' : 'none';
        }

        // Render each task
        filteredTasks.forEach(task => {
            const taskElement = this.createTaskElement(task);
            tasksContainer.appendChild(taskElement);
        });
    }

    // Create task element
    createTaskElement(task) {
        const taskItem = document.createElement('div');
        taskItem.className = `list-group-item task-item ${task.completed ? 'completed' : ''}`;
        taskItem.innerHTML = `
            <div class="d-flex justify-content-between align-items-center">
                <div class="d-flex align-items-center flex-grow-1">
                    <div class="form-check me-3">
                        <input 
                            class="form-check-input" 
                            type="checkbox" 
                            ${task.completed ? 'checked' : ''}
                            onchange="todoApp.toggleTask(${task.id})"
                        >
                    </div>
                    <div class="flex-grow-1">
                        <div class="task-text" ondblclick="todoApp.startEdit(${task.id})" id="task-text-${task.id}">
                            ${this.escapeHtml(task.text)}
                        </div>
                        <small class="text-muted">
                            <i class="bi bi-clock me-1"></i>
                            ${this.formatDate(task.createdAt)}
                            ${task.completed ? ` • completed at ${this.formatDate(task.completedAt)}` : ''}
                        </small>
                    </div>
                </div>
                <div class="task-actions">
                    <button class="btn btn-sm btn-outline-primary" onclick="todoApp.startEdit(${task.id})" title="Edit">
                        <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger" onclick="todoApp.deleteTask(${task.id})" title="Delete">
                        <i class="bi bi-trash"></i>
                    </button>
                </div>
            </div>
        `;
        
        // Add animation
        taskItem.classList.add('fade-in');
        
        return taskItem;
    }

    // Start editing task
    startEdit(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (!task) return;

        const taskTextElement = document.getElementById(`task-text-${taskId}`);
        const currentText = task.text;

        // Create input element
        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'form-control';
        input.value = currentText;
        
        // Replace text with input
        taskTextElement.innerHTML = '';
        taskTextElement.appendChild(input);
        input.focus();
        input.select();

        // Handle save
        const saveEdit = () => {
            const newText = input.value.trim();
            if (newText && newText !== currentText) {
                this.editTask(taskId, newText);
            } else {
                this.renderTasks(); // Cancel edit
            }
        };

        // Event listeners
        input.addEventListener('blur', saveEdit);
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') saveEdit();
            if (e.key === 'Escape') this.renderTasks();
        });
    }

    // Update statistics
    updateStats() {
        const total = this.tasks.length;
        const completed = this.tasks.filter(task => task.completed).length;
        const pending = total - completed;

        this.elements.totalTasks.textContent = total;
        this.elements.completedTasks.textContent = completed;
        this.elements.pendingTasks.textContent = pending;
    }

    // Show alert message
    showAlert(message, type = 'info') {
        // Remove existing alerts
        const existingAlert = document.querySelector('.toast-alert');
        if (existingAlert) existingAlert.remove();

        const alertElement = document.createElement('div');
        alertElement.className = `alert alert-${type} toast-alert position-fixed top-0 start-50 translate-middle-x mt-3`;
        alertElement.style.zIndex = '9999';
        alertElement.innerHTML = `
            <div class="d-flex align-items-center">
                <i class="bi bi-info-circle me-2"></i>
                ${message}
            </div>
        `;

        document.body.appendChild(alertElement);

        // Auto remove after 3 seconds
        setTimeout(() => {
            alertElement.classList.add('fade');
            setTimeout(() => alertElement.remove(), 300);
        }, 3000);
    }

    // Format date
    formatDate(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const diffTime = Math.abs(now - date);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 1) return 'Today';
        if (diffDays === 2) return 'Yesterday';
        if (diffDays <= 7) return `${diffDays} days ago`;

        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }

    // Escape HTML to prevent XSS
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Save to localStorage
    saveToStorage() {
        try {
            const data = {
                tasks: this.tasks,
                taskIdCounter: this.taskIdCounter,
                currentFilter: this.currentFilter
            };
            localStorage.setItem('todoApp', JSON.stringify(data));
        } catch (error) {
            console.error('Error saving to localStorage:', error);
            this.showAlert('Error saving data', 'danger');
        }
    }

    // Load from localStorage
    loadFromStorage() {
        try {
            const data = localStorage.getItem('todoApp');
            if (data) {
                const parsed = JSON.parse(data);
                this.tasks = parsed.tasks || [];
                this.taskIdCounter = parsed.taskIdCounter || 1;
                this.currentFilter = parsed.currentFilter || 'all';
            }
        } catch (error) {
            console.error('Error loading from localStorage:', error);
            this.showAlert('Error loading data', 'warning');
        }
    }

    // Export tasks to JSON
    exportTasks() {
        const dataStr = JSON.stringify(this.tasks, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        
        const link = document.createElement('a');
        link.href = URL.createObjectURL(dataBlob);
        link.download = 'my-tasks.json';
        link.click();
        
        this.showAlert('Tasks exported successfully', 'success');
    }

    // Search tasks
    searchTasks(query) {
        const searchTerm = query.toLowerCase().trim();
        if (searchTerm === '') {
            this.renderTasks();
            return;
        }

        const filteredTasks = this.tasks.filter(task =>
            task.text.toLowerCase().includes(searchTerm)
        );

        this.renderFilteredTasks(filteredTasks);
    }

    // Render filtered tasks (for search)
    renderFilteredTasks(tasks) {
        const tasksContainer = this.elements.tasksList;
        tasksContainer.innerHTML = '';

        if (tasks.length === 0) {
            tasksContainer.innerHTML = `
                <div class="text-center py-4">
                    <i class="bi bi-search display-4 text-muted mb-3"></i>
                    <h5 class="text-muted">No results found</h5>
                </div>
            `;
        } else {
            tasks.forEach(task => {
                const taskElement = this.createTaskElement(task);
                tasksContainer.appendChild(taskElement);
            });
        }
    }

    // Get task statistics
    getTaskStats() {
        const total = this.tasks.length;
        const completed = this.tasks.filter(task => task.completed).length;
        const pending = total - completed;
        
        return {
            total,
            completed,
            pending,
            completionRate: total > 0 ? Math.round((completed / total) * 100) : 0
        };
    }

    // Sort tasks
    sortTasks(criteria) {
        switch (criteria) {
            case 'newest':
                this.tasks.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                break;
            case 'oldest':
                this.tasks.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
                break;
            case 'completed':
                this.tasks.sort((a, b) => b.completed - a.completed);
                break;
            case 'pending':
                this.tasks.sort((a, b) => a.completed - b.completed);
                break;
            case 'alphabetical':
                this.tasks.sort((a, b) => a.text.localeCompare(b.text, 'en'));
                break;
            default:
                break;
        }
        
        this.saveToStorage();
        this.renderTasks();
        this.showAlert('Tasks sorted', 'info');
    }

    // Bulk actions
    markAllCompleted() {
        const pendingTasks = this.tasks.filter(task => !task.completed);
        if (pendingTasks.length === 0) {
            this.showAlert('All tasks are already completed', 'info');
            return;
        }
        
        pendingTasks.forEach(task => {
            task.completed = true;
            task.completedAt = new Date().toISOString();
        });
        
        this.saveToStorage();
        this.renderTasks();
        this.updateStats();
        this.showAlert(`${pendingTasks.length} tasks completed`, 'success');
    }

    markAllPending() {
        const completedTasks = this.tasks.filter(task => task.completed);
        if (completedTasks.length === 0) {
            this.showAlert('There are no completed tasks', 'info');
            return;
        }
        
        completedTasks.forEach(task => {
            task.completed = false;
            task.completedAt = null;
        });
        
        this.saveToStorage();
        this.renderTasks();
        this.updateStats();
        this.showAlert(`${completedTasks.length} tasks marked as pending`, 'info');
    }

    // Delete completed tasks
    deleteCompletedTasks() {
        const completedTasks = this.tasks.filter(task => task.completed);
        if (completedTasks.length === 0) {
            this.showAlert('There are no completed tasks to delete', 'info');
            return;
        }
        
        if (confirm(`Do you want to delete ${completedTasks.length} completed tasks?`)) {
            this.tasks = this.tasks.filter(task => !task.completed);
            this.saveToStorage();
            this.renderTasks();
            this.updateStats();
            this.showAlert(`${completedTasks.length} completed tasks deleted`, 'success');
        }
    }

    // Import tasks from JSON
    importTasks(event) {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const importedTasks = JSON.parse(e.target.result);
                if (Array.isArray(importedTasks)) {
                    // Validate and add imported tasks
                    importedTasks.forEach(task => {
                        if (task.text && typeof task.text === 'string') {
                            const newTask = this.createTask(task.text);
                            newTask.completed = Boolean(task.completed);
                            newTask.createdAt = task.createdAt || new Date().toISOString();
                            newTask.completedAt = task.completedAt || null;
                            this.tasks.push(newTask);
                        }
                    });
                    
                    this.saveToStorage();
                    this.renderTasks();
                    this.updateStats();
                    this.showAlert(`${importedTasks.length} tasks imported`, 'success');
                } else {
                    throw new Error('Invalid file format');
                }
            } catch (error) {
                console.error('Import error:', error);
                this.showAlert('Error importing file', 'danger');
            }
        };
        reader.readAsText(file);
    }

    // Initialize drag and drop functionality
    initDragAndDrop() {
        let draggedElement = null;

        this.elements.tasksList.addEventListener('dragstart', (e) => {
            if (e.target.classList.contains('task-item')) {
                draggedElement = e.target;
                e.target.style.opacity = '0.5';
            }
        });

        this.elements.tasksList.addEventListener('dragend', (e) => {
            if (e.target.classList.contains('task-item')) {
                e.target.style.opacity = '1';
                draggedElement = null;
            }
        });

        this.elements.tasksList.addEventListener('dragover', (e) => {
            e.preventDefault();
        });

        this.elements.tasksList.addEventListener('drop', (e) => {
            e.preventDefault();
            if (draggedElement && e.target.classList.contains('task-item')) {
                const container = this.elements.tasksList;
                const afterElement = this.getDragAfterElement(container, e.clientY);
                
                if (afterElement == null) {
                    container.appendChild(draggedElement);
                } else {
                    container.insertBefore(draggedElement, afterElement);
                }
                
                this.reorderTasks();
            }
        });
    }

    // Get element after drag position
    getDragAfterElement(container, y) {
        const draggableElements = [...container.querySelectorAll('.task-item:not(.dragging)')];
        
        return draggableElements.reduce((closest, child) => {
            const box = child.getBoundingClientRect();
            const offset = y - box.top - box.height / 2;
            
            if (offset < 0 && offset > closest.offset) {
                return { offset: offset, element: child };
            } else {
                return closest;
            }
        }, { offset: Number.NEGATIVE_INFINITY }).element;
    }

    // Reorder tasks based on DOM order
    reorderTasks() {
        const taskElements = this.elements.tasksList.querySelectorAll('.task-item');
        const reorderedTasks = [];
        
        taskElements.forEach(element => {
            const checkbox = element.querySelector('input[type="checkbox"]');
            const taskId = parseInt(checkbox.getAttribute('onchange').match(/\d+/)[0]);
            const task = this.tasks.find(t => t.id === taskId);
            if (task) reorderedTasks.push(task);
        });
        
        this.tasks = reorderedTasks;
        this.saveToStorage();
        this.showAlert('Tasks reordered', 'info');
    }
}

// Utility Functions
const Utils = {
    // Debounce function for search
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    // Generate random motivational message
    getMotivationalMessage() {
        const messages = [
            'Great! Keep up the good work',
            'Awesome progress! You are making great progress',
            'Excellent! Each task you complete brings you closer to your goal',
            'Well done! Staying consistent is the secret to success',
            'Amazing progress! You are managing your time effectively'
        ];
        return messages[Math.floor(Math.random() * messages.length)];
    },

    // Check if it's a special day
    checkSpecialDay() {
        const now = new Date();
        const dayOfWeek = now.getDay();
        const hour = now.getHours();
        
        if (dayOfWeek === 1 && hour < 12) {
            return 'New week has started! Time to plan your tasks';
        } else if (dayOfWeek === 5 && hour > 15) {
            return 'Productive week! Review what you achieved';
        }
        
        return null;
    }
};

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Create global todoApp instance
    window.todoApp = new TodoApp();
    
    // Add additional features after initialization
    setTimeout(() => {
        // Show special day message if applicable
        const specialMessage = Utils.checkSpecialDay();
        if (specialMessage) {
            todoApp.showAlert(specialMessage, 'info');
        }
        
        // Initialize drag and drop
        todoApp.initDragAndDrop();
        
        // Add keyboard shortcuts info
        console.log('⌨️ Keyboard Shortcuts:');
        console.log('Ctrl + Enter: Add new task');
        console.log('Double Click: Edit task');
        console.log('Escape: Cancel edit');
    }, 1000);
});

// Service Worker Registration (for offline functionality)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('SW registered: ', registration);
            })
            .catch(registrationError => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}
