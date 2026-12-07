import { Injectable } from '@angular/core';
import { Observable, delay, map, of } from 'rxjs';
import { IBanda } from '../models/banda.model';

@Injectable({ providedIn: 'root' })
export class CatalogoBandaService {
  private bandas: IBanda[] = [
    {
      id: '1',
      nome: 'IBanda 1',
      generoMusical: 'Rock',
      anoFormacao: 2000,
      paisOrigem: 'Brasil',
      biografia: 'Uma das bandas mais influentes do rock.',
      imagemPromocionalUrl: ''
    },
    {
      id: '2',
      nome: 'IBanda 2',
      generoMusical: 'Pop',
      anoFormacao: 1996,
      paisOrigem: 'Reino Unido',
      biografia: 'IBanda britânica famosa por suas composições filosóficas.',
      imagemPromocionalUrl: ''
    }
  ];

  private proximoId = 3;

  getAll(): Observable<IBanda[]> {
    return of([...this.bandas]).pipe(delay(500));
  }

  getPorId(id: string): IBanda | undefined {
    return this.bandas.find(b => b.id === id);
  }

  adicionar(banda: IBanda): Observable<void> {
    return of(undefined).pipe(
      delay(500),
      map(() => {
        banda.id = String(this.proximoId++);
        this.bandas.unshift(banda);
      })
    );
  }

  editar(bandaEditada: IBanda): Observable<void> {
    return of(undefined).pipe(
      delay(500),
      map(() => {
        const banda = this.bandas.find(b => b.id === bandaEditada.id);
        if (!banda)
          return;

        banda.nome = bandaEditada.nome;
        banda.generoMusical = bandaEditada.generoMusical;
        banda.anoFormacao = bandaEditada.anoFormacao;
        banda.paisOrigem = bandaEditada.paisOrigem;
        banda.biografia = bandaEditada.biografia;
        banda.imagemPromocionalUrl = bandaEditada.imagemPromocionalUrl;
      })
    );
  }

  excluir(id: string): Observable<void> {
    return of(undefined).pipe(
      delay(500),
      map(() => {
        this.bandas = this.bandas.filter(b => b.id !== id);
      })
    );
  }
}
