export const errorHandler = (err, req, res, next) => {
  void req;
  void next;
  const status = err.status || 500;
  res.status(status).json({
    status,
    message: err.message || 'Something went wrong',
    data: err.errors || err.data || null,
  });
};
