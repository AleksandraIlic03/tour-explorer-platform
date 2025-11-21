export interface ProfileDto {
  id: number;
  name: string;
  surname: string;
  email: string;
  biography?: string;
  motto?: string;
  profileImageBase64?: string | null;
}