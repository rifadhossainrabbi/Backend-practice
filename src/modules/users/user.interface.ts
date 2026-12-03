export interface IUser {
  id: number;
  name: string | null;
  email: string;
  password: string;
  age: number | null;
  is_active: boolean;
  role?: string;
}

export type CreateUserInput = {
  name: string;
  email: string;
  password: string;
  age?: number;
};

export type UpdateUserInput = {
  name?: string;
  password?: string;
  age?: number;
  is_active?: boolean;
};
