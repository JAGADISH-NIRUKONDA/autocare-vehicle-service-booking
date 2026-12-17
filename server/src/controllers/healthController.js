export const getHealthStatus = (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'autocare-api',
    timestamp: new Date().toISOString(),
  });
};
