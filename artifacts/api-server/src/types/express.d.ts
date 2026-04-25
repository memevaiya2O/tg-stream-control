import "express";

declare global {
  namespace Express {
    interface Request {
      sessionKey: string;
    }
  }
}
