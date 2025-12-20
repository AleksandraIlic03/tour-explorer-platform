export interface Club {
  id: number;
  name: string;
  description?: string;
  images: string[];
  creatorId: number;
}

export class ClubModel implements Club {
  id: number;
  name: string;
  description?: string;
  images: string[];
  creatorId: number;

  constructor(data: Partial<Club> = {}) {
    this.id = data.id ?? 0;
    this.name = data.name ?? '';
    this.description = data.description ?? undefined;
    this.images = data.images ?? [];
    this.creatorId = data.creatorId ?? 0;
  }

  static fromApi(dto: any): ClubModel {
    if (!dto) return new ClubModel();
    return new ClubModel({
      id: typeof dto.id === 'number' ? dto.id : Number(dto.id ?? 0),
      name: dto.name ?? '',
      description: dto.description ?? undefined,
      images: Array.isArray(dto.images) ? dto.images.map(String) : [],
      creatorId: typeof dto.creatorId === 'number' ? dto.creatorId : Number(dto.creatorId ?? 0),
    });
  }

  toApi(): any {
    return {
      id: this.id,
      name: this.name,
      description: this.description ?? null,
      images: this.images ?? [],
      creatorId: this.creatorId,
    };
  }
}

export default ClubModel;