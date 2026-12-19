export interface Plane {
    registration: string;
    type: string;
}

export interface PlaneType {
    icaoName: string;
    manufacturer: string;
}

export interface GuestbookEntry {
    id: number;
    userId: number;
    content: string;
    planeRegistration: string;
    date: string;
    flightNumber?: string;
}