export interface BlogComment {
  id?: number;
  blogId: number;
  userId: number;
  username?: string;
  text: string;
  createdAt: string; // ISO timestamp
  updatedAt?: string; // ISO timestamp - vreme poslednje izmene
}
