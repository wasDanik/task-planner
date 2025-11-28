class TaskPlanner {
    constructor() {
        this.tasks = [];
        this.selectedTasks = new Set();
        this.lastSelectedIndex = null;
        this.draggedElement = null;
        this.currentFilter = 'all';
        this.currentSort = 'custom';

        this.init();
    }

    init() {
        this.loadFromStorage();
        this.loadFromURL();
        this.setupEventListeners();
        this.render();
    }

    setupEventListeners() {
        document.getElementById('addTaskBtn').addEventListener('click', () => this.addTask());
        document.getElementById('taskInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTask();
        });

        document.getElementById('filterSelect').addEventListener('change', (e) => {
            this.currentFilter = e.target.value;
            this.updateURL();
            this.render();
        });

        document.getElementById('sortSelect').addEventListener('change', (e) => {
            this.currentSort = e.target.value;
            this.updateURL();
            this.render();
        });

        document.getElementById('bulkCompleteBtn').addEventListener('click', () => this.bulkComplete());
        document.getElementById('bulkDeleteBtn').addEventListener('click', () => this.bulkDelete());

        document.getElementById('taskList').addEventListener('click', (e) => this.handleTaskClick(e));
    }

    addTask() {
        const input = document.getElementById('taskInput');
        const title = input.value.trim();

        if (!title) return;

        const task = {
            id: Date.now().toString(),
            title: title,
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.tasks.push(task);
        input.value = '';
        this.saveToStorage();
        this.updateURL();
        this.render();
    }

    editTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (!task) return;

        const newTitle = prompt('Edit task:', task.title);
        if (newTitle && newTitle.trim()) {
            task.title = newTitle.trim();
            this.saveToStorage();
            this.render();
        }
    }

    deleteTask(id) {
        this.tasks = this.tasks.filter(t => t.id !== id);
        this.selectedTasks.delete(id);
        this.saveToStorage();
        this.updateURL();
        this.render();
    }

    toggleTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            this.saveToStorage();
            this.updateURL();
            this.render();
        }
    }

    handleTaskClick(e) {
        const taskItem = e.target.closest('.task-item');
        if (!taskItem) return;

        const taskId = taskItem.dataset.id;

        if (e.target.classList.contains('task-checkbox')) {
            this.toggleTask(taskId);
            return;
        }

        if (e.target.classList.contains('btn-edit')) {
            this.editTask(taskId);
            return;
        }

        if (e.target.classList.contains('btn-delete')) {
            this.deleteTask(taskId);
            return;
        }

        if (e.shiftKey && this.lastSelectedIndex !== null) {
            const currentIndex = Array.from(taskItem.parentElement.children)
                .filter(el => el.classList.contains('task-item'))
                .indexOf(taskItem);
            
            this.selectRange(this.lastSelectedIndex, currentIndex);
        } else {
            this.toggleSelection(taskId);
            this.lastSelectedIndex = Array.from(taskItem.parentElement.children)
                .filter(el => el.classList.contains('task-item'))
                .indexOf(taskItem);
        }

        this.updateBulkActions();
    }

    toggleSelection(id) {
        if (this.selectedTasks.has(id)) {
            this.selectedTasks.delete(id);
        } else {
            this.selectedTasks.add(id);
        }
        this.render();
    }

    selectRange(startIndex, endIndex) {
        const visibleTasks = this.getFilteredTasks();
        const start = Math.min(startIndex, endIndex);
        const end = Math.max(startIndex, endIndex);

        for (let i = start; i <= end; i++) {
            if (visibleTasks[i]) {
                this.selectedTasks.add(visibleTasks[i].id);
            }
        }

        this.render();
    }

    bulkComplete() {
        this.selectedTasks.forEach(id => {
            const task = this.tasks.find(t => t.id === id);
            if (task) task.completed = true;
        });

        this.selectedTasks.clear();
        this.saveToStorage();
        this.updateURL();
        this.render();
    }

    bulkDelete() {
        this.tasks = this.tasks.filter(t => !this.selectedTasks.has(t.id));
        this.selectedTasks.clear();
        this.saveToStorage();
        this.updateURL();
        this.render();
    }

    updateBulkActions() {
        const bulkActions = document.getElementById('bulkActions');
        const bulkActionsText = document.getElementById('bulkActionsText');

        if (this.selectedTasks.size > 0) {
            bulkActions.classList.add('visible');
            bulkActionsText.textContent = `${this.selectedTasks.size} task${this.selectedTasks.size > 1 ? 's' : ''} selected`;
        } else {
            bulkActions.classList.remove('visible');
        }
    }

    getFilteredTasks() {
        let filtered = [...this.tasks];

        if (this.currentFilter === 'active') {
            filtered = filtered.filter(t => !t.completed);
        } else if (this.currentFilter === 'completed') {
            filtered = filtered.filter(t => t.completed);
        }

        return filtered;
    }

    getSortedTasks() {
        const filtered = this.getFilteredTasks();

        if (this.currentSort === 'title') {
            return filtered.sort((a, b) => a.title.localeCompare(b.title));
        } else if (this.currentSort === 'date') {
            return filtered.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        } else if (this.currentSort === 'status') {
            return filtered.sort((a, b) => a.completed - b.completed);
        }

        return filtered;
    }

    setupDragAndDrop() {
        const taskItems = document.querySelectorAll('.task-item');

        taskItems.forEach(item => {
            item.draggable = this.currentSort === 'custom';

            item.addEventListener('dragstart', (e) => {
                if (this.currentSort !== 'custom') return;
                this.draggedElement = item;
                item.classList.add('dragging');
            });

            item.addEventListener('dragend', () => {
                item.classList.remove('dragging');
                document.querySelectorAll('.task-item').forEach(el => {
                    el.classList.remove('drag-over');
                });
            });

            item.addEventListener('dragover', (e) => {
                if (this.currentSort !== 'custom') return;
                e.preventDefault();
                item.classList.add('drag-over');
            });

            item.addEventListener('dragleave', () => {
                item.classList.remove('drag-over');
            });

            item.addEventListener('drop', (e) => {
                if (this.currentSort !== 'custom') return;
                e.preventDefault();
                item.classList.remove('drag-over');

                const draggedId = this.draggedElement.dataset.id;
                const targetId = item.dataset.id;

                const draggedIndex = this.tasks.findIndex(t => t.id === draggedId);
                const targetIndex = this.tasks.findIndex(t => t.id === targetId);

                const [draggedTask] = this.tasks.splice(draggedIndex, 1);
                this.tasks.splice(targetIndex, 0, draggedTask);

                this.saveToStorage();
                this.render();
            });
        });
    }

    render() {
        const taskList = document.getElementById('taskList');
        const tasks = this.getSortedTasks();

        if (tasks.length === 0) {
            taskList.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">📝</div>
                    <p>No tasks ${this.currentFilter !== 'all' ? 'match your filter' : 'yet. Add one to get started'}!</p>
                </div>
            `;
            return;
        }

        taskList.innerHTML = tasks.map(task => `
            <div class="task-item ${task.completed ? 'completed' : ''} ${this.selectedTasks.has(task.id) ? 'selected' : ''}" 
                 data-id="${task.id}">
                <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
                <span class="task-content ${task.completed ? 'completed' : ''}">${this.escapeHtml(task.title)}</span>
                <div class="task-actions">
                    <button class="btn-small btn-edit">Edit</button>
                    <button class="btn-small btn-delete">Delete</button>
                </div>
            </div>
        `).join('');

        this.setupDragAndDrop();
        this.updateBulkActions();
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    saveToStorage() {
        localStorage.setItem('tasks', JSON.stringify(this.tasks));
        localStorage.setItem('sortOrder', this.currentSort);
    }

    loadFromStorage() {
        const tasksData = localStorage.getItem('tasks');
        const sortOrder = localStorage.getItem('sortOrder');

        if (tasksData) {
            this.tasks = JSON.parse(tasksData);
        }

        if (sortOrder) {
            this.currentSort = sortOrder;
        }
    }

    updateURL() {
        const params = new URLSearchParams();
        
        if (this.currentFilter !== 'all') {
            params.set('filter', this.currentFilter);
        }
        
        if (this.currentSort !== 'custom') {
            params.set('sort', this.currentSort);
        }

        const completedCount = this.tasks.filter(t => t.completed).length;
        params.set('total', this.tasks.length);
        params.set('completed', completedCount);

        const newURL = `${window.location.pathname}?${params.toString()}`;
        window.history.replaceState({}, '', newURL);
    }

    loadFromURL() {
        const params = new URLSearchParams(window.location.search);
        
        const filter = params.get('filter');
        if (filter && ['all', 'active', 'completed'].includes(filter)) {
            this.currentFilter = filter;
            document.getElementById('filterSelect').value = filter;
        }

        const sort = params.get('sort');
        if (sort && ['custom', 'title', 'date', 'status'].includes(sort)) {
            this.currentSort = sort;
            document.getElementById('sortSelect').value = sort;
        }
    }
}

const app = new TaskPlanner();