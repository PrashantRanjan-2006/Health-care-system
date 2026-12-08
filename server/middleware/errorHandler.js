import { env } from '../config/env.js';

export function notFoundHandler(req, _res, next) {
  next({
    statusCode: 404,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(err, _req, res, _next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';

  // Mongoose duplicate key error
  if (err.code === 11000) {
    statusCode = 409;
    const fields = Object.keys(err.keyPattern || {});
    if (fields.includes('doctor') && fields.includes('date') && fields.includes('timeSlot')) {
      message = 'This time slot is already booked for the selected doctor.';
    } else if (fields.includes('email')) {
      message = 'An account with this email already exists.';
    } else {
      message = 'Duplicate record conflict.';
    }
  }

  // Mongoose cast error (invalid ObjectId)
  if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid resource identifier.';
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(', ');
  }

  if (statusCode >= 500 && env.nodeEnv !== 'test') {
    console.error('[Error]', err.stack || err.message);
  }

  res.status(statusCode).json({
    success: false,
    message: statusCode >= 500 && env.isProd ? 'Internal server error' : message,
    ...(err.details ? { details: err.details } : {}),
  });
}
