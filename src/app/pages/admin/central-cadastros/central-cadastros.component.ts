import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, finalize, takeUntil } from 'rxjs';

import { MatTabsModule } from '@angular/material/tabs';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatButtonModule } from '@angular/material/button';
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
  selector: 'app-central-cadastros',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatTabsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatCheckboxModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatProgressBar
  ],
  templateUrl: './central-cadastros.component.html',
  styleUrl: './central-cadastros.component.scss'
})
export class CentralCadastrosComponent implements OnInit, OnDestroy {
  private formBuilder = inject(FormBuilder).nonNullable;
  private bandaService = inject(CatalogoBandaService);
  private albumService = inject(CatalogoAlbumService);
  private musicaService = inject(CatalogoMusicaService);
  private notificacao = inject(NotificacaoService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private destroy$ = new Subject<void>();

  bandas: IBanda[] = [];
  albuns: IAlbum[] = [];
  musicas: IMusica[] = [];
  albunsDaBandaSelecionada: IAlbum[] = [];

  carregando = false;
  salvando = false;
  abaAtual = 0;

  idBandaEdit: string | null = null;
  idAlbumEdit: string | null = null;
  idMusicaEdit: string | null = null;

  bandaForm = this.formBuilder.group({
    nome: ['', Validators.required],
    generoMusical: ['', Validators.required],
    anoFormacao: [new Date().getFullYear(), [Validators.required, Validators.min(1900)]],
    paisOrigem: ['', Validators.required],
    imagemPromocionalUrl: ['', Validators.required],
    biografia: ['', Validators.required]
  });

  albumForm = this.formBuilder.group({
    bandaId: ['', Validators.required],
    titulo: ['', Validators.required],
    anoLancamento: [new Date().getFullYear(), [Validators.required, Validators.min(1900)]],
    tipo: ['COMPLETO' as 'COMPLETO' | 'SINGLE', Validators.required],
    imagemCapaUrl: ['', Validators.required]
  });

  musicaForm = this.formBuilder.group({
    bandaId: ['', Validators.required],
    albumId: [{ value: '', disabled: true }, Validators.required],
    titulo: ['', Validators.required],
    numeroFaixa: [1, [Validators.required, Validators.min(1)]],
    duracaoSegundos: [180, [Validators.required, Validators.min(1)]],
    explicito: [false]
  });

  ngOnInit() {
    this.carregando = true;

    this.carregarCadastrosBanda();
    this.carregarCadastrosAlbuns();
    this.carregarCadastrosMusicas();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private carregarCadastrosBanda() {
    this.bandaService
      .getAll()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: bandas => {
          this.bandas = bandas;
          this.carregarCadastrosAlbuns();
          this.carregarCadastrosMusicas();
        },
        error: () => {
          this.carregando = false;
          this.notificacao.erro('Erro ao carregar bandas.');
        }
      });
  }

