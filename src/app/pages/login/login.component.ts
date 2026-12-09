import { Component, OnDestroy, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Subject, finalize, takeUntil } from 'rxjs';

import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { AuthService } from '../../services/auth.service';
import { NotificacaoService } from '../../services/notificacao.service';
import {ILogin} from "../../models/login.model";

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})

export class LoginComponent implements OnDestroy {
  private formBuilder = inject(FormBuilder).nonNullable;
  private authService = inject(AuthService);
  private notificacao = inject(NotificacaoService);
  private router = inject(Router);
  private destroy$ = new Subject<void>();

  carregando = false;

  form = this.formBuilder.group({
    email: ['', [Validators.required, Validators.email]],
    senha: ['', [Validators.required]]
  });

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  entrar(): void {
    if (this.carregando) {
      return;
    }

    if (this.form.invalid) {
      return;
    }

    this.carregando = true;

    const login: ILogin = {
      email: this.form.controls.email.value,
      senha: this.form.controls.senha.value
    }

    this.authService
      .login(login)
      .pipe(
        finalize(() => {
          this.carregando = false;
        }),
        takeUntil(this.destroy$)
      )
      .subscribe({
        next: usuario => {
          this.notificacao.sucesso(`Bem vindo(a), ${usuario.nomeCompleto}!`);

          if (usuario.perfil === 'ADMINISTRADOR') {
            this.router.navigate(['/admin/painel-recentes']);
          } else {
            this.router.navigate(['/consumidor/catalogo-bandas']);
          }
        },
        error: erro => {
          this.notificacao.erro(erro?.message || 'Login inválido.');
        }
      });
  }
}
