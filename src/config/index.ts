import dotenv from 'dotenv';
import path from 'path';
dotenv.config({
  path: path.join(process.cwd(), '.env'),
});

const config = {
  port: process.env.PORT,
  connectionString: process.env.DATABASE_URL as string,
  jwtSecret: process.env.JWT_SECRET as string,
  refreshSecret: process.env.JWT_REFRESHL_SECRETE as string,
};

export default config;