export interface BlogImage {
  id?: number;
  blogPostId?: number;   
  Base64?: string;   
  ContentType?: string;
  Order?: number;
}

export interface BlogPost {
  id?: number;
  authorId?: number;
  title: string;
  description: string;
  createdAt?: string;    
  images?: BlogImage[];
  status?: string; // Draft, Published, Active, Famous, Closed
}