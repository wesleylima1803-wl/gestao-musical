import { IAlbum } from './album.model';

export interface IBanda {
  id: string;
  nome: string;
  generoMusical: string;
  anoFormacao: number;
  paisOrigem: string;
  biografia: string;
  imagemPromocionalUrl: string;
  albuns?: IAlbum[];
}
