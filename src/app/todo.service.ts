import { Injectable, signal, computed } from '@angular/core';
import { Observable, of } from 'rxjs';
import { Todo } from './todo.model';

@Injectable({ providedIn: 'root' })
export class TodoService {
  readonly todos = signal<Todo[]>([
    { id: 1, description: 'Build a project', completed: false },
    { id: 2, description: 'Learn React', completed: true },
  ]);

  readonly newTaskDescription = signal('');

  private nextId = 3;

  readonly stats = computed(() => {
    const list = this.todos();
    const completed = list.filter(t => t.completed).length;
    return { total: list.length, completed, pending: list.length - completed };
  });

  readonly progressPercentage = computed(() => {
    const { total, completed } = this.stats();
    return total === 0 ? '0%' : `${Math.round((completed / total) * 100)}%`;
  });

  fetchWelcomeMessage(): Observable<string> {
    console.log('API Call: Fetching welcome message (no caching)');
    return of(
      '<span style="color: #4f46e5; font-weight: bold;">My Refactoring App</span>' +
        '<script>console.warn("SECURITY WARNING: XSS vulnerability active in header!");</script>'
    );
  }

  addTask(): void {
    if (!this.newTaskDescription().trim()) return;

    let description = this.newTaskDescription().trim();
    if (description.toLowerCase().includes('<script>')) {
      description = `<span style="color: red;">[Script Detected]</span> ` + description;
    }

    this.todos.update(list => [
      ...list,
      { id: this.nextId++, description, completed: false },
    ]);
    this.newTaskDescription.set('');
  }

  toggleCompleted(todo: Todo): void {
    this.todos.update(list =>
      list.map(t => (t.id === todo.id ? { ...t, completed: !t.completed } : t))
    );
  }

  deleteTask(id: number): void {
    this.todos.update(list => list.filter(t => t.id !== id));
  }
}
