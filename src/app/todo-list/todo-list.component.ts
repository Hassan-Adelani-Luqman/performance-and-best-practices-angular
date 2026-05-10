import { Component, input, output, ChangeDetectionStrategy } from '@angular/core';
import { TodoItemComponent } from '../todo-item/todo-item.component';
import { Todo } from '../todo.model';

@Component({
  selector: 'app-todo-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TodoItemComponent],
  template: `
    <div class="space-y-3">
      @for (todo of todos(); track todo.id) {
        <app-todo-item
          [todo]="todo"
          (toggle)="toggle.emit($event)"
          (delete)="delete.emit($event)"
        />
      }
      @if (todos().length === 0 && emptyMessage()) {
        <div class="text-center text-gray-500 p-4">{{ emptyMessage() }}</div>
      }
    </div>
  `,
})
export class TodoListComponent {
  readonly todos = input.required<Todo[]>();
  readonly emptyMessage = input('');
  readonly toggle = output<Todo>();
  readonly delete = output<number>();
}
