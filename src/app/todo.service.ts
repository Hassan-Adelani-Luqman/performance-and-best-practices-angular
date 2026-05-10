import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { Todo } from './todo.model';

@Injectable({ providedIn: 'root' })
export class TodoService {
  todos: Todo[] = [
    { id: 1, description: 'Build a project', completed: false },
    { id: 2, description: 'Learn React', completed: true },
  ];

  newTaskDescription = '';

  private nextId = 3;

  fetchWelcomeMessage(): Observable<string> {
    console.log('API Call: Fetching welcome message (no caching)');
    return of(
      '<span style="color: #4f46e5; font-weight: bold;">My Refactoring App</span>' +
        '<script>console.warn("SECURITY WARNING: XSS vulnerability active in header!");</script>'
    );
  }

  addTask(): void {
    if (!this.newTaskDescription.trim()) return;

    let description = this.newTaskDescription.trim();
    if (description.toLowerCase().includes('<script>')) {
      description = `<span style="color: red;">[Script Detected]</span> ` + description;
    }

    this.todos.push({ id: this.nextId++, description, completed: false });
    this.newTaskDescription = '';
  }

  toggleCompleted(todo: Todo): void {
    const index = this.todos.findIndex(t => t.id === todo.id);
    if (index !== -1) {
      this.todos[index].completed = !this.todos[index].completed;
      this.todos = [...this.todos];
    }
  }

  deleteTask(id: number): void {
    this.todos = this.todos.filter(t => t.id !== id);
  }
}
