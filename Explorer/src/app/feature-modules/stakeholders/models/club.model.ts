export interface Club {
  id: number;
  name: string;
  description?: string;
  images: string[]; // Frontend uses 'images'
  imagePaths?: string[]; // Backend uses 'imagePaths'
  creatorId: number;
}

export class ClubModel implements Club {
  id: number;
  name: string;
  description?: string;
  images: string[];
  imagePaths?: string[];
  creatorId: number;

  constructor(data: Partial<Club> = {}) {
    this.id = data.id ?? 0;
    this.name = data.name ?? '';
    this.description = data.description ?? undefined;
    // Support both 'images' and 'imagePaths' from backend
    this.images = data.images ?? data.imagePaths ?? [];
    this.imagePaths = data.imagePaths ?? data.images ?? [];
    this.creatorId = data.creatorId ?? 0;
  }

  static fromApi(dto: any): ClubModel {
    if (!dto) return new ClubModel();
    return new ClubModel({
      id: typeof dto.id === 'number' ? dto.id : Number(dto.id ?? 0),
      name: dto.name ?? '',
      description: dto.description ?? undefined,
      // Map imagePaths from backend to images for frontend
      images: Array.isArray(dto.imagePaths) ? dto.imagePaths.map(String) : 
              Array.isArray(dto.images) ? dto.images.map(String) : [],
      imagePaths: Array.isArray(dto.imagePaths) ? dto.imagePaths.map(String) : [],
      creatorId: typeof dto.creatorId === 'number' ? dto.creatorId : Number(dto.creatorId ?? 0),
    });
  }

  toApi(): any {
    return {
      id: this.id,
      name: this.name,
      description: this.description ?? null,
      imagePaths: this.images ?? [], // Send as imagePaths to backend
      creatorId: this.creatorId,
    };
  }
}

export default ClubModel;