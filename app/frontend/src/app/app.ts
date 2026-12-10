
import { Component, OnInit, computed, signal } from '@angular/core';

interface Task {
  id: number;
  title: string;
  done: boolean;
}

type TaskFilter = 'all' | 'pending' | 'completed';

@Component({
  selector: 'app-root',
  template: `
    <div class="app-shell">

      <!-- Sidebar -->
      <aside class="sidebar">
        <div class="brand">
          <div class="brand-icon">T</div>
          <span>TaskFlow</span>
        </div>

        <div class="sidebar-label">WORKSPACE</div>

        <nav class="navigation">
          <a class="nav-item active">
            <span class="nav-icon">▦</span>
            Dashboard
          </a>

          <a class="nav-item">
            <span class="nav-icon">✓</span>
            My Tasks
          </a>
        </nav>

        <div class="sidebar-bottom">
          <div class="profile-avatar">U</div>
          <div class="profile-info">
            <strong>My Workspace</strong>
            <span>Personal account</span>
          </div>
        </div>
      </aside>

      <!-- Main Dashboard -->
      <main class="main-content">

        <!-- Header -->
        <header class="topbar">
          <div>
            <div class="breadcrumb">Workspace / Dashboard</div>
            <h1>My Dashboard</h1>
          </div>

          <div class="api-status">
            <span
              class="status-dot"
              [class.status-error]="status() !== 'Healthy'">
            </span>
            API {{ status() }}
          </div>
        </header>

        <!-- Welcome -->
        <section class="welcome-section">
          <div>
            <h2>Welcome back!</h2>
            <p>Here's an overview of your tasks and progress.</p>
          </div>

          <div class="date-label">{{ today }}</div>
        </section>

        <!-- Statistics -->
        <section class="stats-grid">

          <article class="stat-card">
            <div class="stat-top">
              <span class="stat-label">Total Tasks</span>
              <span class="stat-icon purple">▦</span>
            </div>

            <div class="stat-value">{{ tasks().length }}</div>
            <div class="stat-description">
              All tasks in your workspace
            </div>
          </article>

          <article class="stat-card">
            <div class="stat-top">
              <span class="stat-label">Completed</span>
              <span class="stat-icon green">✓</span>
            </div>

            <div class="stat-value">{{ completedCount() }}</div>
            <div class="stat-description">
              Tasks marked as completed
            </div>
          </article>

          <article class="stat-card">
            <div class="stat-top">
              <span class="stat-label">Pending</span>
              <span class="stat-icon orange">◷</span>
            </div>

            <div class="stat-value">{{ pendingCount() }}</div>
            <div class="stat-description">
              Tasks waiting to be completed
            </div>
          </article>

          <article class="stat-card">
            <div class="stat-top">
              <span class="stat-label">Completion Rate</span>
              <span class="stat-icon blue">↗</span>
            </div>

            <div class="stat-value">{{ progress() }}%</div>

            <div class="progress-track">
              <div
                class="progress-fill"
                [style.width.%]="progress()">
              </div>
            </div>
          </article>

        </section>

        <!-- Task Management -->
        <section class="tasks-panel">

          <div class="panel-header">
            <div>
              <h2>My Tasks</h2>
              <p>Manage and keep track of your activities.</p>
            </div>

            <span class="task-count">
              {{ tasks().length }} tasks
            </span>
          </div>

          <!-- Add Task -->
          <form
            class="add-task-form"
            (submit)="addTask($event)">

            <input
              type="text"
              placeholder="What needs to be done?"
              [value]="newTask()"
              (input)="newTask.set($any($event.target).value)"
              [disabled]="adding()">

            <button
              type="submit"
              [disabled]="adding() || !newTask().trim()">
              {{ adding() ? 'Adding...' : '+ Add Task' }}
            </button>

          </form>

          <!-- Feedback Message -->
          @if (message()) {
            <div
              class="message"
              [class.message-error]="messageType() === 'error'">
              {{ message() }}
            </div>
          }

          <!-- Search and Filters -->
          <div class="task-toolbar">

            <div class="filter-tabs">
              <button
                type="button"
                [class.selected]="filter() === 'all'"
                (click)="filter.set('all')">
                All
              </button>

              <button
                type="button"
                [class.selected]="filter() === 'pending'"
                (click)="filter.set('pending')">
                Pending
              </button>

              <button
                type="button"
                [class.selected]="filter() === 'completed'"
                (click)="filter.set('completed')">
                Completed
              </button>
            </div>

            <input
              class="search-input"
              type="search"
              placeholder="Search tasks..."
              [value]="search()"
              (input)="search.set($any($event.target).value)">
          </div>

          <!-- Task List -->
          <div class="task-list">

            @if (loading()) {
              <div class="empty-state">
                Loading your tasks...
              </div>
            }

            @else if (filteredTasks().length === 0) {
              <div class="empty-state">
                <div class="empty-icon">▦</div>
                <h3>No tasks found</h3>
                <p>Add a task or change your search or filter.</p>
              </div>
            }

            @else {
              @for (task of filteredTasks(); track task.id) {

                <div class="task-row">

                  <div class="task-main">
                    <span
                      class="task-check"
                      [class.checked]="task.done">
                      @if (task.done) {
                        ✓
                      }
                    </span>

                    <span
                      class="task-title"
                      [class.completed-title]="task.done">
                      {{ task.title }}
                    </span>
                  </div>

                  <div class="task-actions">

                    <span
                      class="task-badge"
                      [class.badge-completed]="task.done">
                      {{ task.done ? 'Completed' : 'Pending' }}
                    </span>

                    <button
                      type="button"
                      class="delete-button"
                      [disabled]="deletingId() !== null"
                      (click)="deleteTask(task)">

                      {{
                        deletingId() === task.id
                          ? 'Deleting...'
                          : 'Delete'
                      }}

                    </button>

                  </div>

                </div>

              }
            }

          </div>

          <!-- Footer -->
          <div class="panel-footer">
            Showing {{ filteredTasks().length }}
            of {{ tasks().length }} tasks
          </div>

        </section>

        <footer class="footer">
          TaskFlow · Task management made simple
        </footer>

      </main>
    </div>
  `,
  styleUrl: './app.css'
})
export class App implements OnInit {

