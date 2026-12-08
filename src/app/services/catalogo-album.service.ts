import { Injectable } from '@angular/core';
import { Observable, delay, map, of } from 'rxjs';
import { IAlbum } from '../models/album.model';

@Injectable({ providedIn: 'root' })
export class CatalogoAlbumService {
  private albuns: IAlbum[] = [
    {
      id: '1',
      bandaId: '1',
      titulo: 'From Zero',
      anoLancamento: 2024,
      tipo: 'COMPLETO',
      imagemCapaUrl: 'https://upload.wikimedia.org/wikipedia/pt/9/97/Linkin_Park_-_From_Zero.jpg'
    },
    {
      id: '2',
      bandaId: '1',
      titulo: 'The Emptiness Machine',
      anoLancamento: 2024,
      tipo: 'SINGLE',
      imagemCapaUrl: 'https://upload.wikimedia.org/wikipedia/pt/9/97/Linkin_Park_-_From_Zero.jpg'
    },
    {
      id: '3',
      bandaId: '2',
      titulo: 'Parachutes',
      anoLancamento: 2000,
      tipo: 'COMPLETO',
      imagemCapaUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcReufSRtYBsC27_KeyNuSMgyLKXoamrIUqPuov680-hoA&s=10'
    }
  ];

  private proximoId = 4;

  getAll(): Observable<IAlbum[]> {
    return of([...this.albuns]).pipe(delay(500));
  }

  getPorId(id: string): IAlbum | undefined {
    return this.albuns.find(a => a.id === id);
  }

  getPorBanda(bandaId: string): IAlbum[] {
    return this.albuns.filter(a => a.bandaId === bandaId);
  }

  adicionar(album: IAlbum): Observable<void> {
    return of(undefined).pipe(
      delay(500),
      map(() => {
        album.id = String(this.proximoId++);
        this.albuns.unshift(album);
      })
    );
  }

  editar(albumEditado: IAlbum): Observable<void> {
    return of(undefined).pipe(
      delay(500),
      map(() => {
        const album = this.albuns.find(a => a.id === albumEditado.id);
        if (!album)
          return;

        album.bandaId = albumEditado.bandaId;
        album.titulo = albumEditado.titulo;
        album.anoLancamento = albumEditado.anoLancamento;
        album.tipo = albumEditado.tipo;
        album.imagemCapaUrl = albumEditado.imagemCapaUrl;
      })
    );
  }

  excluir(id: string): Observable<void> {
    return of(undefined).pipe(
      delay(500),
      map(() => {
        this.albuns = this.albuns.filter(a => a.id !== id);
      })
    );
  }

  excluirPorBanda(bandaId: string): void {
    this.albuns = this.albuns.filter(a => a.bandaId !== bandaId);
  }
}
