import Joi from 'joi';
import { Request, Response, NextFunction } from 'express';

// Generic middleware function that takes a Joi schema
export const joiValidation = (schema: Joi.ObjectSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const { error } = schema.validate(req.body, { abortEarly: false }); // Validate body
    if (error) {
      const errors = error.details.map(detail => ({
        path: detail.path.join('.'),
        message: detail.message
      }));
      return res.status(400).json({ errors });
    }
    next();
  };
};

// Generic middleware function for query parameters
export const joiQueryValidation = (schema: Joi.ObjectSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const { error } = schema.validate(req.query, { abortEarly: false }); // Validate query
    if (error) {
      const errors = error.details.map(detail => ({
        path: detail.path.join('.'),
        message: detail.message
      }));
      return res.status(400).json({ errors });
    }
    next();
  };
};