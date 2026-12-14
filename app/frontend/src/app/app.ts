
import { Component, OnInit, computed, signal } from '@angular/core';

interface Task {
  id: number;
  title: string;
  done: boolean;
}

interface Activity {
  id: number;
  action: 'created' | 'deleted';
  taskTitle: string;
  timestamp: string;
}

type TaskFilter = 'all' | 'pending' | 'completed';
type AppView = 'dashboard' | 'tasks' | 'analytics';

@Component({
  selector: 'app-root',
  template: `
    <div class="app-shell">
      <aside class="sidebar">
        <div class="brand">
          <div class="brand-icon">T</div>
          <span>TaskFlow</span>
        </div>

        <div class="sidebar-label">WORKSPACE</div>

        <nav class="navigation">
          <button type="button" class="nav-item"
            [class.active]="currentView() === 'dashboard'"
            (click)="currentView.set('dashboard')">
            <span class="nav-icon">▦</span> Dashboard
          </button>

          <button type="button" class="nav-item"
            [class.active]="currentView() === 'tasks'"
            (click)="currentView.set('tasks')">
            <span class="nav-icon">✓</span> My Tasks
          </button>

          <button type="button" class="nav-item"
            [class.active]="currentView() === 'analytics'"
            (click)="currentView.set('analytics')">
            <span class="nav-icon">◥</span> Analytics
          </button>
        </nav>

        <div class="sidebar-bottom">
          <div class="profile-avatar">U</div>
          <div class="profile-info">
            <strong>My Workspace</strong>
            <span>Personal account</span>
          </div>
        </div>
      </aside>

      <main class="main-content">
        <header class="topbar">
          <div>
            <div class="breadcrumb">
              Workspace / {{ pageTitle() }}
            </div>
            <h1>{{ pageTitle() }}</h1>
          </div>

          <div class="api-status">
            <span class="status-dot"
              [class.status-error]="status() !== 'Healthy'">
            </span>
            API {{ status() }}
          </div>
        </header>

        @if (currentView() === 'dashboard') {
          <section class="welcome-section">
            <div>
              <h2>Welcome back!</h2>
              <p>Here's an overview of your tasks and progress.</p>
            </div>
            <div class="date-label">{{ today }}</div>
          </section>

          <section class="stats-grid">
            <article class="stat-card">
              <div class="stat-top">
                <span class="stat-label">Total Tasks</span>
                <span class="stat-icon purple">▦</span>
              </div>
              <div class="stat-value">{{ tasks().length }}</div>
              <div class="stat-description">All tasks in your workspace</div>
            </article>

            <article class="stat-card">
              <div class="stat-top">
                <span class="stat-label">Completed</span>
                <span class="stat-icon green">✓</span>
              </div>
              <div class="stat-value">{{ completedCount() }}</div>
              <div class="stat-description">Tasks marked as completed</div>
            </article>

            <article class="stat-card">
              <div class="stat-top">
                <span class="stat-label">Pending</span>
                <span class="stat-icon orange">◷</span>
              </div>
              <div class="stat-value">{{ pendingCount() }}</div>
              <div class="stat-description">Tasks waiting to be completed</div>
            </article>

            <article class="stat-card">
              <div class="stat-top">
                <span class="stat-label">Completion Rate</span>
                <span class="stat-icon blue">↗</span>
              </div>
              <div class="stat-value">{{ progress() }}%</div>
              <div class="progress-track">
                <div class="progress-fill" [style.width.%]="progress()"></div>
              </div>
            </article>
          </section>

          <section class="tasks-panel">
            <div class="panel-header">
              <div>
                <h2>Recent Tasks</h2>
                <p>Your latest tasks and activities.</p>
              </div>
              <button class="text-button" type="button"
                (click)="currentView.set('tasks')">
                View all →
              </button>
            </div>

            <div class="task-list">
              @if (loading()) {
                <div class="empty-state">Loading your tasks...</div>
              } @else if (tasks().length === 0) {
                <div class="empty-state">No tasks available yet.</div>
              } @else {
                @for (task of tasks().slice(0, 5); track task.id) {
                  <div class="task-row">
                    <div class="task-main">
                      <span class="task-check" [class.checked]="task.done">
                        {{ task.done ? '✓' : '' }}
                      </span>
                      <span class="task-title"
                        [class.completed-title]="task.done">
                        {{ task.title }}
                      </span>
                    </div>
                    <span class="task-badge"
                      [class.badge-completed]="task.done">
                      {{ task.done ? 'Completed' : 'Pending' }}
                    </span>
                  </div>
                }
              }
            </div>
          </section>

          <section class="tasks-panel activity-panel">
            <div class="panel-header">
              <div>
                <h2>Recent Activity</h2>
                <p>Your latest task actions.</p>
              </div>
              <span class="task-count">
                {{ activities().length }} activities
              </span>
            </div>

            <div class="activity-list">
              @if (activities().length === 0) {
                <div class="empty-state">
                  No recent activity yet. Create or delete a task to see it here.
                </div>
              } @else {
                @for (activity of activities(); track activity.id) {
                  <div class="task-row activity-row">
                    <div class="task-main">
                      <span class="activity-icon"
                        [class.activity-created]="activity.action === 'created'"
                        [class.activity-deleted]="activity.action === 'deleted'">
                        {{ activity.action === 'created' ? '+' : '−' }}
                      </span>

                      <div class="activity-details">
                        <span class="task-title">
                          {{ activity.action === 'created' ? 'Created task' : 'Deleted task' }}:
                          {{ activity.taskTitle }}
                        </span>
                        <span class="activity-time">
                          {{ formatActivityTime(activity.timestamp) }}
                        </span>
                      </div>
                    </div>

                    <span class="task-badge"
                      [class.badge-completed]="activity.action === 'created'">
                      {{ activity.action === 'created' ? 'Created' : 'Deleted' }}
                    </span>
                  </div>
                }
              }
            </div>
          </section>
        }

        @if (currentView() === 'tasks') {
          <section class="tasks-panel">
            <div class="panel-header">
              <div>
                <h2>All Tasks</h2>
                <p>Manage and keep track of your activities.</p>
              </div>
              <span class="task-count">{{ tasks().length }} tasks</span>
            </div>

            <form class="add-task-form" (submit)="addTask($event)">
              <input type="text"
                placeholder="What needs to be done?"
                [value]="newTask()"
                (input)="newTask.set($any($event.target).value)"
                [disabled]="adding()">

              <button type="submit"
                [disabled]="adding() || !newTask().trim()">
                {{ adding() ? 'Adding...' : '+ Add Task' }}
              </button>
            </form>

            @if (message()) {
              <div class="message"
                [class.message-error]="messageType() === 'error'">
                {{ message() }}
              </div>
            }

            <div class="task-toolbar">
              <div class="filter-tabs">
                <button type="button"
                  [class.selected]="filter() === 'all'"
                  (click)="filter.set('all')">All</button>

                <button type="button"
                  [class.selected]="filter() === 'pending'"
                  (click)="filter.set('pending')">Pending</button>

                <button type="button"
                  [class.selected]="filter() === 'completed'"
                  (click)="filter.set('completed')">Completed</button>
              </div>

              <input class="search-input" type="search"
                placeholder="Search tasks..."
                [value]="search()"
                (input)="search.set($any($event.target).value)">
            </div>

            <div class="task-list">
              @if (loading()) {
                <div class="empty-state">Loading your tasks...</div>
              } @else if (filteredTasks().length === 0) {
                <div class="empty-state">
                  <div class="empty-icon">▦</div>
                  <h3>No tasks found</h3>
                  <p>Add a task or change your search or filter.</p>
                </div>
              } @else {
                @for (task of filteredTasks(); track task.id) {
                  <div class="task-row">
                    <div class="task-main">
                      <span class="task-check"
                        [class.checked]="task.done">
                        {{ task.done ? '✓' : '' }}
                      </span>
                      <span class="task-title"
                        [class.completed-title]="task.done">
                        {{ task.title }}
                      </span>
                    </div>

                    <div class="task-actions">
                      <span class="task-badge"
                        [class.badge-completed]="task.done">
                        {{ task.done ? 'Completed' : 'Pending' }}
                      </span>

                      <button type="button" class="delete-button"
                        [disabled]="deletingId() !== null"
                        (click)="deleteTask(task)">
                        {{ deletingId() === task.id ? 'Deleting...' : 'Delete' }}
                      </button>
                    </div>
                  </div>
                }
              }
            </div>

            <div class="panel-footer">
              Showing {{ filteredTasks().length }} of {{ tasks().length }} tasks
            </div>
          </section>
        }

        @if (currentView() === 'analytics') {
          <section class="welcome-section">
            <div>
              <h2>Task Analytics</h2>
              <p>Understand your task distribution and completion progress.</p>
            </div>
            <div class="date-label">{{ today }}</div>
          </section>

          <section class="stats-grid">
            <article class="stat-card">
              <div class="stat-top">
                <span class="stat-label">Total Tasks</span>
                <span class="stat-icon purple">▦</span>
              </div>
              <div class="stat-value">{{ tasks().length }}</div>
              <div class="stat-description">Tasks in your workspace</div>
            </article>

            <article class="stat-card">
              <div class="stat-top">
                <span class="stat-label">Completed</span>
                <span class="stat-icon green">✓</span>
              </div>
              <div class="stat-value">{{ completedCount() }}</div>
              <div class="stat-description">Completed tasks</div>
            </article>

            <article class="stat-card">
              <div class="stat-top">
                <span class="stat-label">Pending</span>
                <span class="stat-icon orange">◷</span>
              </div>
              <div class="stat-value">{{ pendingCount() }}</div>
              <div class="stat-description">Tasks remaining</div>
            </article>

            <article class="stat-card">
              <div class="stat-top">
                <span class="stat-label">Completion Rate</span>
                <span class="stat-icon blue">↗</span>
              </div>
              <div class="stat-value">{{ progress() }}%</div>
              <div class="progress-track">
                <div class="progress-fill" [style.width.%]="progress()"></div>
              </div>
            </article>
          </section>

          <section class="analytics-grid">
            <article class="tasks-panel analytics-card">
              <div class="panel-header">
                <div>
                  <h2>Task Distribution</h2>
                  <p>Current breakdown of your tasks.</p>
                </div>
              </div>

              <div class="distribution">
                <div class="distribution-row">
                  <div class="distribution-label">
                    <span class="legend-dot completed-dot"></span>
                    Completed
                  </div>
                  <strong>{{ completedCount() }}</strong>
                </div>
                <div class="analytics-track">
                  <div class="analytics-fill completed-fill"
                    [style.width.%]="completedPercentage()">
                  </div>
                </div>

                <div class="distribution-row">
                  <div class="distribution-label">
                    <span class="legend-dot pending-dot"></span>
                    Pending
                  </div>
                  <strong>{{ pendingCount() }}</strong>
                </div>
                <div class="analytics-track">
                  <div class="analytics-fill pending-fill"
                    [style.width.%]="pendingPercentage()">
                  </div>
                </div>
              </div>
            </article>

            <article class="tasks-panel analytics-card">
              <div class="panel-header">
                <div>
                  <h2>Overall Progress</h2>
                  <p>Completion across all current tasks.</p>
                </div>
              </div>

              <div class="progress-summary">
                <div class="progress-circle"
                  [style.background]="progressRing()">
                  <div class="progress-circle-inner">
                    <strong>{{ progress() }}%</strong>
                    <span>Completed</span>
                  </div>
                </div>
                <div class="progress-details">
                  <div><strong>{{ completedCount() }}</strong> completed</div>
                  <div><strong>{{ pendingCount() }}</strong> pending</div>
                  <div><strong>{{ tasks().length }}</strong> total tasks</div>
                </div>
              </div>
            </article>
          </section>

          <section class="tasks-panel">
            <div class="panel-header">
              <div>
                <h2>Task Summary</h2>
                <p>Current task status overview.</p>
              </div>
              <button class="text-button" type="button"
                (click)="currentView.set('tasks')">
                Manage tasks →
              </button>
            </div>

            <div class="summary-list">
              <div class="summary-row">
                <span>Completed tasks</span>
                <strong>{{ completedCount() }}</strong>
              </div>
              <div class="summary-row">
                <span>Pending tasks</span>
                <strong>{{ pendingCount() }}</strong>
              </div>
              <div class="summary-row">
                <span>Completion rate</span>
                <strong>{{ progress() }}%</strong>
              </div>
            </div>
          </section>
        }

        <footer class="footer">
          TaskFlow · Task management made simple
        </footer>
      </main>
    </div>
  `,
  styleUrl: './app.css'
})
export class App implements OnInit {
  status = signal('Checking...');
  tasks = signal<Task[]>([]);

