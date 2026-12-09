import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, finalize, takeUntil } from 'rxjs';

import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { IBandaView } from '../../../models/banda-view.model';
import { IBanda } from '../../../models/banda.model';
import { IAlbum } from '../../../models/album.model';
import { IMusica } from '../../../models/musica.model';
import { CatalogoBandaService } from '../../../services/catalogo-banda.service';
import { CatalogoAlbumService } from '../../../services/catalogo-album.service';
import { CatalogoMusicaService } from '../../../services/catalogo-musica.service';

@Component({
  selector: 'app-catalogo-bandas',
  standalone: true,
  imports: [
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './catalogo-bandas.component.html',
  styleUrl: './catalogo-bandas.component.scss'
})
export class CatalogoBandasComponent implements OnInit, OnDestroy {
  private bandaService = inject(CatalogoBandaService);
  private albumService = inject(CatalogoAlbumService);
  private musicaService = inject(CatalogoMusicaService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private destroy$ = new Subject<void>();

  private listaBandas: IBanda[] = [];
  private albuns: IAlbum[] = [];
  private musicas: IMusica[] = [];

  bandas: IBandaView[] = [];
  bandaSelecionada: IBandaView | null = null;
  carregando = false;

  ngOnInit(): void {
    this.carregando = true;
    this.carregarBandas();
    this.carregarAlbuns();
    this.carregarMusicas();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  carregarBandas(): void {
    this.bandaService
      .getAll()
      .pipe(takeUntil(this.destroy$))
      .subscribe(bandas => {
        this.listaBandas = bandas;
        this.viewBandas();
      });
  }

  carregarAlbuns(): void {
    this.albumService
      .getAll()
      .pipe(takeUntil(this.destroy$))
      .subscribe(albuns => {
        this.albuns = albuns;
        this.viewBandas();
      });
  }

  carregarMusicas(): void {
    this.musicaService
      .getAll()
      .pipe(
        finalize(() => (this.carregando = false)),
        takeUntil(this.destroy$)
      )
      .subscribe(musicas => {
        this.musicas = musicas;
        this.viewBandas();
      });
  }

  private viewBandas(): void {
    this.bandas = this.listaBandas.map(banda => {
      const albunsDaBanda = this.albuns.filter(a => a.bandaId === banda.id);
      const idsAlbuns = new Set(albunsDaBanda.map(a => a.id));
      const musicasDaBanda = this.musicas.filter(m => idsAlbuns.has(m.albumId));

      return {
        ...banda,
        bandaNome: banda.nome,
        albuns: albunsDaBanda,
        musicas: musicasDaBanda
      };
    });

    const bandaId = this.route.snapshot.paramMap.get('bandaId');
    this.bandaSelecionada = bandaId
      ? this.bandas.find(b => b.id === bandaId) ?? null
      : null;
  }

  carregarBanda(bandaId: string): void {
    this.router.navigate(['/consumidor/catalogo-bandas', bandaId]);
  }

  getBandas(): void {
    this.router.navigate(['/consumidor/catalogo-bandas']);
  }

  getAlbum(albumId: string): void {
    this.router.navigate(['/consumidor/catalogo-albuns', albumId]);
  }
}
