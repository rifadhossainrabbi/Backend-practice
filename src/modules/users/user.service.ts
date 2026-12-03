import bcrypt from 'bcryptjs';
import { pool } from '../../db';
import type { IUser, UpdateUserInput } from './user.interface';

const createUserIntoDB = async (payload: IUser) => {
  // console.log(req.body)
  const { name, email, password, age, role } = payload;

  const hashPassword = await bcrypt.hash(password, 10);
  // console.log('Hashed password:', hashPassword);

  const result = await pool.query(
    `
     INSERT INTO users (name, email, password, age, role) VALUES
     ($1,$2,$3,$4,COALESCE($5, 'user')) RETURNING *
    `,
    [name, email, hashPassword, age, role],
  );
  // console.log(result);
  delete result.rows[0].password; // Remove the password field from the returned user object
  return result;
};

const getAllusersFromDB = async () => {
  const result = await pool.query(`SELECT * FROM users`);
  return result;
};

const getUserByIdFromDB = async (id: string) => {
  const result = await pool.query(`SELECT * FROM users WHERE id = $1`, [id]);
  return result;
};

const updateUserByIdFromDB = async (payload: UpdateUserInput, id: string) => {
  const { name, password, age, is_active } = payload;
  const result = await pool.query(
    `
      UPDATE users 
      SET 
      name = COALESCE($1, name),
      password = COALESCE($2, password), age = COALESCE($3, age),
      is_active = COALESCE($4, is_active),
      updated_at = NOW()
      WHERE id = $5 RETURNING *
      `,
    [name ?? null, password ?? null, age ?? null, is_active ?? null, id],
  );
  return result;
};

const deleteUserByIdFromDB = async (id: string) => {
  const result = await pool.query(
    `
      DELETE FROM users WHERE id = $1
      RETURNING *
      `,
    [id],
  );
  return result;
};

export const userService = {
  createUserIntoDB,
  getAllusersFromDB,
  getUserByIdFromDB,
  updateUserByIdFromDB,
  deleteUserByIdFromDB,
};
