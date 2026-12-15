import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Subject, finalize, takeUntil } from 'rxjs';

import { MatTabsModule } from '@angular/material/tabs';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { IBanda } from '../../../models/banda.model';
import { IAlbum } from '../../../models/album.model';
import { IMusica } from '../../../models/musica.model';

import { CatalogoBandaService } from '../../../services/catalogo-banda.service';
import { CatalogoAlbumService } from '../../../services/catalogo-album.service';
import { CatalogoMusicaService } from '../../../services/catalogo-musica.service';
import { NotificacaoService } from '../../../services/notificacao.service';
import { AuthService } from '../../../services/auth.service';
import { DeleteConfirmacaoComponent } from '../../../shared/components/delete-confirmacao/delete-confirmacao.component';
import { DuracaoPipe } from '../../../shared/pipes/formatar-duracao.pipe';
import {MatProgressBar} from "@angular/material/progress-bar";

@Component({
  selector: 'app-catalogo-geral',
  standalone: true,
  imports: [
    MatTabsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatDialogModule,
    MatProgressSpinnerModule,
    DuracaoPipe,
    MatProgressBar
  ],
  templateUrl: './catalogo-geral.component.html',
  styleUrl: './catalogo-geral.component.scss'
})
export class CatalogoGeralComponent implements OnInit, OnDestroy {
  private bandaService = inject(CatalogoBandaService);
  private albumService = inject(CatalogoAlbumService);
  private musicaService = inject(CatalogoMusicaService);
  private notificacao = inject(NotificacaoService);
  private router = inject(Router);
  private dialog = inject(MatDialog);
  private authService = inject(AuthService);
  private destroy$ = new Subject<void>();

  bandas: IBanda[] = [];
  albuns: IAlbum[] = [];
  musicas: IMusica[] = [];
  carregando = false;

  ngOnInit() {
    this.carregando = true;

    this.carregarBandas();
    this.carregarAlbuns();
    this.carregarMusicas()
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  carregarBandas(){
    this.bandaService
      .getAll()
      .pipe(
        finalize(() => (this.carregando = false)),
        takeUntil(this.destroy$)
      )
      .subscribe(bandas => {
        this.bandas = bandas;
      });
  }

  carregarAlbuns(){
    this.albumService
      .getAll()
      .pipe(takeUntil(this.destroy$))
      .subscribe(albuns => {
        this.albuns = albuns;
      });
  }

  carregarMusicas() {
    this.musicaService
      .getAll()
      .pipe(takeUntil(this.destroy$))
      .subscribe(musicas => {
        this.musicas = musicas;
      });
  }

  ehAdmin(): boolean {
    return this.authService.ehAdmin();
  }

  getBandaNome(bandaId: string): string {
    return this.bandaService.getPorId(bandaId)?.nome ?? '';
  }

  getTituloAlbum(albumId: string): string {
    return this.albumService.getPorId(albumId)?.titulo ?? '';
  }

  getNomeDaBandaporAlbum(albumId: string): string {
    const album = this.albumService.getPorId(albumId);
    if (!album)
      return '';
    return this.bandaService.getPorId(album.bandaId)?.nome ?? '';
  }

  getQuantidadeAlbuns(bandaId: string): number {
    return this.albumService.getPorBanda(bandaId).length;
  }

  getQuantidadeMusicas(albumId: string): number {
    return this.musicaService.getPorAlbum(albumId).length;
  }

  editarBanda(bandaId: string) {
    if (!this.ehAdmin() || !bandaId)
      return;
    this.router.navigate(['/admin/central-cadastros'], {
      queryParams: { tipo: 'banda', id: bandaId }
    });
  }

  editarAlbum(albumId: string) {
    if (!this.ehAdmin() || !albumId)
      return;
    this.router.navigate(['/admin/central-cadastros'], {
      queryParams: { tipo: 'album', id: albumId }
    });
  }

  editarMusica(musicaId: string) {
    if (!this.ehAdmin() || !musicaId)
      return;
    this.router.navigate(['/admin/central-cadastros'], {
      queryParams: { tipo: 'musica', id: musicaId }
    });
  }

  excluirBanda(banda: IBanda) {
    if (!this.ehAdmin())
      return;

    const dialogRef = this.dialog.open(DeleteConfirmacaoComponent, {
      width: '600px',
      data: {
        titulo: 'Excluir Banda',
        mensagem: `Deseja excluir a banda ${banda.nome} e todos os seus álbuns/músicas?`
      }
    });

    dialogRef
      .afterClosed()
      .pipe(takeUntil(this.destroy$))
      .subscribe(exclusaoConfirmada => {
        if (!exclusaoConfirmada)
          return;

        const albunsDaBanda = this.albumService.getPorBanda(banda.id);
        albunsDaBanda.forEach(album => this.musicaService.excluirPorAlbum(album.id));
        this.albumService.excluirPorBanda(banda.id);

        this.bandaService
          .excluir(banda.id)
          .pipe(takeUntil(this.destroy$))
          .subscribe(() => {
            this.carregarBandas();
            this.carregarAlbuns();
            this.carregarMusicas();
            this.notificacao.sucesso('Banda excluída com sucesso!');
          });
      });
  }

  excluirAlbum(album: IAlbum) {
    if (!this.ehAdmin())
      return;

    const dialogRef = this.dialog.open(DeleteConfirmacaoComponent, {
      width: '500px',
      data: {
        titulo: 'Excluir',
        mensagem: `Deseja excluir o álbum "${album.titulo}" e todas as suas músicas?`
      }
    });

    dialogRef
      .afterClosed()
      .pipe(takeUntil(this.destroy$))
      .subscribe(exclusaoConfirmada => {
        if (!exclusaoConfirmada)
          return;

        this.musicaService.excluirPorAlbum(album.id);

        this.albumService
          .excluir(album.id)
          .pipe(takeUntil(this.destroy$))
          .subscribe(() => {
            this.carregarAlbuns();
            this.carregarMusicas();
            this.notificacao.sucesso('Álbum excluído com sucesso!');
          });
      });
  }

  excluirMusica(musica: IMusica) {
    if (!this.ehAdmin())
      return;

    const dialogRef = this.dialog.open(DeleteConfirmacaoComponent, {
      width: '600px',
      data: {
        titulo: 'Excluir Música',
        mensagem: `Deseja excluir a música "${musica.titulo}"?`
      }
    });

    dialogRef
      .afterClosed()
      .pipe(takeUntil(this.destroy$))
      .subscribe(exclusaoConfirmada => {
        if (!exclusaoConfirmada) return;

        this.musicaService
          .excluir(musica.id)
          .pipe(takeUntil(this.destroy$))
          .subscribe(() => {
            this.carregarMusicas();
            this.notificacao.sucesso('Música excluída com sucesso!');
          });
      });
  }
}
