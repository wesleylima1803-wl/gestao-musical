import { Injectable } from '@angular/core';
import { Observable, delay, map, of } from 'rxjs';
import { Album } from '../models/album.model';

@Injectable({ providedIn: 'root' })
export class CatalogoAlbumService {
  private albuns: Album[] = [
    {
      id: '1',
      bandaId: '1',
      titulo: 'XYZ',
      anoLancamento: 2026,
      tipo: 'COMPLETO',
      imagemCapaUrl: ''
    },
    {
      id: '2',
      bandaId: '1',
      titulo: 'Single XYZ',
      anoLancamento: 2002,
      tipo: 'SINGLE',
      imagemCapaUrl: ''
    },
    {
      id: '3',
      bandaId: '2',
      titulo: 'PQR',
      anoLancamento: 1998,
      tipo: 'COMPLETO',
      imagemCapaUrl: ''
    }
  ];

  private proximoId = 4;

  getAll(): Observable<Album[]> {
    return of([...this.albuns]).pipe(delay(500));
  }

  getPorId(id: string): Album | undefined {
    return this.albuns.find(a => a.id === id);
  }

  getPorBanda(bandaId: string): Album[] {
    return this.albuns.filter(a => a.bandaId === bandaId);
  }

  adicionar(album: Album): Observable<void> {
    return of(undefined).pipe(
      delay(500),
      map(() => {
        album.id = String(this.proximoId++);
        this.albuns.unshift(album);
      })
    );
  }

  editar(albumEditado: Album): Observable<void> {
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
