import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { environment } from '../../../../environments/environment';
import { firstValueFrom } from 'rxjs';

type LoginRequest = { email: string; password: string };
type LoginResponse = { id: string; email: string; orgId: string; token: string };

export type MeResponse = {
  userId: string;
  email: string;
  orgId: string;
  role: string; // Owner | Admin | Viewer
};

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly tokenKey = 'tv_task_token';

  constructor(
    private http: HttpClient,
    private router: Router
  ) {}

  /* -------------------------
   * Auth
   * ------------------------- */
  async login(body: LoginRequest): Promise<LoginResponse> {
    const res = await firstValueFrom(
      this.http.post<LoginResponse>(
        `${environment.apiBaseUrl}/auth/login`,
        body
      )
    );

    localStorage.setItem(this.tokenKey, res.token);
    return res;
  }

  logout(): void {
    localStorage.removeItem(this.tokenKey);
    this.router.navigateByUrl('/login');
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  setToken(token: string) {
    localStorage.setItem(this.tokenKey, token);
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  /* -------------------------
   * RBAC / Me
   * ------------------------- */
  async me(): Promise<MeResponse> {
    return await firstValueFrom(
      this.http.get<MeResponse>(`${environment.apiBaseUrl}/me`)
    );
  }
}
