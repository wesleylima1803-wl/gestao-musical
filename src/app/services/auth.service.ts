import { Injectable } from '@angular/core';
import { Observable, delay, map, of } from 'rxjs';
import { Usuario } from '../models/usuario.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly usuariosLista: Usuario[] = [
    {
      id: '1',
      nomeCompleto: 'Administrador',
      email: 'admin@admin.com',
      senha: '123',
      perfil: 'ADMINISTRADOR'
    },
    {
      id: '2',
      nomeCompleto: 'Usuário Comum',
      email: 'user@user.com',
      senha: '123',
      perfil: 'COMUM'
    }
  ];

  private usuarioAtual: Usuario | null = null;

  login(email: string, senha: string): Observable<Usuario> {
    return of(undefined).pipe(
      delay(500),
      map(() => {
        const usuario = this.usuariosLista.find(
          u => u.email.toLowerCase() === email.trim().toLowerCase() && u.senha === senha
        );

        if (!usuario) {
          throw new Error('Login inválido.');
        }

        this.usuarioAtual = usuario;
        return usuario;
      })
    );
  }

  logout(): void {
    this.usuarioAtual = null;
  }

  estaAutenticado(): boolean {
    return this.usuarioAtual !== null;
  }

  ehAdmin(): boolean {
    return this.usuarioAtual?.perfil === 'ADMINISTRADOR';
  }

  getUsuarioLogado(): Usuario | null {
    return this.usuarioAtual;
  }
}
