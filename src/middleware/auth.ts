import type { NextFunction, Request, Response } from 'express';
const auth = (req: Request, res: Response, next: NextFunction) => {
  // Check if the token exists in the request headers

  // console.log('This is protected route!');
  const token = req.headers.authorization;
  if (!token) {
    res.status(401).json({
      success: false,
      message: 'Unauthorized access. Token is missing.',
    });
  }
  console.log(req.headers.authorization);
  next();
};

export default auth;
