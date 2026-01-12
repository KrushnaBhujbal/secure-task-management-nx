import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { firstValueFrom } from 'rxjs';

export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE';

export interface TaskDto {
  id: string;
  title: string;
  description?: string | null;
  category?: string | null;
  status: TaskStatus;
  order: number;
  createdAt?: string;
  updatedAt?: string;
}

/**
 * IMPORTANT:
 * Backend forbids unknown properties (forbidNonWhitelisted),
 * and rejects `status` on create.
 * So CreateTaskDto must NOT include status.
 */
export interface CreateTaskDto {
  title: string;
  description?: string | null;
  category?: string | null;
}

/**
 * Update allows partial changes.
 * Note: your backend currently does NOT support PATCH /tasks/:id
 * (it returns: "Cannot PATCH /api/tasks/:id")
 * So we try PUT first, then fallback to PATCH.
 */
export interface UpdateTaskDto {
  title?: string;
  description?: string | null;
  category?: string | null;
  status?: TaskStatus;
  order?: number;
}

@Injectable({ providedIn: 'root' })
export class TasksApiService {
  constructor(private http: HttpClient) {}

  async list(): Promise<TaskDto[]> {
    const url = `${environment.apiBaseUrl}/tasks?ts=${Date.now()}`;
    const res = await firstValueFrom(this.http.get<any>(url));

    if (Array.isArray(res)) return res;
    if (Array.isArray(res.items)) return res.items;
    if (Array.isArray(res.data)) return res.data;

    console.error('Unexpected tasks response shape:', res);
    return [];
  }

  async create(input: CreateTaskDto): Promise<TaskDto> {
    const url = `${environment.apiBaseUrl}/tasks`;
    return await firstValueFrom(this.http.post<TaskDto>(url, input));
  }

  async delete(taskId: string): Promise<void> {
    const url = `${environment.apiBaseUrl}/tasks/${taskId}`;
    await firstValueFrom(this.http.delete<void>(url));
  }

  async update(taskId: string, input: UpdateTaskDto): Promise<TaskDto> {
    const url = `${environment.apiBaseUrl}/tasks/${taskId}`;

    // Try PUT first (most common update route)
    try {
      return await firstValueFrom(this.http.put<TaskDto>(url, input));
    } catch (e: any) {
      // If PUT is not supported, fallback to PATCH
      const status = e?.status ?? e?.error?.statusCode;
      if (status === 404 || status === 405) {
        return await firstValueFrom(this.http.patch<TaskDto>(url, input));
      }
      throw e;
    }
  }
}
