import { Injectable } from '@angular/core';
import { Observable, delay, map, of } from 'rxjs';
import { IBanda } from '../models/banda.model';

@Injectable({ providedIn: 'root' })
export class CatalogoBandaService {
  private bandas: IBanda[] = [
    {
      id: '1',
      nome: 'Linkin Park',
      generoMusical: 'Rock Alternativo / Nu Metal',
      anoFormacao: 1996,
      paisOrigem: 'Estados Unidos',
      biografia: 'Banda norte-americana conhecida por mesclar rock alternativo, eletrônico, rap e metal.',
      imagemPromocionalUrl: 'https://cdn.prod.website-files.com/66e1e7e2979a571dc056efb6/689a4e136d1caf664d789b9d_cut-the-bridge-live.jpg'
    },
    {
      id: '2',
      nome: 'Coldplay',
      generoMusical: 'Pop Rock / Alternativo',
      anoFormacao: 1996,
      paisOrigem: 'Reino Unido',
      biografia: 'Banda britânica formada em Londres, famosa por melodias ao piano e refrães de estádio.',
      imagemPromocionalUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d5/Coldplay_Glasto24_290624_%2826%29_%2853836754632%29_%28cropped%29.jpg/1280px-Coldplay_Glasto24_290624_%2826%29_%2853836754632%29_%28cropped%29.jpg'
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
