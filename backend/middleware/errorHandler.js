export function errorHandler(err, req, res, next) {
  console.error('[StratosAI Error]', err.message);

  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ error: 'File too large. Maximum size is 50MB.' });
  }

  if (err.name === 'ChromaNotFoundError' || err.message?.includes('chroma')) {
    return res.status(503).json({
      error: 'Vector database unavailable. Ensure ChromaDB is running: docker-compose up -d',
    });
  }

  const status = err.status || err.statusCode || 500;
  res.status(status).json({
    error: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
}
