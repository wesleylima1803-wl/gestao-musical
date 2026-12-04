import { Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login.component';
import { SidebarComponent } from './shared/components/sidebar/sidebar.component';
import { CatalogoGeralComponent } from './pages/admin/catalogo-geral/catalogo-geral.component';
import {CentralCadastrosComponent} from "./pages/admin/central-cadastros/central-cadastros.component";
import {PainelRecentesComponent} from "./pages/admin/painel-recentes/painel-recentes.component";

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  {
    path: '',
    component: SidebarComponent,
    children: [
      {
        path: 'admin/painel-recentes',
        component: PainelRecentesComponent
      },
      {
        path: 'admin/central-cadastros',
        component: CentralCadastrosComponent
      },
      {
        path: 'admin/catalogo-geral',
        component: CatalogoGeralComponent
      },
      {
        path: 'consumidor/catalogo-bandas',
        component: CatalogoGeralComponent
      }
    ]
  },
  { path: '**', redirectTo: 'login' }
];
