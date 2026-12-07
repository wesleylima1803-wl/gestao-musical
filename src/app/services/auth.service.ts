import { Injectable } from '@angular/core';
import { Observable, delay, map, of } from 'rxjs';
import { IUsuario } from '../models/usuario.model';
import {ILogin} from "../models/login.model";

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly usuariosLista: IUsuario[] = [
    {
      id: '1',
      nomeCompleto: 'José',
      email: 'admin@admin.com',
      senha: '123',
      perfil: 'ADMINISTRADOR'
    },
    {
      id: '2',
      nomeCompleto: 'Consumidor',
      email: 'user@user.com',
      senha: '123',
      perfil: 'COMUM'
    }
  ];

  private usuarioAtual: IUsuario | null = null;

  login(login:ILogin): Observable<IUsuario> {
    return of(undefined).pipe(
      delay(500),
      map(() => {
        const usuario = this.usuariosLista.find(
          u => u.email.toLowerCase() === login.email.trim().toLowerCase() && u.senha === login.senha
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

  getUsuarioLogado(): IUsuario | null {
    return this.usuarioAtual;
  }
}
