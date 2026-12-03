import express, {
  type Application,
  type Request,
  type Response,
} from 'express';
import { pool } from './db';
import { userRoute } from './modules/users/user.route';
import { profileRoute } from './modules/profile/profile.route';
import { authRoute } from './modules/auth/auth.route';
import fs from 'fs';
const app: Application = express();
// const port = 5000;

// Express Inbuild middelware app.use() diya korte hoy
app.use(express.json());
app.use(express.text());
app.use(express.urlencoded({ extended: true }))

app.use((req, res, next) => {
  // console.log("Time:", Date.now());
  // Why log here? -> log here is used to log the request method, url and time of the request. This is useful for debugging and monitoring the application.
  const log = `\nMethod: ${req.method} | URL: ${req.url} | Time: ${new Date()}\n`
  fs.appendFile('logger.tst', log, (err) => {
    console.log(err);
  })
  next();
})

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

export default app;
