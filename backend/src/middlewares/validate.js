/**
 * Generic Zod validation middleware.
 * On success, `req.body` is replaced with the PARSED (normalized) data —
 * e.g. strings converted to numbers via z.preprocess — so controllers never
 * see raw, unvalidated input.
 * On failure, returns a structured 400 with per-field errors so the frontend
 * can render inline messages.
 */
export const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);

  if (!result.success) {
    const errors = result.error.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message
    }));
    // `message` added for clients (like postForm) that read it for logs.
    return res.status(400).json({ status: false, message: "Validation failed", errors });
  }

  req.body = result.data;
  next();
};
