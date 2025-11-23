// DTO za prikaz korisnika u tabeli
export interface UserDto {
    id: number;
    username: string;
    email: string;
    role: string;
    isActive: boolean;
}

// DTO za kreiranje novog korisnika
export interface CreateUserDto {
    username: string;
    password: string;
    email: string;
    role: string;
}