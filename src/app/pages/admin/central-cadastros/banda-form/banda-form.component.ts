import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Subject, finalize, takeUntil } from 'rxjs';

import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatProgressBar } from '@angular/material/progress-bar';

import { IBanda } from '../../../../models/banda.model';
import { CatalogoBandaService } from '../../../../services/catalogo-banda.service';
import { NotificacaoService } from '../../../../services/notificacao.service';

@Component({
  selector: 'app-banda-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatProgressBar
  ],
  templateUrl: './banda-form.component.html',
  styleUrl: './banda-form.component.scss'
})
export class BandaFormComponent implements OnInit, OnDestroy {
  private formBuilder = inject(FormBuilder).nonNullable;
  private bandaService = inject(CatalogoBandaService);
  private notificacao = inject(NotificacaoService);
  private router = inject(Router);
  private destroy$ = new Subject<void>();

  @Input() banda: IBanda | null = null;       // entra: banda em edição (ou null = cadastro)
  @Output() salvo = new EventEmitter<void>(); // sai: avisa o pai que cadastrou

  salvando = false;

  // IMPORTANTE: declarar ANTES do formulário
  private anoAtual = new Date().getFullYear();

  bandaForm = this.formBuilder.group({
    nome: ['', Validators.required],
    generoMusical: ['', Validators.required],
    anoFormacao: [this.anoAtual, [Validators.required, Validators.min(1900)]],
    paisOrigem: ['', Validators.required],
    imagemPromocionalUrl: ['', Validators.required],
    biografia: ['', Validators.required]
  });

  ngOnInit() {
    if (this.banda) {
      this.bandaForm.patchValue({
        nome: this.banda.nome,
        generoMusical: this.banda.generoMusical,
        anoFormacao: this.banda.anoFormacao,
        paisOrigem: this.banda.paisOrigem,
        imagemPromocionalUrl: this.banda.imagemPromocionalUrl,
        biografia: this.banda.biografia
      });
    }
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  salvar() {
    if (this.bandaForm.invalid || this.salvando) {
      return;
    }

    this.salvando = true;

    const banda: IBanda = {
      id: this.banda?.id ?? '',
      ...this.bandaForm.getRawValue()
    };

    const salvar$ = this.banda
      ? this.bandaService.editar(banda)
      : this.bandaService.adicionar(banda);

    salvar$
      .pipe(
        finalize(() => {
          this.salvando = false;
        }),
        takeUntil(this.destroy$)
      )
      .subscribe({
        next: () => {
          if (this.banda) {
            this.notificacao.sucesso('Banda editada com sucesso!');
            this.router.navigate(['/admin/painel-recentes']);
          } else {
            this.notificacao.sucesso('Banda cadastrada com sucesso!');
            this.bandaForm.reset({ anoFormacao: this.anoAtual });
            this.salvo.emit();
          }
        },
        error: () => this.notificacao.erro('Erro ao salvar banda.')
      });
  }

  cancelar() {
    this.router.navigate(['/admin/painel-recentes']);
  }
}
