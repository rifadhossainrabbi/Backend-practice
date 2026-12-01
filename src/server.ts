import express, {
  type Application,
  type Request,
  type Response,
} from 'express';
import { Pool } from 'pg';
const app: Application = express();
const port = 5000;

// Express Inbuild middelware app.use() diya korte hoy
app.use(express.json());
app.use(express.text());
app.use(express.urlencoded({ extended: true }));

// serverless postgressql database er sathe pool diya express.js er connection kora hoyase
const pool = new Pool({
  connectionString:
    'postgresql://neondb_owner:npg_dMaPs0evoDy4@ep-muddy-tooth-bity53i0.c-5.ap-southeast-1.aws.neon.tech/neondb?sslmode=false&channel_binding=require',
});
// console.log(pool)

// postgressql a data table making
const initDB = async () => {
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
initDB();

app.get('/', (req: Request, res: Response) => {
  // res.send('Hello World')
  console.log(req);
  res.status(200).json({
    success: true,
    message: 'This is root route',
    author: 'Rifad',
  });
});

app.post('/api/v1/users', async (req: Request, res: Response) => {
  try {
    // console.log(req.body)
    const { name, email, password, age } = req.body;
    const result = await pool.query(
      `
     INSERT INTO users (name, email, password, age) VALUES
     ($1,$2,$3,$4) RETURNING *
    `,
      [name, email, password, age],
    );
    console.log(result);

    res.status(201).json({
      success: true,
      message: 'User created!',
      data: result.rows[0],
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
      error: error,
    });
  }
});

app.get('/api/v1/users', async (req: Request, res: Response) => {
  try {
    const result = await pool.query(`SELECT * FROM users`);
    // console.log(result);
    res.status(200).json({
      success: true,
      message: 'All users fetched successfully',
      data: result.rows,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error?.message,
      error: error,
    });
  }
});

app.get('/api/v1/users/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await pool.query(`SELECT * FROM users WHERE id = $1`, [id]);
    // console.log(result);
    res.status(200).json({
      success: true,
      message: 'User fetched successfully by id',
      data: result.rows[0],
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error?.message,
      error: error,
    });
  }
});

app.put('/api/v1/users/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, password, age, is_active } = req.body;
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

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }
    res.status(200).json({
      success: true,
      message: 'User updated successfully',
      data: result.rows[0],
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error?.message,
      error: error,
    });
  }
});

app.delete('/api/v1/users/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `
      DELETE FROM users WHERE id = $1
      RETURNING *
      `,
      [id],
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }
    res.status(200).json({
      success: true,
      message: 'User deleted successfully',
      data: result.rows[0],
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error?.message,
      error: error,
    });
  }
});

app.listen(port, () => {
  console.log(`The server is running on the port ${port}`);
});
