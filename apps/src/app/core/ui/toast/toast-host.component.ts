import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from './toast.service';

@Component({
  selector: 'app-toast-host',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="fixed top-4 right-4 z-50 flex flex-col gap-2 w-[360px] max-w-[90vw]">
      <div
        *ngFor="let t of (toast.toasts$ | async)"
        class="rounded-xl border bg-white shadow p-3"
      >
        <div class="flex items-start justify-between gap-3">
          <div class="min-w-0">
            <div class="flex items-center gap-2">
              <span
                class="inline-block h-2.5 w-2.5 rounded-full"
                [class.bg-green-600]="t.type === 'success'"
                [class.bg-red-600]="t.type === 'error'"
                [class.bg-blue-600]="t.type === 'info'"
              ></span>
              <div class="font-medium truncate">{{ t.title }}</div>
            </div>

            <div *ngIf="t.message" class="text-sm text-gray-600 mt-1 break-words">
              {{ t.message }}
            </div>
          </div>

          <button
            class="text-xs text-gray-500 hover:text-black"
            (click)="toast.dismiss(t.id)"
            aria-label="Dismiss"
            type="button"
          >
            ✕
          </button>
        </div>
      </div>
    </div>
  `,
})
export class ToastHostComponent {
  constructor(public toast: ToastService) {}
}
