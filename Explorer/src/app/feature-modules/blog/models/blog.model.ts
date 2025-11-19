export interface BlogImage {
  id?: number;
  blogPostId?: number;
  data?: string;         
  contentType?: string;
  order?: number;
}

export interface BlogPost {
  id?: number;
  authorId?: number;
  title: string;
  description: string;
  createdAt?: string;    
  images?: BlogImage[];
}