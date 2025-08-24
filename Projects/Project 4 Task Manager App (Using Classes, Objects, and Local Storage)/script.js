class Task {
    constructor(id, text, completed = false, createdAt = new Date()) {
        this.id = id;
        this.text = text;
        this.completed = completed;
        this.createdAt = createdAt;
    }

    toggleComplete() {
        this.completed = !this.completed;
    }

    getFormattedDate() {
        return this.createdAt.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }
}

class TaskManager {
    constructor() {
        this.tasks = [];
        this.taskIdCounter = 1;
        this.init();
    }

    init() {
        this.loadTasks();
        this.bindEvents();
        this.render();
    }

    generateTaskId() {
        return this.taskIdCounter++;
    }

    addTask(text) {
        if (text.trim() === '') {
            this.showAlert('Please enter a valid task!', 'warning');
            return;
        }

        const task = new Task(this.generateTaskId(), text.trim());
        this.tasks.push(task);
        this.saveTasks();
        this.render();
        this.showAlert('Task added successfully!', 'success');
    }

    removeTask(id) {
        const taskIndex = this.tasks.findIndex(task => task.id === id);
        if (taskIndex > -1) {
            this.tasks.splice(taskIndex, 1);
            this.saveTasks();
            this.render();
            this.showAlert('Task removed successfully!', 'info');
        }
    }

    toggleTask(id) {
        const task = this.tasks.find(task => task.id === id);
        if (task) {
            task.toggleComplete();
            this.saveTasks();
            this.render();
            const message = task.completed ? 'Task completed!' : 'Task marked as pending!';
            this.showAlert(message, 'success');
        }
    }

    getStats() {
        const total = this.tasks.length;
        const completed = this.tasks.filter(task => task.completed).length;
        const pending = total - completed;
        
        return { total, completed, pending };
    }

    saveTasks() {
        try {
            const tasksData = JSON.stringify({
                tasks: this.tasks,
                taskIdCounter: this.taskIdCounter
            });
            localStorage.setItem('taskManagerData', tasksData);
        } catch (error) {
            console.error('Error saving tasks:', error);
            this.showAlert('Error saving tasks!', 'danger');
        }
    }

    loadTasks() {
        try {
            const savedData = localStorage.getItem('taskManagerData');
            if (savedData) {
                const parsedData = JSON.parse(savedData);
                
                this.tasks = parsedData.tasks.map(taskData => {
                    const task = new Task(
                        taskData.id, 
                        taskData.text, 
                        taskData.completed, 
                        new Date(taskData.createdAt)
                    );
                    return task;
                });
                
                this.taskIdCounter = parsedData.taskIdCounter || this.tasks.length + 1;
            } else {
                this.tasks = [];
                this.taskIdCounter = 1;
            }
        } catch (error) {
            console.error('Error loading tasks:', error);
            this.tasks = [];
            this.taskIdCounter = 1;
            this.showAlert('Error loading tasks!', 'danger');
        }
    }

    bindEvents() {
        const taskForm = document.getElementById('taskForm');
        const taskInput = document.getElementById('taskInput');

        taskForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.addTask(taskInput.value);
            taskInput.value = '';
        });

        taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                this.addTask(taskInput.value);
                taskInput.value = '';
            }
        });
    }

    render() {
        const taskList = document.getElementById('taskList');
        const emptyState = document.getElementById('emptyState');
        
        taskList.innerHTML = '';

        if (this.tasks.length === 0) {
            taskList.appendChild(emptyState);
        } else {
            const sortedTasks = [...this.tasks].sort((a, b) => {
                if (a.completed === b.completed) {
                    return b.id - a.id;
                }
                return a.completed - b.completed;
            });

            sortedTasks.forEach(task => {
                const taskElement = this.createTaskElement(task);
                taskList.appendChild(taskElement);
            });
        }

        this.updateStats();
    }

    createTaskElement(task) {
        const taskDiv = document.createElement('div');
        taskDiv.className = `card task-item fade-in ${task.completed ? 'completed' : ''}`;
        taskDiv.setAttribute('data-task-id', task.id);

        taskDiv.innerHTML = `
            <div class="card-body py-3">
                <div class="d-flex justify-content-between align-items-center">
                    <div class="flex-grow-1 me-3">
                        <p class="task-text mb-1">${this.escapeHtml(task.text)}</p>
                        <small class="text-muted">
                            <i class="bi bi-clock me-1"></i>
                            ${task.getFormattedDate()}
                        </small>
                    </div>
                    <div class="task-actions">
                        <button 
                            class="btn btn-sm btn-complete" 
                            onclick="taskManager.toggleTask(${task.id})"
                            title="${task.completed ? 'Mark as pending' : 'Mark as completed'}"
                        >
                            <i class="bi ${task.completed ? 'bi-arrow-counterclockwise' : 'bi-check-lg'}"></i>
                        </button>
                        <button 
                            class="btn btn-sm btn-delete" 
                            onclick="taskManager.removeTask(${task.id})"
                            title="Delete task"
                        >
                            <i class="bi bi-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;

        return taskDiv;
    }

    updateStats() {
        const stats = this.getStats();
        
        document.getElementById('totalTasks').textContent = stats.total;
        document.getElementById('completedTasks').textContent = stats.completed;
        document.getElementById('pendingTasks').textContent = stats.pending;
    }

    showAlert(message, type = 'info') {
        const alertDiv = document.createElement('div');
        alertDiv.className = `alert alert-${type} alert-dismissible fade show position-fixed`;
        alertDiv.style.cssText = 'top: 20px; right: 20px; z-index: 1050; min-width: 300px;';
        
        alertDiv.innerHTML = `
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;

        document.body.appendChild(alertDiv);

        setTimeout(() => {
            if (alertDiv.parentNode) {
                alertDiv.remove();
            }
        }, 3000);
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    clearAllTasks() {
        if (this.tasks.length === 0) {
            this.showAlert('No tasks to clear!', 'info');
            return;
        }

        if (confirm('Are you sure you want to clear all tasks?')) {
            this.tasks = [];
            this.saveTasks();
            this.render();
            this.showAlert('All tasks cleared!', 'info');
        }
    }

    clearCompletedTasks() {
        const completedTasks = this.tasks.filter(task => task.completed);
        
        if (completedTasks.length === 0) {
            this.showAlert('No completed tasks to clear!', 'info');
            return;
        }

        if (confirm(`Are you sure you want to clear ${completedTasks.length} completed task(s)?`)) {
            this.tasks = this.tasks.filter(task => !task.completed);
            this.saveTasks();
            this.render();
            this.showAlert('Completed tasks cleared!', 'info');
        }
    }
}

let taskManager;

document.addEventListener('DOMContentLoaded', () => {
    taskManager = new TaskManager();
    window.taskManager = taskManager;
    
    if (taskManager.tasks.length === 0) {
        setTimeout(() => {
            taskManager.addTask('Learn JavaScript ES6 features');
            taskManager.addTask('Build a task manager app');
            taskManager.addTask('Practice using classes and objects');
        }, 500);
    }
});