  activities = signal<Activity[]>(this.loadStoredActivities());

  newTask = signal('');
  adding = signal(false);
  deletingId = signal<number | null>(null);
  loading = signal(true);

  message = signal('');
  messageType = signal<'success' | 'error'>('success');

  search = signal('');
  filter = signal<TaskFilter>('all');
  currentView = signal<AppView>('dashboard');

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

  completedPercentage = computed(() => {
    const total = this.tasks().length;
    return total === 0 ? 0 : (this.completedCount() / total) * 100;
  });

  pendingPercentage = computed(() => {
    const total = this.tasks().length;
    return total === 0 ? 0 : (this.pendingCount() / total) * 100;
  });

  progressRing = computed(() => {
    const value = this.progress();
    return `conic-gradient(#7867f7 0% ${value}%, #29334b ${value}% 100%)`;
  });

  pageTitle = computed(() => {
    switch (this.currentView()) {
      case 'tasks': return 'My Tasks';
      case 'analytics': return 'Analytics';
      default: return 'My Dashboard';
    }
  });

  filteredTasks = computed(() => {
    const searchText = this.search().trim().toLowerCase();

    return this.tasks().filter(task => {
      const matchesSearch = task.title.toLowerCase().includes(searchText);

      const matchesFilter =
        this.filter() === 'all' ||
        (this.filter() === 'pending' && !task.done) ||
        (this.filter() === 'completed' && task.done);

      return matchesSearch && matchesFilter;
    });
  });

