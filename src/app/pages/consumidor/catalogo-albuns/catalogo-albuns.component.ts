import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, finalize, takeUntil } from 'rxjs';

import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { IBanda } from '../../../models/banda.model';
import { IAlbum } from '../../../models/album.model';
import { IAlbumView } from '../../../models/album-view.model';
import { IMusica } from '../../../models/musica.model';
import { CatalogoBandaService } from '../../../services/catalogo-banda.service';
import { CatalogoAlbumService } from '../../../services/catalogo-album.service';
import { CatalogoMusicaService } from '../../../services/catalogo-musica.service';
import { DuracaoPipe } from '../../../shared/pipes/formatar-duracao.pipe';
import {MatProgressBar} from "@angular/material/progress-bar";

@Component({
  selector: 'app-catalogo-albuns',
  standalone: true,
  imports: [
    DuracaoPipe,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatProgressBar
  ],
  templateUrl: './catalogo-albuns.component.html',
  styleUrl: './catalogo-albuns.component.scss'
})
export class CatalogoAlbunsComponent implements OnInit, OnDestroy {
  private bandaService = inject(CatalogoBandaService);
  private albumService = inject(CatalogoAlbumService);
  private musicaService = inject(CatalogoMusicaService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private destroy$ = new Subject<void>();

  private bandas: IBanda[] = [];
  private listaAlbuns: IAlbum[] = [];
  private musicas: IMusica[] = [];

  albuns: IAlbumView[] = [];
  albumSelecionado: IAlbumView | null = null;
  carregando = false;

  ngOnInit() {
    this.carregando = true;

    this.carregarBandas();
    this.carregarAlbuns();
    this.carregarMusicas();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  carregarBandas() {
    this.bandaService
      .getAll()
      .pipe(takeUntil(this.destroy$))
      .subscribe(bandas => {
        this.bandas = bandas;
        this.viewAlbum();
      });
  }

  carregarAlbuns() {
    this.albumService
      .getAll()
      .pipe(takeUntil(this.destroy$))
      .subscribe(albuns => {
        this.listaAlbuns = albuns;
        this.viewAlbum();
      });
  }

  carregarMusicas() {
    this.musicaService
      .getAll()
      .pipe(
        finalize(() => (this.carregando = false)),
        takeUntil(this.destroy$)
      )
      .subscribe(musicas => {
        this.musicas = musicas;
        this.viewAlbum();
      });
  }

  private viewAlbum() {
    this.albuns = this.listaAlbuns.map(album => {
      const bandaDoAlbum = this.bandas.find(b => b.id === album.bandaId);
      const musicasDoAlbum = this.musicas
        .filter(m => m.albumId === album.id)
        .sort((a, b) => a.numeroFaixa - b.numeroFaixa);

      return {
        ...album,
        bandaNome: bandaDoAlbum?.nome ?? 'Banda não encontrada',
        musicas: musicasDoAlbum
      };
    });

    const albumId = this.route.snapshot.paramMap.get('albumId');
    this.albumSelecionado = albumId
      ? this.albuns.find(a => a.id === albumId) ?? null
      : null;
  }

  carregarAlbum(albumId: string) {
    this.router.navigate(['/consumidor/catalogo-albuns', albumId]);
  }

  getAlbums() {
    this.router.navigate(['/consumidor/catalogo-albuns']);
  }

  getBanda(bandaId: string) {
    this.router.navigate(['/consumidor/catalogo-bandas', bandaId]);
  }
}
