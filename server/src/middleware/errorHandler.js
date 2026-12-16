const { ZodError } = require('zod');
const mongoose = require('mongoose');
const AppError = require('../utils/AppError');

function publicError(error) {
  if (error instanceof AppError) {
    return error;
  }

  if (error instanceof ZodError) {
    const details = error.issues.map(issue => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));
    return new AppError(400, 'Invalid input', details);
  }

  if (error.type === 'entity.parse.failed') {
    return new AppError(400, 'Malformed JSON');
  }
  if (error.type === 'entity.too.large') {
    return new AppError(413, 'Request too large');
  }
  if (error instanceof mongoose.Error.CastError) {
    return new AppError(400, 'Invalid ID');
  }
  if (error instanceof mongoose.Error.ValidationError) {
    return new AppError(400, 'Invalid input');
  }
  if (error.code === 11000) {
    return new AppError(409, 'Record already exists');
  }
  if (error instanceof mongoose.Error.VersionError) {
    return new AppError(409, 'The workspace changed. Refresh and try again.');
  }

  return new AppError(500, 'Internal server error');
}

// Express identifies error handlers by their four arguments.
module.exports = function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }
  const { status, message, details } = publicError(error);
  res.status(status).json({ error: { message, details } });
};
