import { Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login.component';
import { authGuard } from './guards/auth.guard';
import { adminGuard } from './guards/admin.guard';
import { SidebarComponent } from './shared/components/sidebar/sidebar.component';
import { CatalogoGeralComponent } from './pages/admin/catalogo-geral/catalogo-geral.component';
import { CentralCadastrosComponent } from './pages/admin/central-cadastros/central-cadastros.component';
import { PainelRecentesComponent } from './pages/admin/painel-recentes/painel-recentes.component';
import { CatalogoAlbunsComponent } from './pages/consumidor/catalogo-albuns/catalogo-albuns.component';
import { CatalogoBandasComponent } from './pages/consumidor/catalogo-bandas/catalogo-bandas.component';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: 'login',
    component: LoginComponent
  },
  {
    path: '',
    component: SidebarComponent,
    canActivate: [authGuard],
    children: [
      {
        path: 'admin/painel-recentes',
        component: PainelRecentesComponent,
        canActivate: [adminGuard]
      },
      {
        path: 'admin/central-cadastros',
        component: CentralCadastrosComponent,
        canActivate: [adminGuard]
      },
      {
        path: 'admin/catalogo-geral',
        component: CatalogoGeralComponent,
        canActivate: [adminGuard]
      },
      {
        path: 'consumidor/bandas',
        component: CatalogoBandasComponent
      },
      {
        path: 'consumidor/bandas/:bandaId',
        component: CatalogoBandasComponent
      },
      {
        path: 'consumidor/albuns',
        component: CatalogoAlbunsComponent
      },
      {
        path: 'consumidor/albuns/:albumId',
        component: CatalogoAlbunsComponent
      },
      {
        path: 'consumidor/catalogo-albuns',
        redirectTo: 'consumidor/albuns',
        pathMatch: 'full'
      },
      {
        path: 'consumidor/catalogo-bandas',
        redirectTo: 'consumidor/bandas',
        pathMatch: 'full'
      }
    ]
  },
  {
    path: '**',
    redirectTo: 'login'
  }
];
