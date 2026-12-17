const ApiError = require("../utils/ApiError");

 const OPTIONS_VALIDATION = {
  abortEarly: false,
  convert: true,
  stripUnknown: true,
};

 function valider(schema, source = "body") {
  return function (req, res, next) {
    const { error, value } = schema.validate(req[source], OPTIONS_VALIDATION);

    if (error) {
       const details = error.details.map((d) => ({
        champ: d.path.join("."),
        message: d.message,
      }));
      return next(ApiError.badRequest(details[0].message, details));
    }

     req[source] = value;
    next();
  };
}

module.exports = { valider };
