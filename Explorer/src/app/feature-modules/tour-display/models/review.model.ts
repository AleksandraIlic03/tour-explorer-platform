export interface ReviewEdit {
  id?: number;
  grade: number; 
  comment: string;
  images?: ReviewImage[];
  reviewTime?: string;  
  progress?: number;    
  touristID: number; 
  tourID: number; 
  touristUsername: string;
}

export interface ReviewImage {
  id?: number;
  data?: string; 
  contentType?: string;
  order?: number;
  file?: File; 
  url?: string; 
}