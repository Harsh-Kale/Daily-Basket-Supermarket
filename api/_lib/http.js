export function sendError(res, status, message, details = undefined) {
  const payload = { error: message };
  if (details !== undefined && process.env.NODE_ENV !== 'production') {
    payload.details = details;
  }
  return res.status(status).json(payload);
}

export function formatZodError(zodError) {
  return zodError.issues.map((issue) => ({
    field: issue.path.join('.'),
    message: issue.message,
  }));
}

export function handleMethodNotAllowed(res, allowed) {
  res.setHeader('Allow', allowed.join(', '));
  return res.status(405).json({ error: `Method not allowed. Use: ${allowed.join(', ')}` });
}
