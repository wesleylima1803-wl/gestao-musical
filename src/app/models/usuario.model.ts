export type Perfil = 'ADMINISTRADOR' | 'COMUM';

export interface IUsuario {
  id: string;
  nomeCompleto: string;
  email: string;
  senha?: string;
  perfil: Perfil;
}
