const express = require('express');
const router = express.Router();

router.get('/', (req, res) => res.send('fuel'));

module.exports = router;
