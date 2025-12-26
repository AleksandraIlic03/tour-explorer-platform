export interface Monument {
    id?: number;
    name: string;
    description: string;
    year: number;
    status: 'Active' | 'Inactive'; // status spomenika
    location: {
        latitude: number;
        longitude: number;
    };
}