import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Subject, finalize, takeUntil } from 'rxjs';

import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatProgressBar } from '@angular/material/progress-bar';

import { IBanda } from '../../../../models/banda.model';
import { IAlbum } from '../../../../models/album.model';
import { IMusica } from '../../../../models/musica.model';
import { CatalogoMusicaService } from '../../../../services/catalogo-musica.service';
import { NotificacaoService } from '../../../../services/notificacao.service';

@Component({
  selector: 'app-musica-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatCheckboxModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatProgressBar
  ],
  templateUrl: './musica-form.component.html',
  styleUrl: './musica-form.component.scss'
})
export class MusicaFormComponent implements OnInit, OnDestroy {
  private formBuilder = inject(FormBuilder).nonNullable;
  private musicaService = inject(CatalogoMusicaService);
  private notificacao = inject(NotificacaoService);
  private router = inject(Router);
  private destroy$ = new Subject<void>();

  @Input() musica: IMusica | null = null;     // entra: música em edição (ou null = cadastro)
  @Input() bandas: IBanda[] = [];             // entra: select de bandas
  @Input() albuns: IAlbum[] = [];             // entra: para filtrar os álbuns da banda escolhida
  @Output() salvo = new EventEmitter<void>(); // sai: avisa o pai que cadastrou

  salvando = false;
  albunsDaBandaSelecionada: IAlbum[] = [];

  musicaForm = this.formBuilder.group({
    bandaId: ['', Validators.required],
    albumId: [{ value: '', disabled: true }, Validators.required],
    titulo: ['', Validators.required],
    numeroFaixa: [1, [Validators.required, Validators.min(1)]],
    duracaoSegundos: [180, [Validators.required, Validators.min(1)]],
    explicito: [false]
  });

  ngOnInit() {
    const musica = this.musica;
    if (!musica) {
      return;
    }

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

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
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

  salvar() {
    if (this.musicaForm.invalid || this.salvando) {
      return;
    }

    this.salvando = true;

    // Montado campo a campo: getRawValue() traz o bandaId, que não existe em IMusica
    const dados = this.musicaForm.getRawValue();
    const musica: IMusica = {
      id: this.musica?.id ?? '',
      albumId: dados.albumId,
      titulo: dados.titulo,
      numeroFaixa: dados.numeroFaixa,
      duracaoSegundos: dados.duracaoSegundos,
      explicito: dados.explicito
    };

    const salvar$ = this.musica
      ? this.musicaService.editar(musica)
      : this.musicaService.adicionar(musica);

    salvar$
      .pipe(
        finalize(() => {
          this.salvando = false;
        }),
        takeUntil(this.destroy$)
      )
      .subscribe({
        next: () => {
          if (this.musica) {
            this.notificacao.sucesso('Música atualizada com sucesso!');
            this.router.navigate(['/admin/painel-recentes']);
          } else {
            this.notificacao.sucesso('Música cadastrada com sucesso!');
            this.musicaForm.reset({ numeroFaixa: 1, duracaoSegundos: 180, explicito: false });
            this.albunsDaBandaSelecionada = [];
            this.musicaForm.controls.albumId.disable();
            this.salvo.emit();
          }
        },
        error: () => this.notificacao.erro('Erro ao salvar música.')
      });
  }

  cancelar() {
    this.router.navigate(['/admin/painel-recentes']);
  }
}
