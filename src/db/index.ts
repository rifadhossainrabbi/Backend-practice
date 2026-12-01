import { Pool } from "pg";
import config from "../config";

// serverless postgressql database er sathe pool diya express.js er connection kora hoyase
export const pool = new Pool({
  connectionString: config.connectionString,
});
// console.log(pool)

// postgressql a data table making
export const initDB = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTs users(
      id SERIAL PRIMARY KEY,
      name VARCHAR(255),
      email VARCHAR(255) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL,
      age INT,
      is_active BOOLEAN DEFAULT true,

      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP DEFAULT NOW()
      );
      `);
    console.log('Database Connected');
  } catch (error) {
    console.log(error);
  }
};