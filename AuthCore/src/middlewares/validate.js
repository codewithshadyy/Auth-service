
import AppError from "../errors/AppError.js";

const validate = schema => (req, res, next) => {
  const result = schema.safeParse({
    body: req.body
  });

  if (!result.success) {
    const errors = result.error.issues.map(issue => ({
      field: issue.path.join("."),
      message: issue.message
    }));

    return next(
      new AppError(
        "Request validation failed.",
        400,
        "VALIDATION_ERROR"
      )
    );
  }

  req.validated = result.data;

  next();
};

export default validate;