  private carregarCadastrosAlbuns() {
    this.albumService
      .getAll()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: albuns => {
          this.albuns = albuns;
          this.carregarCadastrosMusicas();
        },
        error: () => {
          this.carregando = false;
          this.notificacao.erro('Erro ao carregar álbuns.');
        }
      });
  }

  private carregarCadastrosMusicas() {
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

  private carregarEdicao() {
    const tipo = this.route.snapshot.queryParamMap.get('tipo');
    const id = this.route.snapshot.queryParamMap.get('id');

    if (tipo === 'banda' && id) {
      this.carregarBandaParaEdicao(id);
    } else if (tipo === 'album' && id) {
      this.carregarAlbumParaEdicao(id);
    } else if (tipo === 'musica' && id) {
      this.carregarMusicaParaEdicao(id);
    }
  }

  aoSelecionarBandaNaMusica(bandaId: string) {
    this.albunsDaBandaSelecionada = this.albuns.filter(a => a.bandaId === bandaId);

    this.musicaForm.controls.albumId.setValue('');

    if (this.albunsDaBandaSelecionada.length > 0) {
      this.musicaForm.controls.albumId.enable();
    } else {
      this.musicaForm.controls.albumId.disable();
    }
  }

  private carregarBandaParaEdicao(id: string) {
    const banda = this.bandas.find(b => b.id === id);
    if (!banda) {
      return;
    }

    this.abaAtual = 0;
    this.idBandaEdit = banda.id;
    this.bandaForm.patchValue({
      nome: banda.nome,
      generoMusical: banda.generoMusical,
      anoFormacao: banda.anoFormacao,
      paisOrigem: banda.paisOrigem,
      imagemPromocionalUrl: banda.imagemPromocionalUrl,
      biografia: banda.biografia
    });
  }

  private carregarAlbumParaEdicao(id: string) {
    const album = this.albuns.find(a => a.id === id);
    if (!album) {
      return;
    }

    this.abaAtual = 1;
    this.idAlbumEdit = album.id;
    this.albumForm.patchValue({
      bandaId: album.bandaId,
      titulo: album.titulo,
      anoLancamento: album.anoLancamento,
      tipo: album.tipo as 'COMPLETO' | 'SINGLE',
      imagemCapaUrl: album.imagemCapaUrl
    });
    this.albumForm.controls.bandaId.disable();
  }

  private carregarMusicaParaEdicao(id: string) {
    const musica = this.musicas.find(m => m.id === id);
    if (!musica) {
      return;
    }

    this.abaAtual = 2;
    this.idMusicaEdit = musica.id;

    const albumDaMusica = this.albuns.find(a => a.id === musica.albumId);
    const bandaId = albumDaMusica?.bandaId ?? '';

    if (bandaId) {
      this.aoSelecionarBandaNaMusica(bandaId);
    }

    this.musicaForm.patchValue({
      bandaId,
      albumId: musica.albumId,
      titulo: musica.titulo,
      numeroFaixa: musica.numeroFaixa,
      duracaoSegundos: musica.duracaoSegundos,
      explicito: musica.explicito
    });

    this.musicaForm.controls.bandaId.disable();
    this.musicaForm.controls.albumId.disable();
  }

  salvarBanda() {
    if (this.bandaForm.invalid || this.salvando) {
      return;
    }

    this.salvando = true;
    const dados = this.bandaForm.getRawValue();
    const banda: IBanda = {
      id: this.idBandaEdit ?? '',
      ...dados
    };

    const salvar$ = this.idBandaEdit ? this.bandaService.editar(banda) : this.bandaService.adicionar(banda);

    salvar$
      .pipe(
        finalize(() => {
          this.salvando = false;
        }),
        takeUntil(this.destroy$)
      )
      .subscribe({
        next: () => {
          if (this.idBandaEdit) {
            this.notificacao.sucesso('Banda editada com sucesso!');
            this.router.navigate(['/admin/catalogo-geral']);
          } else {
            this.notificacao.sucesso('Banda cadastrada com sucesso!');
            this.bandaForm.reset({ anoFormacao: new Date().getFullYear() });
            this.carregarCadastrosBanda();
          }
        },
        error: () => this.notificacao.erro('Erro ao salvar banda.')
      });
  }

  salvarAlbum() {
    if (this.albumForm.invalid || this.carregando) {
      return;
    }

    this.carregando = true;
    const dados = this.albumForm.getRawValue();
    const album: IAlbum = {
      id: this.idAlbumEdit ?? '',
      ...dados
    };

    const salvar$ = this.idAlbumEdit
      ? this.albumService.editar(album)
      : this.albumService.adicionar(album);

    salvar$
      .pipe(
        finalize(() => {
          this.carregando = false;
        }),
        takeUntil(this.destroy$)
      )
      .subscribe({
        next: () => {
          if (this.idAlbumEdit) {
            this.notificacao.sucesso('Álbum atualizado com sucesso!');
            this.router.navigate(['/admin/painel-recentes']);
          } else {
            this.notificacao.sucesso('Álbum cadastrado com sucesso!');
            this.albumForm.reset({ anoLancamento: new Date().getFullYear(), tipo: 'COMPLETO' });
            this.carregarCadastrosAlbuns();
          }
        },
        error: () => this.notificacao.erro('Erro ao salvar álbum.')
      });
  }

  salvarMusica() {
    if (this.musicaForm.invalid || this.carregando) {
      return;
    }

    this.carregando = true;
    const dados = this.musicaForm.getRawValue();
    const musica: IMusica = {
      id: this.idMusicaEdit ?? '',
      albumId: dados.albumId,
      titulo: dados.titulo,
      numeroFaixa: dados.numeroFaixa,
      duracaoSegundos: dados.duracaoSegundos,
      explicito: dados.explicito
    };

    const salvar$ = this.idMusicaEdit
      ? this.musicaService.editar(musica)
      : this.musicaService.adicionar(musica);

    salvar$
      .pipe(
        finalize(() => {
          this.carregando = false;
        }),
        takeUntil(this.destroy$)
      )
      .subscribe({
        next: () => {
          if (this.idMusicaEdit) {
            this.notificacao.sucesso('Música atualizada com sucesso!');
            this.router.navigate(['/admin/catalogo-geral']);
          } else {
            this.notificacao.sucesso('Música cadastrada com sucesso!');
            this.musicaForm.reset({ numeroFaixa: 1, duracaoSegundos: 180, explicito: false });
            this.albunsDaBandaSelecionada = [];
            this.musicaForm.controls.albumId.disable();
            this.carregarCadastrosMusicas();
          }
        },
        error: () => this.notificacao.erro('Erro ao salvar música.')
      });
  }

  cancelarEdicao() {
    this.router.navigate(['/admin/painel-recentes']);
  }
}
