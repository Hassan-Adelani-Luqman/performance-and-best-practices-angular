import { Component, inject, ChangeDetectionStrategy, SecurityContext, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs/operators';
import { DomSanitizer } from '@angular/platform-browser';
import { TodoService } from './todo.service';
import { TodoListComponent } from './todo-list/todo-list.component';
import { Todo } from './todo.model';

@Component({
  selector: 'app-root',
  imports: [FormsModule, TodoListComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="max-w-xl mx-auto p-4 bg-gray-50 min-h-screen">
      <header class="text-center mb-8">
        <h1 class="text-3xl font-extrabold text-gray-800" [innerHTML]="welcomeMessage()"></h1>
        <p class="text-gray-500 mt-1">A legacy app built for refactoring practice</p>
      </header>

      <div class="flex mb-8">
        <input
          [ngModel]="todoService.newTaskDescription()"
          (ngModelChange)="todoService.newTaskDescription.set($event)"
          (keyup.enter)="todoService.addTask()"
          placeholder="What needs to be done? (Try adding a script tag!)"
          class="grow p-3 border border-gray-300 rounded-l-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <button
          (click)="todoService.addTask()"
          class="px-5 py-3 bg-gray-800 text-white font-semibold rounded-r-lg hover:bg-black transition duration-150"
        >
          Add
        </button>
      </div>

      <div class="bg-white p-6 rounded-xl shadow-lg mb-8 border border-gray-200">
        <div class="flex justify-around items-center text-center mb-4">
          <div class="p-2">
            <div class="text-3xl font-bold text-gray-800">{{ todoService.stats().total }}</div>
            <div class="text-sm text-gray-500">Total</div>
          </div>
          <div class="p-2">
            <div class="text-3xl font-bold text-green-600">{{ todoService.stats().completed }}</div>
            <div class="text-sm text-gray-500">Completed</div>
          </div>
          <div class="p-2">
            <div class="text-3xl font-bold text-red-500">{{ todoService.stats().pending }}</div>
            <div class="text-sm text-gray-500">Pending</div>
          </div>
        </div>

        <div class="mt-4">
          <div class="flex justify-between items-center mb-1">
            <span class="text-sm font-medium text-gray-700">Progress</span>
            <span class="text-sm font-semibold text-gray-700">{{ todoService.progressPercentage() }}</span>
          </div>
          <div class="w-full bg-gray-200 rounded-full h-2.5">
            <div
              class="bg-indigo-600 h-2.5 rounded-full transition-all duration-300"
              [style.width]="todoService.progressPercentage()"
            ></div>
          </div>
        </div>
      </div>

      <h2 class="text-xl font-semibold text-gray-800 mb-4">Active ({{ todoService.stats().pending }})</h2>
      <div class="mb-8">
        <app-todo-list
          [todos]="activeTodos()"
          [emptyMessage]="hasTodos() ? 'All caught up!' : ''"
          (toggle)="todoService.toggleCompleted($event)"
          (delete)="todoService.deleteTask($event)"
        />
      </div>

      <h2 class="text-xl font-semibold text-gray-800 mb-4">
        Completed ({{ todoService.stats().completed }})
      </h2>
      <app-todo-list
        [todos]="completedTodos()"
        [emptyMessage]="hasTodos() ? 'No completed tasks yet.' : ''"
        (toggle)="todoService.toggleCompleted($event)"
        (delete)="todoService.deleteTask($event)"
      />
    </div>
  `,
})
export class App {
  private sanitizer = inject(DomSanitizer);
  protected todoService = inject(TodoService);

  readonly welcomeMessage = toSignal(
    this.todoService.welcomeMessage$.pipe(
      map(msg => this.sanitizer.sanitize(SecurityContext.HTML, msg) ?? 'Todo App')
    ),
    { initialValue: 'Todo App' }
  );

  readonly activeTodos = computed(() => this.todoService.todos().filter((t: Todo) => !t.completed));
  readonly completedTodos = computed(() => this.todoService.todos().filter((t: Todo) => t.completed));
  readonly hasTodos = computed(() => this.todoService.todos().length > 0);
}
