import { TourPrice } from "src/app/feature-modules/tour-authoring/models/tour-price.model";

export interface OrderItem {
    id?: number;
    tourId: number;
    tourName: string;
    itemPrice: TourPrice;
   
    isGift?: boolean;
  
    giftRecipients?: { id: number; name?: string | null }[];
}