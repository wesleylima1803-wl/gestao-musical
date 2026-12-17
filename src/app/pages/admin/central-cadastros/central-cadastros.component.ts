import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Subject, finalize, takeUntil } from 'rxjs';

import { MatTabsModule } from '@angular/material/tabs';
import { MatProgressBar } from '@angular/material/progress-bar';

import { IBanda } from '../../../models/banda.model';
import { IAlbum } from '../../../models/album.model';
import { IMusica } from '../../../models/musica.model';
import { CatalogoBandaService } from '../../../services/catalogo-banda.service';
import { CatalogoAlbumService } from '../../../services/catalogo-album.service';
import { CatalogoMusicaService } from '../../../services/catalogo-musica.service';
import { NotificacaoService } from '../../../services/notificacao.service';

import { BandaFormComponent } from './banda-form/banda-form.component';
import { AlbumFormComponent } from './album-form/album-form.component';
import { MusicaFormComponent } from './musica-form/musica-form.component';

@Component({
  selector: 'app-central-cadastros',
  standalone: true,
  imports: [
    MatTabsModule,
    MatProgressBar,
    BandaFormComponent,
    AlbumFormComponent,
    MusicaFormComponent
  ],
  templateUrl: './central-cadastros.component.html',
  styleUrl: './central-cadastros.component.scss'
})
export class CentralCadastrosComponent implements OnInit, OnDestroy {
  private bandaService = inject(CatalogoBandaService);
  private albumService = inject(CatalogoAlbumService);
  private musicaService = inject(CatalogoMusicaService);
  private notificacao = inject(NotificacaoService);
  private route = inject(ActivatedRoute);
  private destroy$ = new Subject<void>();

  bandas: IBanda[] = [];
  albuns: IAlbum[] = [];
  musicas: IMusica[] = [];

  // Item que está sendo editado (null = modo cadastro). Entregue aos filhos via @Input.
  bandaEmEdicao: IBanda | null = null;
  albumEmEdicao: IAlbum | null = null;
  musicaEmEdicao: IMusica | null = null;

  carregando = false;
  abaAtual = 0;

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

  // PÚBLICOS: o template chama (salvo)="carregarBandas()" etc.
  carregarBandas() {
    this.bandaService
      .getAll()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: bandas => {
          this.bandas = bandas;
        },
        error: () => {
          this.carregando = false;
          this.notificacao.erro('Erro ao carregar bandas.');
        }
      });
  }

  carregarAlbuns() {
    this.albumService
      .getAll()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: albuns => {
          this.albuns = albuns;
        },
        error: () => {
          this.carregando = false;
          this.notificacao.erro('Erro ao carregar álbuns.');
        }
      });
  }

  carregarMusicas() {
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
          this.musicas = musicas;
          this.carregarEdicao();
        },
        error: () => this.notificacao.erro('Erro ao carregar músicas.')
      });
  }

  // Lê ?tipo=banda&id=1 da URL e decide qual filho recebe o item em edição
  private carregarEdicao() {
    const tipo = this.route.snapshot.queryParamMap.get('tipo');
    const id = this.route.snapshot.queryParamMap.get('id');

    if (!id) {
      return;
    }

    if (tipo === 'banda') {
      this.bandaEmEdicao = this.bandas.find(b => b.id === id) ?? null;
      if (this.bandaEmEdicao) {
        this.abaAtual = 0;
      }
    } else if (tipo === 'album') {
      this.albumEmEdicao = this.albuns.find(a => a.id === id) ?? null;
      if (this.albumEmEdicao) {
        this.abaAtual = 1;
      }
    } else if (tipo === 'musica') {
      this.musicaEmEdicao = this.musicas.find(m => m.id === id) ?? null;
      if (this.musicaEmEdicao) {
        this.abaAtual = 2;
      }
    }
  }
}
