import { Injectable } from '@angular/core';
import { Observable, delay, map, of } from 'rxjs';
import { IMusica } from '../models/musica.model';

@Injectable({ providedIn: 'root' })
export class CatalogoMusicaService {
  private musicas: IMusica[] = [
    {
      id: '1',
      albumId: '1',
      titulo: 'The Emptiness Machine',
      duracaoSegundos: 190,
      numeroFaixa: 1,
      explicito: false
    },
    {
      id: '2',
      albumId: '1',
      titulo: 'Heavy Is the Crown',
      duracaoSegundos: 167,
      numeroFaixa: 2,
      explicito: true
    },
    {
      id: '3',
      albumId: '2',
      titulo: 'The Emptiness Machine',
      duracaoSegundos: 190,
      numeroFaixa: 1,
      explicito: false
    },
    {
      id: '4',
      albumId: '3',
      titulo: "Don't Panic",
      duracaoSegundos: 137,
      numeroFaixa: 1,
      explicito: false
    },
    {
      id: '5',
      albumId: '3',
      titulo: 'Yellow',
      duracaoSegundos: 266,
      numeroFaixa: 2,
      explicito: false
    }
  ];

    { id: '4',
      albumId: '3',
      titulo: 'IMusica 4',
      duracaoSegundos: 413,
      numeroFaixa: 1,
      explicito: false
    },

    { id: '5',
      albumId: '3',
      titulo: 'IMusica 5',
      duracaoSegundos: 382,
      numeroFaixa: 2,
      explicito: true
    }
  ];

  private proximoId = 6;

  getAll(): Observable<IMusica[]> {
    return of([...this.musicas]).pipe(delay(500));
  }

  getPorId(id: string): IMusica | undefined {
    return this.musicas.find(m => m.id === id);
  }

  getPorAlbum(albumId: string): IMusica[] {
    return this.musicas.filter(m => m.albumId === albumId);
  }

  adicionar(musica: IMusica): Observable<void> {
    return of(undefined).pipe(
      delay(500),
      map(() => {
        musica.id = String(this.proximoId++);
        this.musicas.push(musica);
      })
    );
  }

  editar(musicaEditada: IMusica): Observable<void> {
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
