export enum BundleStatus {
    Draft = 'Draft',
    Published = 'Published',
    Archived = 'Archived'
}

export interface Bundle {
    id?: number;
    name: string;
    price: number;
    authorId: number;
    tourIds: number[];
    status: BundleStatus;
}