import { IAlbum } from './album.model';
import { IMusica } from './musica.model';
import { IBanda } from './banda.model';

export interface IBandaView extends IBanda {
  albuns: IAlbum[];
  musicas: IMusica[];
}
