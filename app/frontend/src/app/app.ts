
import { Component, OnInit, signal } from '@angular/core';

interface Task {
  id: number;
  title: string;
  done: boolean;
}

@Component({
  selector: 'app-root',
  template: `
    <main style="max-width:480px;margin:2rem auto;font-family:sans-serif">
      <h1>Task Tracker</h1>

      <p>API status: <strong>{{ status() }}</strong></p>

      <form (submit)="addTask($event)">
        <input
          type="text"
          placeholder="Enter a new task"
          [value]="newTask()"
          (input)="newTask.set($any($event.target).value)"
          style="padding:8px;width:65%"
        />

        <button type="submit" [disabled]="adding()">
          {{ adding() ? 'Adding...' : 'Add Task' }}
        </button>
      </form>

      @if (message()) {
        <p>{{ message() }}</p>
      }

      <ul>
        @for (t of tasks(); track t.id) {
          <li>{{ t.done ? '✅' : '⬜' }} {{ t.title }}</li>
        }
      </ul>
    </main>
  `,
})
export class App implements OnInit {
  status = signal('checking...');
  tasks = signal<Task[]>([]);
  newTask = signal('');
  adding = signal(false);
  message = signal('');

  private api = '';

  async ngOnInit() {
    await this.loadTasks();
  }

  async loadTasks() {
    try {
      const health = await fetch(`${this.api}/health`).then(r => r.json());
      this.status.set(health.status);

      const tasks = await fetch(`${this.api}/api/tasks`).then(r => {
        if (!r.ok) throw new Error('Unable to load tasks');
        return r.json();
      });

      this.tasks.set(tasks);
    } catch {
      this.status.set('API unreachable');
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
      await this.loadTasks();
    } catch {
      this.message.set('Unable to add task. Please try again.');
    } finally {
      this.adding.set(false);
    }
  }
}
