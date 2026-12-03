import type { NextFunction, Request, Response } from "express";
import fs from 'fs';

const logger = async (req: Request, res: Response, next: NextFunction) => { 
  // console.log("Time:", Date.now());
  // Why log here? -> log here is used to log the request method, url and time of the request. This is useful for debugging and monitoring the application.
  const log = `\nMethod: ${req.method} | URL: ${req.url} | Time: ${new Date()}\n`
  fs.appendFile('logger.tst', log, (err) => {
    console.log(err);
  })
  next();
}

export default logger;