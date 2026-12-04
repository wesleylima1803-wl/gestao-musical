import { Injectable } from '@angular/core';
import { Observable, delay, map, of } from 'rxjs';
import { Musica } from '../models/musica.model';

@Injectable({ providedIn: 'root' })
export class CatalogoMusicaService {
  private musicas: Musica[] = [
    { id: '1',
      albumId: '1',
      titulo: 'FGH',
      duracaoSegundos: 125,
      numeroFaixa: 1,
      explicito: false
    },

    { id: '2',
      albumId: '1',
      titulo: 'HIJ',
      duracaoSegundos: 218,
      numeroFaixa: 2,
      explicito: true
    },

    { id: '3',
      albumId: '2',
      titulo: 'KLM',
      duracaoSegundos: 651,
      numeroFaixa: 1,
      explicito: true
    },

    { id: '4',
      albumId: '3',
      titulo: '123456',
      duracaoSegundos: 413,
      numeroFaixa: 1,
      explicito: false
    },

    { id: '5',
      albumId: '3',
      titulo: '789',
      duracaoSegundos: 382,
      numeroFaixa: 2,
      explicito: true
    }
  ];

  private proximoId = 6;

  getAll(): Observable<Musica[]> {
    return of([...this.musicas]).pipe(delay(500));
  }

  getPorId(id: string): Musica | undefined {
    return this.musicas.find(m => m.id === id);
  }

  getPorAlbum(albumId: string): Musica[] {
    return this.musicas.filter(m => m.albumId === albumId);
  }

  adicionar(musica: Musica): Observable<void> {
    return of(undefined).pipe(
      delay(500),
      map(() => {
        musica.id = String(this.proximoId++);
        this.musicas.push(musica);
      })
    );
  }

  editar(musicaEditada: Musica): Observable<void> {
    return of(undefined).pipe(
      delay(500),
      map(() => {
        const musica = this.musicas.find(m => m.id === musicaEditada.id);
        if (!musica) return;

        musica.albumId = musicaEditada.albumId;
        musica.titulo = musicaEditada.titulo;
        musica.duracaoSegundos = musicaEditada.duracaoSegundos;
        musica.numeroFaixa = musicaEditada.numeroFaixa;
        musica.explicito = musicaEditada.explicito;
      })
    );
  }

  excluir(id: string): Observable<void> {
    return of(undefined).pipe(
      delay(500),
      map(() => {
        this.musicas = this.musicas.filter(m => m.id !== id);
      })
    );
  }

  excluirPorAlbum(albumId: string): void {
    this.musicas = this.musicas.filter(m => m.albumId !== albumId);
  }
}
