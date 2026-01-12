import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { AuthService } from '../../core/auth/services/auth.service';
import { TasksApiService, TaskDto, TaskStatus } from '../../core/tasks/tasks-api.service';
import { ToastHostComponent } from '../../core/ui/toast/toast-host.component';
import { ToastService } from '../../core/ui/toast/toast.service';


type EditorMode = 'create' | 'edit';

@Component({
  selector: 'app-tasks',
  standalone: true,
  imports: [CommonModule, FormsModule, ToastHostComponent],
  template: `
    <app-toast-host />

    <div class="min-h-screen bg-gray-50">
      <header class="bg-white border-b">
        <div class="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 class="text-xl font-semibold">Tasks</h1>
            <p class="text-xs text-gray-500">Task board</p>
          </div>

          <div class="flex gap-2">
            <button
              class="rounded-lg bg-black px-4 py-2 text-white text-sm"
              (click)="openCreate()"
            >
              + New Task
            </button>

            <button
              class="rounded-lg border px-3 py-2 text-sm"
              (click)="logout()"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <!-- Create/Edit Panel -->
      <div *ngIf="showEditor" class="max-w-6xl mx-auto px-4 py-4">
        <div class="rounded-2xl bg-white p-4 shadow">
          <div class="flex items-center justify-between mb-3">
            <h2 class="font-semibold">
              {{ editorMode === 'create' ? 'Create Task' : 'Edit Task' }}
            </h2>
            <button
              class="text-sm text-gray-600 hover:underline"
              type="button"
              (click)="closeEditor()"
              [disabled]="saving"
            >
              Close
            </button>
          </div>

          <form (ngSubmit)="submitEditor()" class="grid gap-4">
            <input
              class="rounded-lg border px-3 py-2"
              placeholder="Title"
              [(ngModel)]="draft.title"
              name="title"
              required
            />

            <input
              class="rounded-lg border px-3 py-2"
              placeholder="Description"
              [(ngModel)]="draft.description"
              name="description"
            />

            <input
              class="rounded-lg border px-3 py-2"
              placeholder="Category"
              [(ngModel)]="draft.category"
              name="category"
            />

            <p *ngIf="editorError" class="text-sm text-red-600">
              {{ editorError }}
            </p>

            <div class="flex gap-2">
              <button class="rounded-lg bg-black px-4 py-2 text-white" [disabled]="saving">
                {{
                  saving
                    ? (editorMode === 'create' ? 'Creating...' : 'Saving...')
                    : (editorMode === 'create' ? 'Create' : 'Save changes')
                }}
              </button>

              <button
                type="button"
                class="rounded-lg border px-4 py-2"
                (click)="closeEditor()"
                [disabled]="saving"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- Delete confirm modal -->
      <div
        *ngIf="confirmDeleteTask"
        class="fixed inset-0 bg-black/30 flex items-center justify-center p-4 z-40"
      >
        <div class="w-full max-w-md rounded-2xl bg-white p-5 shadow">
          <div class="font-semibold text-base">Delete task?</div>
          <div class="text-sm text-gray-600 mt-1">
            This will permanently delete: <span class="font-medium">{{ confirmDeleteTask.title }}</span>
          </div>

          <div class="mt-4 flex justify-end gap-2">
            <button
              class="rounded-lg border px-4 py-2 text-sm"
              type="button"
              (click)="closeConfirmDelete()"
              [disabled]="deletingId === confirmDeleteTask.id"
            >
              Cancel
            </button>

            <button
              class="rounded-lg bg-black px-4 py-2 text-white text-sm"
              type="button"
              (click)="confirmDelete()"
              [disabled]="deletingId === confirmDeleteTask.id"
            >
              {{ deletingId === confirmDeleteTask.id ? 'Deleting...' : 'Delete' }}
            </button>
          </div>
        </div>
      </div>

      <main class="max-w-6xl mx-auto px-4 py-6">
        <!-- Loading -->
        <div *ngIf="loading" class="text-sm text-gray-600">
          Loading tasks...
        </div>

        <!-- Content -->
        <div *ngIf="!loading" class="grid gap-3" style="grid-template-columns: repeat(3, 1fr);">
          <!-- TODO -->
          <section class="bg-white rounded-2xl shadow p-4">
            <h2 class="font-semibold mb-3">TODO ({{ byStatus('TODO').length }})</h2>

            <article *ngFor="let t of byStatus('TODO')" class="mb-3 rounded-xl border p-3">
              <div class="font-medium">{{ t.title }}</div>
              <div class="text-sm text-gray-600" *ngIf="t.description">{{ t.description }}</div>
              <div class="mt-2 text-xs text-gray-500" *ngIf="t.category">Category: {{ t.category }}</div>

              <div class="mt-3 flex justify-end gap-2">
                <button
                  class="text-xs rounded-lg border px-2 py-1"
                  [disabled]="isBusy(t.id)"
                  (click)="move(t, 'IN_PROGRESS')"
                >
                  {{ updatingId === t.id ? 'Saving...' : 'Start' }}
                </button>

                <button
                  class="text-xs rounded-lg border px-2 py-1"
                  [disabled]="isBusy(t.id)"
                  (click)="openEdit(t)"
                >
                  Edit
                </button>

                <button
                  class="text-xs rounded-lg border px-2 py-1"
                  [disabled]="isBusy(t.id)"
                  (click)="openConfirmDelete(t)"
                >
                  Delete
                </button>
              </div>
            </article>

            <p class="text-sm text-gray-500" *ngIf="byStatus('TODO').length === 0">No TODO tasks.</p>
          </section>

          <!-- IN PROGRESS -->
          <section class="bg-white rounded-2xl shadow p-4">
            <h2 class="font-semibold mb-3">IN PROGRESS ({{ byStatus('IN_PROGRESS').length }})</h2>

            <article *ngFor="let t of byStatus('IN_PROGRESS')" class="mb-3 rounded-xl border p-3">
              <div class="font-medium">{{ t.title }}</div>
              <div class="text-sm text-gray-600" *ngIf="t.description">{{ t.description }}</div>
              <div class="mt-2 text-xs text-gray-500" *ngIf="t.category">Category: {{ t.category }}</div>

              <div class="mt-3 flex justify-end gap-2">
                <button
                  class="text-xs rounded-lg border px-2 py-1"
                  [disabled]="isBusy(t.id)"
                  (click)="move(t, 'TODO')"
                >
                  {{ updatingId === t.id ? 'Saving...' : 'Back' }}
                </button>

                <button
                  class="text-xs rounded-lg border px-2 py-1"
                  [disabled]="isBusy(t.id)"
                  (click)="move(t, 'DONE')"
                >
                  {{ updatingId === t.id ? 'Saving...' : 'Done' }}
                </button>

                <button
                  class="text-xs rounded-lg border px-2 py-1"
                  [disabled]="isBusy(t.id)"
                  (click)="openEdit(t)"
                >
                  Edit
                </button>

                <button
                  class="text-xs rounded-lg border px-2 py-1"
                  [disabled]="isBusy(t.id)"
                  (click)="openConfirmDelete(t)"
                >
                  Delete
                </button>
              </div>
            </article>

            <p class="text-sm text-gray-500" *ngIf="byStatus('IN_PROGRESS').length === 0">No tasks in progress.</p>
          </section>

          <!-- DONE -->
          <section class="bg-white rounded-2xl shadow p-4">
            <h2 class="font-semibold mb-3">DONE ({{ byStatus('DONE').length }})</h2>

            <article *ngFor="let t of byStatus('DONE')" class="mb-3 rounded-xl border p-3">
              <div class="font-medium">{{ t.title }}</div>
              <div class="text-sm text-gray-600" *ngIf="t.description">{{ t.description }}</div>
              <div class="mt-2 text-xs text-gray-500" *ngIf="t.category">Category: {{ t.category }}</div>

              <div class="mt-3 flex justify-end gap-2">
                <button
                  class="text-xs rounded-lg border px-2 py-1"
                  [disabled]="isBusy(t.id)"
                  (click)="move(t, 'IN_PROGRESS')"
                >
                  {{ updatingId === t.id ? 'Saving...' : 'Reopen' }}
                </button>

                <button
                  class="text-xs rounded-lg border px-2 py-1"
                  [disabled]="isBusy(t.id)"
                  (click)="openEdit(t)"
                >
                  Edit
                </button>

                <button
                  class="text-xs rounded-lg border px-2 py-1"
                  [disabled]="isBusy(t.id)"
                  (click)="openConfirmDelete(t)"
                >
                  Delete
                </button>
              </div>
            </article>

            <p class="text-sm text-gray-500" *ngIf="byStatus('DONE').length === 0">No done tasks.</p>
          </section>
        </div>
      </main>
    </div>
  `,
})
export class TasksComponent implements OnInit {
  loading = true;
  tasks: TaskDto[] = [];