  private api = '';

  today = new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(new Date());

  private loadStoredActivities(): Activity[] {
    try {
      const stored = localStorage.getItem('taskflow-activities');
      return stored ? JSON.parse(stored) as Activity[] : [];
    } catch {
      return [];
    }
  }

  private recordActivity(
    action: 'created' | 'deleted',
    taskTitle: string
  ) {
    const activity: Activity = {
      id: Date.now(),
      action,
      taskTitle,
      timestamp: new Date().toISOString()
    };

    const updated = [activity, ...this.activities()].slice(0, 20);

    this.activities.set(updated);

    try {
      localStorage.setItem(
        'taskflow-activities',
        JSON.stringify(updated)
      );
    } catch {
      this.message.set('Activity could not be saved in this browser.');
      this.messageType.set('error');
    }
  }

  formatActivityTime(timestamp: string): string {
    return new Date(timestamp).toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  async ngOnInit() {
    await this.loadTasks();
  }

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

  async addTask(event: Event) {
    event.preventDefault();

    const title = this.newTask().trim();

    if (!title || this.adding()) return;

    this.adding.set(true);
    this.message.set('');

    try {
      const response = await fetch(`${this.api}/api/tasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title })
      });

      if (!response.ok) throw new Error('Failed to add task');

      this.recordActivity('created', title);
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

  async deleteTask(task: Task) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${task.title}"?`
    );

    if (!confirmed || this.deletingId() !== null) return;

    this.deletingId.set(task.id);
    this.message.set('');

    try {
      const response = await fetch(
        `${this.api}/api/tasks/${task.id}`,
        { method: 'DELETE' }
      );

      if (!response.ok) throw new Error('Failed to delete task');

      this.recordActivity('deleted', task.title);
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
