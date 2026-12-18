import {
  MethodNotAllowedError,
  InternalServerError,
  ValidationError,
  NotFoundError,
} from "./errors";

function onNoMatchHandler(req, res) {
  const publicErrorObj = new MethodNotAllowedError();
  res.status(publicErrorObj.statusCode).json(publicErrorObj.toJSON());
}

function onErrorHandler(error, req, res) {
  if (error instanceof ValidationError || error instanceof NotFoundError) {
    return res.status(error.statusCode).json(error);
  }

  const publicErrorObj = new InternalServerError({
    statusCode: error.statusCode,
    cause: error,
  });
  res.status(publicErrorObj.statusCode).json(publicErrorObj.toJSON());
}

const controller = {
  errorHandlers: {
    onNoMatch: onNoMatchHandler,
    onError: onErrorHandler,
  },
};

export default controller;
