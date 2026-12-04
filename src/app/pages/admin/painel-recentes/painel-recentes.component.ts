import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Subject, finalize, takeUntil } from 'rxjs';

import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { Banda } from '../../../models/banda.model';
import { Album } from '../../../models/album.model';
import { Musica } from '../../../models/musica.model';
import { CatalogoBandaService } from '../../../services/catalogo-banda.service';
import { CatalogoAlbumService } from '../../../services/catalogo-album.service';
import { CatalogoMusicaService } from '../../../services/catalogo-musica.service';
import { NotificacaoService } from '../../../services/notificacao.service';

@Component({
  selector: 'app-painel-recentes',
  standalone: true,
  imports: [
    MatCardModule,
    MatIconModule,
    MatProgressSpinnerModule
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

  bandasRecentes: Banda[] = [];
  albunsRecentes: Album[] = [];
  musicasRecentes: Musica[] = [];
  carregando = false;

  ngOnInit(): void {
    this.carregarPainelRecentes();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private carregarPainelRecentes(): void {
    this.carregando = true;

    this.bandaService
      .getAll()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: bandas => {
          this.bandasRecentes = bandas.slice(0, this.qtdRecentes);
          this.carregarAlbunsEMusicas();
        },
        error: () => {
          this.carregando = false;
          this.notificacao.erro('Erro ao carregar as últimas Bandas.');
        }
      });
  }

  private carregarAlbunsEMusicas(): void {
    this.albumService
      .getAll()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: albuns => {
          this.albunsRecentes = albuns.slice(0, this.qtdRecentes);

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
                  .slice(0, this.qtdRecentes);
              },
              error: () => this.notificacao.erro('Erro ao carregar as últimas músicas.')
            });
        },
        error: () => {
          this.carregando = false;
          this.notificacao.erro('Erro ao carregar os últimos álbuns.');
        }
      });
  }

  editarItem(tipo: 'banda' | 'album' | 'musica', id: string): void {
    this.router.navigate(['/admin/central-cadastros'], {
      queryParams: { tipo, id }
    });
  }
}
