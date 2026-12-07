const express = require('express');
const router = express.Router();
const c = require('../controllers/userController');

router.get('/', c.getUsers);
router.get('/:id', c.getUserById);
router.post('/', c.createUser);
router.delete('/:id', c.deleteUser); // Exercice 1

module.exports = router;
