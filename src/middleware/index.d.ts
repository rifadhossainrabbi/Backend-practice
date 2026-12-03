import type { JwtPayload } from "jsonwebtoken";

// Why namespace
declare global{
  namespace Express {
    interface Request {
      user?: JwtPayload
    }
  }
}
