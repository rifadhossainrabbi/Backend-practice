import type { NextFunction, Request, Response } from 'express';
import jwt, { type JwtPayload } from 'jsonwebtoken';
import { pool } from '../db';
import type { Role } from '../types';

const auth = (...roles: Role[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      // Check if the token exists in the request headers
      // 2-> Token verification logic can be added here (e.g., using JWT)
      // 3-> Check if the user exist
      // 4-> Check the user if active

      const token = req.headers.authorization;
      if (!token) {
        res.status(401).json({
          success: false,
          message: 'Unauthorized access. Token is missing.',
        });
      }
      // console.log(req.headers.authorization);

      // why JwtPayload is used here because the decode variable will contain the decoded payload of the JWT token, which typically includes user information such as email, id, etc. By specifying JwtPayload, we ensure that TypeScript understands the structure of the decoded token and allows us to access its properties safely.
      const decode = jwt.verify(
        token as string,
        process.env.JWT_SECRET as string,
      ) as JwtPayload;

      // console.log(decode)
      // From decode we can get the user information and attach it to the request object for further use in the route handlers.

      const user = await pool.query(`SELECT * FROM users WHERE email = $1`, [
        decode.email,
      ]);
      console.log(user.rows[0]);
      if (user.rowCount === 0) {
       return res.status(404).json({
          success: false,
          message: 'User not found',
        });
      }
      if (!user.rows[0].is_active) {
       return res.status(403).json({
          success: false,
          message: 'Forbidden',
        });
      }

      // roles =["admin", "agent", "user"]
      // user.role = "admin",
      if (roles.length && !roles.includes(user.rows[0].role)) {
       return res.status(401).json({
          success: false,
          message: 'Unauthorized access',
        });
      }

      // console.log(req); req: {body: ""}
      req.user = decode;
      // console.log(req); req: {body: "", user: ""}
      next();
    } catch (error) {
      next(error);
    }
  };
};

export default auth;
