export interface BlogImage {
  id?: number;
  blogPostId?: number;
  url?: string;          // Path from backend: "images/blog/abc.jpg"
  Base64?: string;   
  ContentType?: string;
  Order?: number;
}

export interface BlogVote {
    userId: number;
    blogId: number;
    voteType: string;
    voteDate: string;
}

export interface BlogPost {
  id?: number;
  authorId?: number;
  title: string;
  description: string;
  createdAt?: string;    
  images?: BlogImage[];
  status?: string; // Draft, Published, Active, Famous, Closed
  voteScore?: number;
  votes?: BlogVote[];
}