const express = require('express');
const router = express.Router();
const reserveController = require('../controllers/reserveController');
const authMiddleware = require('../middleware/auth');

router.post('/', authMiddleware, reserveController.reserveSeats);

module.exports = router;
