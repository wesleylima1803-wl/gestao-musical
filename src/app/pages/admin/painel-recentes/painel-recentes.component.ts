import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Subject, finalize, takeUntil } from 'rxjs';

import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { IBanda } from '../../../models/banda.model';
import { IAlbum } from '../../../models/album.model';
import { IMusica } from '../../../models/musica.model';
import { CatalogoBandaService } from '../../../services/catalogo-banda.service';
import { CatalogoAlbumService } from '../../../services/catalogo-album.service';
import { CatalogoMusicaService } from '../../../services/catalogo-musica.service';
import { NotificacaoService } from '../../../services/notificacao.service';
import {MatProgressBar} from "@angular/material/progress-bar";

@Component({
  selector: 'app-painel-recentes',
  standalone: true,
  imports: [
    MatCardModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatProgressBar
  ],
  templateUrl: './painel-recentes.component.html',
  styleUrl: './painel-recentes.component.scss'
})
export class PainelRecentesComponent implements OnInit, OnDestroy {
  private bandaService = inject(CatalogoBandaService);
  private albumService = inject(CatalogoAlbumService);
  private musicaService = inject(CatalogoMusicaService);
  private notificacao = inject(NotificacaoService);
  private router = inject(Router);
  private destroy$ = new Subject<void>();

  private readonly qtdRecentes = 3;
  private bandas: IBanda[] = [];
  private albuns: IAlbum[] = [];
  bandasRecentes: IBanda[] = [];
  albunsRecentes: IAlbum[] = [];
  musicasRecentes: IMusica[] = [];
  carregando = false;

  ngOnInit() {
    this.carregarPainelRecentes();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private carregarPainelRecentes() {
    this.carregando = true;

    this.carregarBandasRecentes();
    this.carregarAlbunsRecentes();
    this.carregarMusicasRecentes();
  }

  private carregarBandasRecentes() {
    this.bandaService
      .getAll()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: bandas => {
          this.bandas = bandas;
          this.bandasRecentes = bandas.slice(0, this.qtdRecentes);
          this.carregarAlbunsRecentes();
          this.carregarMusicasRecentes()
        },
        error: () => {
          this.carregando = false;
          this.notificacao.erro('Erro ao carregar as últimas Bandas.');
        }
      });
  }

  private carregarAlbunsRecentes() {
    this.albumService
      .getAll()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: albuns => {
          this.albuns = albuns;
          this.albunsRecentes = albuns.slice(0, this.qtdRecentes).map(album => ({
            ...album,
            banda: this.bandas.find(b => b.id === album.bandaId)
          }));
        },
        error: () => {
          this.carregando = false;
          this.notificacao.erro('Erro ao carregar os álbuns recentes.');
        }
      });
  }

  private carregarMusicasRecentes() {
    this.musicaService
      .getAll()
      .pipe(
        finalize(() => {
          this.carregando = false;
        }),
        takeUntil(this.destroy$)
      )
      .subscribe({
        next: musicas => {
          this.musicasRecentes = [...musicas]
            .sort((a, b) => Number(b.id) - Number(a.id))
            .slice(0, this.qtdRecentes)
            .map(musica => {
              const album = this.albuns.find(a => a.id === musica.albumId);
              const banda = album
                ? this.bandas.find(b => b.id === album.bandaId)
                : undefined;
              return {
                ...musica,
                album,
                banda
              };
            });
        },
        error: () => this.notificacao.erro('Erro ao carregar as músicas recentes.')
      });
  }

  editarItem(tipo: 'banda' | 'album' | 'musica', id: string) {
    this.router.navigate(['/admin/central-cadastros'], {
      queryParams: { tipo, id }
    });
  }
}