  // Editor (Create/Edit)
  showEditor = false;
  editorMode: EditorMode = 'create';
  editorError = '';
  saving = false;
  editingTaskId: string | null = null;

  draft = {
    title: '',
    description: '',
    category: '',
  };

  // Delete confirm
  confirmDeleteTask: TaskDto | null = null;

  deletingId: string | null = null;
  updatingId: string | null = null;

  constructor(
    private auth: AuthService,
    private router: Router,
    private api: TasksApiService,
    private toast: ToastService,
    private cdr: ChangeDetectorRef
  ) {}

  async ngOnInit() {
    await this.load();
  }

  async load() {
    this.loading = true;

    try {
      const tasks = await this.api.list();
      this.tasks = [...tasks].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    } catch (e: any) {
      const msg = e?.error?.message ?? e?.message ?? 'Failed to load tasks';
      this.toast.error('Load failed', String(msg));
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  // -----------------------
  // Create/Edit
  // -----------------------
  openCreate() {
    this.editorMode = 'create';
    this.editingTaskId = null;
    this.editorError = '';
    this.draft = { title: '', description: '', category: '' };
    this.showEditor = true;
  }

  openEdit(task: TaskDto) {
    this.editorMode = 'edit';
    this.editingTaskId = task.id;
    this.editorError = '';
    this.draft = {
      title: task.title ?? '',
      description: task.description ?? '',
      category: task.category ?? '',
    };
    this.showEditor = true;
  }

  closeEditor() {
    if (this.saving) return;
    this.showEditor = false;
    this.editorError = '';
  }

  async submitEditor() {
    this.editorError = '';

    const title = this.draft.title?.trim();
    if (!title) {
      this.editorError = 'Title is required';
      return;
    }

    this.saving = true;

    try {
      if (this.editorMode === 'create') {
        await this.api.create({
          title,
          description: this.draft.description?.trim() || null,
          category: this.draft.category?.trim() || null,
        });
        this.toast.success('Task created', title);
      } else {
        if (!this.editingTaskId) {
          this.editorError = 'Missing task id for edit';
          return;
        }

        await this.api.update(this.editingTaskId, {
          title,
          description: this.draft.description?.trim() || null,
          category: this.draft.category?.trim() || null,
        });
        this.toast.success('Task updated', title);
      }

      this.showEditor = false;
      this.editingTaskId = null;
      this.draft = { title: '', description: '', category: '' };

      await this.load();
    } catch (e: any) {
      const msg = e?.error?.message ?? e?.message ?? 'Save failed';
      this.editorError = String(msg);
      this.toast.error('Save failed', String(msg));
    } finally {
      this.saving = false;
      this.cdr.detectChanges();
    }
  }

  // -----------------------
  // Delete confirm
  // -----------------------
  openConfirmDelete(task: TaskDto) {
    this.confirmDeleteTask = task;
  }

  closeConfirmDelete() {
    if (this.confirmDeleteTask && this.deletingId === this.confirmDeleteTask.id) return;
    this.confirmDeleteTask = null;
  }

  async confirmDelete() {
    if (!this.confirmDeleteTask) return;

    const task = this.confirmDeleteTask;
    this.deletingId = task.id;

    // optimistic remove
    const prev = this.tasks;
    this.tasks = this.tasks.filter((t) => t.id !== task.id);

    try {
      await this.api.delete(task.id);
      this.toast.success('Task deleted', task.title);
      this.confirmDeleteTask = null; // ✅ close modal on success
    } catch (e: any) {
      const msg = e?.error?.message ?? e?.message ?? 'Delete failed';
      this.toast.error('Delete failed', String(msg));
      this.tasks = prev; // rollback
    } finally {
      this.deletingId = null;
      this.cdr.detectChanges();
    }
  }

  // -----------------------
  // Move status
  // -----------------------
  async move(task: TaskDto, next: TaskStatus) {
    this.updatingId = task.id;

    const prev = this.tasks;
    this.tasks = this.tasks.map((t) => (t.id === task.id ? { ...t, status: next } : t));

    try {
      await this.api.update(task.id, { status: next });
      const label = next === 'TODO' ? 'To Do' : next === 'IN_PROGRESS' ? 'In Progress' : 'Done';
      this.toast.success('Task moved', `${task.title} → ${label}`);
    } catch (e: any) {
      const msg = e?.error?.message ?? e?.message ?? 'Update failed';
      this.toast.error('Move failed', String(msg));
      this.tasks = prev; // rollback
    } finally {
      this.updatingId = null;
      this.cdr.detectChanges();
    }
  }

  isBusy(taskId: string) {
    return this.deletingId === taskId || this.updatingId === taskId;
  }

  byStatus(status: TaskStatus): TaskDto[] {
    return this.tasks.filter((t) => t.status === status);
  }

  logout() {
    this.auth.logout();
    this.router.navigateByUrl('/login');
  }
}
