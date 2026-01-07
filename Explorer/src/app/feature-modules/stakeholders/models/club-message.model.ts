export enum ResourceType {
  None = 0,
  Tour = 1,
  BlogPost = 2
}

export interface ClubMessage {
  id: number;
  clubId: number;
  authorId: number;
  authorName?: string; // Optional, may come from joined data
  content: string;
  attachedResourceType: ResourceType;
  attachedResourceId?: number;
  createdAt: Date;
  updatedAt?: Date;
}

export interface CreateClubMessageDto {
  content: string;
  attachedResourceType: ResourceType;
  attachedResourceId?: number;
}

export interface UpdateClubMessageDto {
  content: string;
  attachedResourceType: ResourceType;
  attachedResourceId?: number;
}

export class ClubMessageModel implements ClubMessage {
  id: number;
  clubId: number;
  authorId: number;
  authorName?: string;
  content: string;
  attachedResourceType: ResourceType;
  attachedResourceId?: number;
  createdAt: Date;
  updatedAt?: Date;

  constructor(data: Partial<ClubMessage> = {}) {
    this.id = data.id ?? 0;
    this.clubId = data.clubId ?? 0;
    this.authorId = data.authorId ?? 0;
    this.authorName = data.authorName;
    this.content = data.content ?? '';
    this.attachedResourceType = data.attachedResourceType ?? ResourceType.None;
    this.attachedResourceId = data.attachedResourceId;
    this.createdAt = data.createdAt ? new Date(data.createdAt) : new Date();
    this.updatedAt = data.updatedAt ? new Date(data.updatedAt) : undefined;
  }

  static fromApi(dto: any): ClubMessageModel {
    if (!dto) return new ClubMessageModel();
    return new ClubMessageModel({
      id: typeof dto.id === 'number' ? dto.id : Number(dto.id ?? 0),
      clubId: typeof dto.clubId === 'number' ? dto.clubId : Number(dto.clubId ?? 0),
      authorId: typeof dto.authorId === 'number' ? dto.authorId : Number(dto.authorId ?? 0),
      authorName: dto.authorName,
      content: dto.content ?? '',
      attachedResourceType: dto.attachedResourceType ?? ResourceType.None,
      attachedResourceId: dto.attachedResourceId,
      createdAt: dto.createdAt ? new Date(dto.createdAt) : new Date(),
      updatedAt: dto.updatedAt ? new Date(dto.updatedAt) : undefined,
    });
  }

  toApi(): any {
    return {
      id: this.id,
      clubId: this.clubId,
      authorId: this.authorId,
      content: this.content,
      attachedResourceType: this.attachedResourceType,
      attachedResourceId: this.attachedResourceId,
      createdAt: this.createdAt.toISOString(),
      updatedAt: this.updatedAt?.toISOString(),
    };
  }

  isEdited(): boolean {
    return !!this.updatedAt;
  }

  getResourceTypeName(): string {
    switch (this.attachedResourceType) {
      case ResourceType.Tour:
        return 'Tour';
      case ResourceType.BlogPost:
        return 'Blog Post';
      default:
        return 'None';
    }
  }
}

export default ClubMessageModel;
