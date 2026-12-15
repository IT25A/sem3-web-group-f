export interface PlaneType {
  icaoName: string;
  manufacturer: string;
}

export interface Plane {
  registration: string;
  type: PlaneType;
}
