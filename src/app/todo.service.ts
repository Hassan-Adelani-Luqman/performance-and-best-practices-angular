import { Injectable, signal, computed, inject, SecurityContext } from '@angular/core';
import { Observable, of } from 'rxjs';
import { shareReplay } from 'rxjs/operators';
import { DomSanitizer } from '@angular/platform-browser';
import { Todo } from './todo.model';

@Injectable({ providedIn: 'root' })
export class TodoService {
  private sanitizer = inject(DomSanitizer);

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

  // shareReplay(1) ensures the underlying of() executes only once,
  // no matter how many subscribers attach (caches the last emission).
  readonly welcomeMessage$ = this.buildWelcomeMessage();

  private buildWelcomeMessage(): Observable<string> {
    console.log('API Call: Fetching welcome message');
    return of(
      '<span style="color: #4f46e5; font-weight: bold;">My Refactoring App</span>' +
        '<script>console.warn("SECURITY WARNING: XSS test");</script>'
    ).pipe(shareReplay(1));
  }

  addTask(): void {
    if (!this.newTaskDescription().trim()) return;

    // DomSanitizer.sanitize strips scripts and dangerous attributes;
    // replaces the brittle manual <script> string check.
    const safe =
      this.sanitizer.sanitize(SecurityContext.HTML, this.newTaskDescription().trim()) ?? '';
    if (!safe) return;

    this.todos.update(list => [
      ...list,
      { id: this.nextId++, description: safe, completed: false },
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
