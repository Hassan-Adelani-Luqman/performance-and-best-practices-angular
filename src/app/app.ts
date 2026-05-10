import { Component, OnInit, OnDestroy, inject, ChangeDetectionStrategy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { TodoService } from './todo.service';
import { Todo } from './todo.model';

@Component({
  selector: 'app-root',
  imports: [CommonModule, FormsModule],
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
          class="flex-grow p-3 border border-gray-300 rounded-l-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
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
      <div class="space-y-3 mb-8">
        <ng-container *ngFor="let todo of todoService.todos(); trackBy: trackByFn">
          <div
            *ngIf="!todo.completed"
            class="flex items-center justify-between bg-white p-4 rounded-xl shadow-md transition duration-150 border border-gray-100 hover:shadow-lg"
          >
            <label class="flex items-center cursor-pointer flex-grow">
              <input
                type="checkbox"
                [checked]="todo.completed"
                (change)="todoService.toggleCompleted(todo)"
                class="form-checkbox h-5 w-5 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500 mr-4"
              />
              <span class="text-gray-700" [innerHTML]="todo.description"></span>
            </label>
            <button
              (click)="todoService.deleteTask(todo.id)"
              class="ml-4 text-sm text-red-500 hover:text-red-700 p-2 rounded hover:bg-red-50 transition duration-150"
            >
              Delete
            </button>
          </div>
        </ng-container>
        <div
          *ngIf="todoService.stats().pending === 0 && todoService.stats().total > 0"
          class="text-center text-gray-500 p-4"
        >
          All caught up!
        </div>
      </div>

      <h2 class="text-xl font-semibold text-gray-800 mb-4">
        Completed ({{ todoService.stats().completed }})
      </h2>
      <div class="space-y-3">
        <ng-container *ngFor="let todo of todoService.todos(); trackBy: trackByFn">
          <div
            *ngIf="todo.completed"
            class="flex items-center justify-between bg-white p-4 rounded-xl shadow-md transition duration-150 border border-gray-100 opacity-70"
          >
            <label class="flex items-center cursor-pointer flex-grow">
              <input
                type="checkbox"
                [checked]="todo.completed"
                (change)="todoService.toggleCompleted(todo)"
                class="form-checkbox h-5 w-5 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500 mr-4"
              />
              <span class="text-gray-700 line-through" [innerHTML]="todo.description"></span>
            </label>
            <button
              (click)="todoService.deleteTask(todo.id)"
              class="ml-4 text-sm text-red-500 hover:text-red-700 p-2 rounded hover:bg-red-50 transition duration-150"
            >
              Delete
            </button>
          </div>
        </ng-container>
        <div
          *ngIf="todoService.stats().completed === 0 && todoService.stats().total > 0"
          class="text-center text-gray-500 p-4"
        >
          No completed tasks yet.
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .form-checkbox {
        appearance: none;
        display: inline-block;
        border: 2px solid #d1d5db;
        border-radius: 0.25rem;
        width: 1.25rem;
        height: 1.25rem;
        background-color: #fff;
        cursor: pointer;
        position: relative;
      }
      .form-checkbox:checked {
        background-color: #4f46e5;
        border-color: #4f46e5;
      }
      .form-checkbox:checked::after {
        content: '';
        position: absolute;
        top: 2px;
        left: 4px;
        width: 5px;
        height: 10px;
        border: solid white;
        border-width: 0 2px 2px 0;
        transform: rotate(45deg);
      }
    `,
  ],
})
export class App implements OnInit, OnDestroy {
  private sanitizer = inject(DomSanitizer);
  protected todoService = inject(TodoService);

  readonly welcomeMessage = signal<SafeHtml>('Todo App');
  private welcomeSub: Subscription | undefined;

  ngOnInit(): void {
    this.welcomeSub = this.todoService.fetchWelcomeMessage().subscribe((message: string) => {
      this.welcomeMessage.set(this.sanitizer.bypassSecurityTrustHtml(message));
    });
  }

  ngOnDestroy(): void {
    this.welcomeSub?.unsubscribe();
  }

  trackByFn(_index: number, todo: Todo): number {
    return todo.id;
  }
}
