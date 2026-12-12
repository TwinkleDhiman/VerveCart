const { AppError } = require('../utils/errors');

function validate(schema, target = 'body') {
  return (req, _res, next) => {
    const result = schema.safeParse(req[target]);
    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      }));
      return next(new AppError(details[0]?.message || 'Validation failed', 400, details));
    }
    req[target] = result.data;
    next();
  };
}

module.exports = validate;
