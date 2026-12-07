


import AppError from "../errors/AppError.js";

const errorHandler = (err, req, res, next) => {
  let error = err;

  if (!(error instanceof AppError)) {
    error = new AppError(
      "Something went wrong. Please try again later.",
      500,
      "INTERNAL_SERVER_ERROR"
    );
  }

  const response = {
    success: false,
    error: {
      code: error.code,
      message: error.message
    }
  };

  if (process.env.NODE_ENV === "development") {
    response.error.stack = err.stack;
  }

  return res.status(error.statusCode).json(response);
};

export default errorHandler;
