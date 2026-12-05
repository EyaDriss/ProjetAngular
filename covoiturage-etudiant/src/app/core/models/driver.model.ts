/** Entité « conducteur » : un conducteur publie plusieurs trajets (relation 1-N avec Ride). */
export interface Driver {
  id: number;
  name: string;
  phone: string;
}
