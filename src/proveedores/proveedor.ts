/** The supplier shape the API returns. */
export interface Proveedor {
  id: number;
  nombre: string;
  email: string | null;
  telefono: string | null;
  direccion: string | null;
  createdAt: Date;
  updatedAt: Date;
}
