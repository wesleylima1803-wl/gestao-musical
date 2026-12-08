import { IAlbum } from "./album.model";
import {IMusica} from "./musica.model";

export interface IAlbumView extends IAlbum {
  bandaNome: string;
  musicas: IMusica[];
}
