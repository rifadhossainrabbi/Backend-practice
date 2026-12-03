import express, {
  type Application,
  type Request,
  type Response,
} from 'express';
import { userRoute } from './modules/users/user.route';
import { profileRoute } from './modules/profile/profile.route';
import { authRoute } from './modules/auth/auth.route';
import fs from 'fs';
import logger from './middleware/logger';
import globalErrorHandler from './middleware/globalErrorHandler';
import cors from "cors";
import cookieParser from 'cookie-parser';

const app: Application = express();
// const port = 5000;

// Express Inbuild middelware app.use() diya korte hoy

const corsOptions = {
  origin: 'http://localhost:3000',
  optionsSuccessStatus: 200,
}

app.use(cors(corsOptions));
app.use(cookieParser());
app.use(express.json());
app.use(express.text());
app.use(express.urlencoded({ extended: true }));

app.use(logger);

app.use('/api/v1/users', userRoute);
app.use('/api/v1/profile', profileRoute);
app.use('/api/v1/auth', authRoute);

app.get('/', (req: Request, res: Response) => {
  // res.send('Hello World')
  console.log(req);
  res.status(200).json({
    success: true,
    message: 'This is root route',
    author: 'Rifad',
  });
});

// Glogal Error Handling Middleware
app.use(globalErrorHandler);

export default app;
