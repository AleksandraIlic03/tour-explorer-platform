export interface ProfileMessage {
  id: number;
  authorId: number;
  receiverId: number;
  authorName: string;
  content: string;
  attachedResourceType: number;
  attachedResourceId?: number;
  createdAt: Date;
  updatedAt?: Date;
}

export interface CreateMessageDto {
  content: string;
  attachedResourceType?: number;
  attachedResourceId?: number;
}

export interface UpdateMessageDto {
  content: string;
  attachedResourceType?: number;
  attachedResourceId?: number;
}
