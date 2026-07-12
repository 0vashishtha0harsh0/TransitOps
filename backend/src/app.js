const express = require('express');
const app = express();

app.use(express.json());

// routes (placeholders)
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/vehicles', require('./routes/vehicle.routes'));
app.use('/api/drivers', require('./routes/driver.routes'));
app.use('/api/trips', require('./routes/trip.routes'));
app.use('/api/maintenance', require('./routes/maintenance.routes'));
app.use('/api/fuel', require('./routes/fuel.routes'));
app.use('/api/reports', require('./routes/report.routes'));

module.exports = app;
