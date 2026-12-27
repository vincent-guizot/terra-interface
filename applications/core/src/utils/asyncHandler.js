/**
 * Wraps an Express route handler so rejected promises forward cleanly to next(err).
 */
export function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

export default asyncHandler;
