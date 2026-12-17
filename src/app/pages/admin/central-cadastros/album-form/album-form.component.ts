import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Subject, finalize, takeUntil } from 'rxjs';

import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatProgressBar } from '@angular/material/progress-bar';

import { IBanda } from '../../../../models/banda.model';
import { IAlbum, TipoAlbum } from '../../../../models/album.model';
import { CatalogoAlbumService } from '../../../../services/catalogo-album.service';
import { NotificacaoService } from '../../../../services/notificacao.service';

@Component({
  selector: 'app-album-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatProgressBar
  ],
  templateUrl: './album-form.component.html',
  styleUrl: './album-form.component.scss'
})
export class AlbumFormComponent implements OnInit, OnDestroy {
  private formBuilder = inject(FormBuilder).nonNullable;
  private albumService = inject(CatalogoAlbumService);
  private notificacao = inject(NotificacaoService);
  private router = inject(Router);
  private destroy$ = new Subject<void>();

  @Input() album: IAlbum | null = null;       // entra: álbum em edição (ou null = cadastro)
  @Input() bandas: IBanda[] = [];             // entra: alimenta o select de bandas
  @Output() salvo = new EventEmitter<void>(); // sai: avisa o pai que cadastrou

  salvando = false;

  // IMPORTANTE: declarar ANTES do formulário
  private anoAtual = new Date().getFullYear();

  albumForm = this.formBuilder.group({
    bandaId: ['', Validators.required],
    titulo: ['', Validators.required],
    anoLancamento: [this.anoAtual, [Validators.required, Validators.min(1900)]],
    tipo: ['COMPLETO' as TipoAlbum, Validators.required],
    imagemCapaUrl: ['', Validators.required]
  });

  ngOnInit() {
    if (this.album) {
      this.albumForm.patchValue({
        bandaId: this.album.bandaId,
        titulo: this.album.titulo,
        anoLancamento: this.album.anoLancamento,
        tipo: this.album.tipo,
        imagemCapaUrl: this.album.imagemCapaUrl
      });
      this.albumForm.controls.bandaId.disable(); // não troca a banda ao editar
    }
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  salvar() {
    if (this.albumForm.invalid || this.salvando) {
      return;
    }

    this.salvando = true;

    const album: IAlbum = {
      id: this.album?.id ?? '',
      ...this.albumForm.getRawValue()
    };

    const salvar$ = this.album
      ? this.albumService.editar(album)
      : this.albumService.adicionar(album);

    salvar$
      .pipe(
        finalize(() => {
          this.salvando = false;
        }),
        takeUntil(this.destroy$)
      )
      .subscribe({
        next: () => {
          if (this.album) {
            this.notificacao.sucesso('Álbum atualizado com sucesso!');
            this.router.navigate(['/admin/painel-recentes']);
          } else {
            this.notificacao.sucesso('Álbum cadastrado com sucesso!');
            this.albumForm.reset({ anoLancamento: this.anoAtual, tipo: 'COMPLETO' });
            this.salvo.emit();
          }
        },
        error: () => this.notificacao.erro('Erro ao salvar álbum.')
      });
  }

  cancelar() {
    this.router.navigate(['/admin/painel-recentes']);
  }
}
