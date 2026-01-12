import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type ToastType = 'success' | 'error' | 'info';

export interface Toast {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
  createdAt: number;
  durationMs: number;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly _toasts = new BehaviorSubject<Toast[]>([]);
  readonly toasts$ = this._toasts.asObservable();

  show(input: Omit<Toast, 'id' | 'createdAt'>) {
    const toast: Toast = {
      id: crypto.randomUUID(),
      createdAt: Date.now(),
      ...input,
    };

    const next = [...this._toasts.value, toast];
    this._toasts.next(next);

    window.setTimeout(() => this.dismiss(toast.id), toast.durationMs);
  }

  success(title: string, message?: string, durationMs = 2500) {
    this.show({ type: 'success', title, message, durationMs });
  }

  error(title: string, message?: string, durationMs = 4000) {
    this.show({ type: 'error', title, message, durationMs });
  }

  info(title: string, message?: string, durationMs = 3000) {
    this.show({ type: 'info', title, message, durationMs });
  }

  dismiss(id: string) {
    this._toasts.next(this._toasts.value.filter((t) => t.id !== id));
  }

  clear() {
    this._toasts.next([]);
  }
}
