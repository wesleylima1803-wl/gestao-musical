import {IBanda} from "./banda.model";
import {IMusica} from "./musica.model";

export type TipoAlbum = 'COMPLETO' | 'SINGLE';

export interface IAlbum {
  id: string;
  bandaId: string;
  titulo: string;
  anoLancamento: number;
  tipo: TipoAlbum;
  imagemCapaUrl: string;
  banda?: IBanda;
  musicas?: IMusica[];
}