  // Application state
  status = signal('Checking...');
  tasks = signal<Task[]>([]);

  newTask = signal('');
  adding = signal(false);
  deletingId = signal<number | null>(null);
  loading = signal(true);

  message = signal('');
  messageType = signal<'success' | 'error'>('success');

  search = signal('');
  filter = signal<TaskFilter>('all');

  // Dashboard statistics
  completedCount = computed(
    () => this.tasks().filter(task => task.done).length
  );

  pendingCount = computed(
    () => this.tasks().filter(task => !task.done).length
  );

  progress = computed(() => {
    const total = this.tasks().length;

    return total === 0
      ? 0
      : Math.round((this.completedCount() / total) * 100);
  });

  // Search and filter
  filteredTasks = computed(() => {
    const searchText = this.search().trim().toLowerCase();

    return this.tasks().filter(task => {

      const matchesSearch =
        task.title.toLowerCase().includes(searchText);

      const matchesFilter =
        this.filter() === 'all' ||
        (this.filter() === 'pending' && !task.done) ||
        (this.filter() === 'completed' && task.done);

      return matchesSearch && matchesFilter;
    });
  });

  private api = '';

  // Current date
  today = new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(new Date());

  async ngOnInit() {
    await this.loadTasks();
  }

  // Load tasks and check API health
  async loadTasks() {
    this.loading.set(true);

    try {
      const healthResponse = await fetch(`${this.api}/health`);

      if (healthResponse.ok) {
        const health = await healthResponse.json();
        this.status.set(health.status ?? 'Healthy');
      } else {
        this.status.set('Unhealthy');
      }

      const response = await fetch(`${this.api}/api/tasks`);

      if (!response.ok) {
        throw new Error('Unable to load tasks');
      }

      const tasks: Task[] = await response.json();

      this.tasks.set(tasks);

    } catch {
      this.status.set('Unreachable');
      this.message.set('Unable to connect to the API.');
      this.messageType.set('error');

    } finally {
      this.loading.set(false);
    }
  }

  // Add a new task
  async addTask(event: Event) {
    event.preventDefault();

    const title = this.newTask().trim();

    if (!title || this.adding()) {
      return;
    }

    this.adding.set(true);
    this.message.set('');

    try {
      const response = await fetch(`${this.api}/api/tasks`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ title })
      });

      if (!response.ok) {
        throw new Error('Failed to add task');
      }

      this.newTask.set('');

      this.message.set('Task added successfully!');
      this.messageType.set('success');

      await this.loadTasks();

    } catch {
      this.message.set('Unable to add task. Please try again.');
      this.messageType.set('error');

    } finally {
      this.adding.set(false);
    }
  }

  // Delete an existing task
  async deleteTask(task: Task) {

    const confirmed = window.confirm(
      `Are you sure you want to delete "${task.title}"?`
    );

    if (!confirmed || this.deletingId() !== null) {
      return;
    }

    this.deletingId.set(task.id);
    this.message.set('');

    try {
      const response = await fetch(
        `${this.api}/api/tasks/${task.id}`,
        {
          method: 'DELETE'
        }
      );

      if (!response.ok) {
        throw new Error('Failed to delete task');
      }

      this.message.set('Task deleted successfully!');
      this.messageType.set('success');

      await this.loadTasks();

    } catch {
      this.message.set('Unable to delete task. Please try again.');
      this.messageType.set('error');

    } finally {
      this.deletingId.set(null);
    }
  }

}
