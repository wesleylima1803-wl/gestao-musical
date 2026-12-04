import { Album } from './album.model';
import { Banda } from './banda.model';

export interface Musica {
  id: string;
  albumId: string;
  titulo: string;
  duracaoSegundos: number;
  numeroFaixa: number;
  explicito: boolean;
  album?: Album;
  banda?: Banda;
}
