import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ReactiveFormsModule,
  FormBuilder,
  Validators,
  FormGroup,
} from '@angular/forms';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom, timeout } from 'rxjs';

import { AuthService } from '../../../core/auth/services/auth.service';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div class="w-full max-w-md bg-white rounded-2xl shadow p-6">
        <h1 class="text-2xl font-semibold">Sign in</h1>
        <p class="text-sm text-gray-500 mt-1">Secure Task Management System</p>

        <!-- LOGIN -->
        <form class="mt-6 space-y-4" [formGroup]="loginForm" (ngSubmit)="onLogin()" autocomplete="off">
          <div>
            <label class="text-sm font-medium">Email</label>
            <input
              class="mt-1 w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring"
              type="email"
              formControlName="loginEmail"
              name="loginEmail"
              autocomplete="off"
              placeholder="admin@example.com"
            />
          </div>

          <div>
            <label class="text-sm font-medium">Password</label>
            <input
              class="mt-1 w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring"
              type="password"
              formControlName="loginPassword"
              name="loginPassword"
              autocomplete="new-password"
              placeholder="Password123!"
            />
          </div>

          <button
            class="w-full rounded-lg bg-black text-white py-2 font-medium disabled:opacity-50"
            type="submit"
            [disabled]="loginForm.invalid || loginLoading"
          >
            {{ loginLoading ? 'Signing in...' : 'Sign in' }}
          </button>

          <p class="text-sm text-red-600" *ngIf="loginError">{{ loginError }}</p>
        </form>

        <!-- REGISTER VIEWER (DEV) -->
        <div class="mt-8 border-t pt-4">
          <h2 class="text-sm font-semibold">Dev: Register Viewer</h2>
          <p class="text-xs text-gray-500 mt-1">
            Creates a new user via <code>/auth/register</code>. Use this to test read-only UI.
          </p>

          <form class="mt-4 space-y-3" [formGroup]="registerForm" (ngSubmit)="onRegisterViewer()" autocomplete="off">
            <div>
              <label class="text-sm font-medium">New viewer email</label>
              <input
                class="mt-1 w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring"
                type="email"
                formControlName="regEmail"
                name="regEmail"
                autocomplete="off"
                placeholder="viewer1@example.com"
              />
            </div>

            <div>
              <label class="text-sm font-medium">New viewer password</label>
              <input
                class="mt-1 w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring"
                type="password"
                formControlName="regPassword"
                name="regPassword"
                autocomplete="new-password"
                placeholder="Password123!"
              />
              <p class="text-xs text-gray-500 mt-1">
                Tip: use <span class="font-mono">Password123!</span>
              </p>
            </div>

            <button
              class="w-full rounded-lg border py-2 font-medium disabled:opacity-50"
              type="submit"
              [disabled]="registerForm.invalid || registerLoading"
            >
              {{ registerLoading ? 'Creating...' : 'Register Viewer' }}
            </button>

            <p class="text-sm text-green-700" *ngIf="registerSuccess">{{ registerSuccess }}</p>
            <p class="text-sm text-red-600" *ngIf="registerError">{{ registerError }}</p>
          </form>
        </div>
      </div>
    </div>
  `,
})
export class LoginComponent {
  loginLoading = false;
  loginError = '';
  loginForm: FormGroup;

  registerLoading = false;
  registerError = '';
  registerSuccess = '';
  registerForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router,
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {
    this.loginForm = this.fb.group({
      loginEmail: ['admin@example.com', [Validators.required, Validators.email]],
      loginPassword: ['Password123!', [Validators.required]],
    });

    this.registerForm = this.fb.group({
      regEmail: ['viewer1@example.com', [Validators.required, Validators.email]],
      regPassword: ['Password123!', [Validators.required, Validators.minLength(8)]],
    });
  }

  async onLogin() {
    this.loginError = '';
    if (this.loginForm.invalid) return;

    const { loginEmail, loginPassword } = this.loginForm.getRawValue() as {
      loginEmail: string;
      loginPassword: string;
    };

    this.loginLoading = true;
    this.cdr.detectChanges();

    try {
      await this.auth.login({ email: loginEmail.trim(), password: loginPassword });
      await this.router.navigateByUrl('/tasks');
    } catch (e: any) {
      this.loginError = e?.error?.message ?? e?.message ?? 'Login failed';
    } finally {
      this.loginLoading = false;
      this.cdr.detectChanges();
    }
  }

  async onRegisterViewer() {
    this.registerError = '';
    this.registerSuccess = '';
    if (this.registerForm.invalid) return;

    const { regEmail, regPassword } = this.registerForm.getRawValue() as {
      regEmail: string;
      regPassword: string;
    };

    this.registerLoading = true;
    this.cdr.detectChanges();

    const url = `${environment.apiBaseUrl}/auth/register`;
    console.log('[register] url=', url, 'email=', regEmail.trim());

    try {
      await firstValueFrom(
        this.http.post(url, { email: regEmail.trim(), password: regPassword }).pipe(timeout(10000))
      );

      this.registerSuccess = 'Viewer registered! Now sign in with that account.';

      //  copy to login ONLY AFTER SUCCESS
      this.loginForm.patchValue({
        loginEmail: regEmail.trim(),
        loginPassword: regPassword,
      });

      // keep register fields as-is or reset; your choice:
      // this.registerForm.reset({ regEmail: 'viewer1@example.com', regPassword: 'Password123!' });
    } catch (e: any) {
      const msg = e?.error?.message ?? e?.message ?? 'Register failed';
      this.registerError = Array.isArray(msg) ? msg.join(', ') : String(msg);
      console.error('[register] error', e);
    } finally {
      this.registerLoading = false;
      this.cdr.detectChanges();
    }
  }
}
