import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';

import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { CatalogoService } from '../../../services/catalogo.service';

@Component({
  selector: 'app-catalogo-bandas',
  standalone: true,
  imports: [
    AsyncPipe,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './catalogo-bandas.component.html',
  styleUrl: './catalogo-bandas.component.scss'
})
export class CatalogoBandasComponent implements OnInit {
  private catalogoService = inject(CatalogoService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);

  carregando$ = this.catalogoService.carregando$;
  bandas$ = this.catalogoService.bandas$;

  detalheBanda$ = this.catalogoService.bandas$.pipe(
    map(bandas => {
      const bandaId = this.route.snapshot.paramMap.get('bandaId');
      if (!bandaId) {
        return null;
      }

      const banda = bandas.find(b => b.id === bandaId);
      if (!banda) {
        return null;
      }

      return {
        banda,
        albunsCompletos: banda.albuns.filter(a => a.tipo === 'COMPLETO'),
        singles: banda.albuns.filter(a => a.tipo === 'SINGLE')
      };
    })
  );

  ngOnInit(): void {
    this.catalogoService
      .getAllBandas()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe();
  }

  abrirBanda(bandaId: string): void {
    this.router.navigate(['/consumidor/bandas', bandaId]);
  }

  voltarParaBandas(): void {
    this.router.navigate(['/consumidor/bandas']);
  }

  abrirAlbum(albumId: string): void {
    this.router.navigate(['/consumidor/albuns', albumId]);
  }
}
