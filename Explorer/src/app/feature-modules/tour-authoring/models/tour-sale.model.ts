export interface TourSale {
    id: number;
    authorId: number;
    tourIds: number[];
    creationDate: Date;
    expirationDate: Date;
    discountPercentage: number;
    isActive: boolean;
}
