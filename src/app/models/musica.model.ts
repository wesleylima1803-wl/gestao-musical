import { IAlbum } from './album.model';
import { IBanda } from './banda.model';

export interface IMusica {
  id: string;
  albumId: string;
  titulo: string;
  duracaoSegundos: number;
  numeroFaixa: number;
  explicito: boolean;
  album?: IAlbum;
  banda?: IBanda;
}
