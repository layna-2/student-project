const express = require('express');
const router = express.Router();

const eventcontroller = require('../controllers/event.controller');

router.get('/', eventcontroller.showall);
router.post('/', eventcontroller.create);
router.get('/search', eventcontroller.search);
router.get('/:id', eventcontroller.showone);
router.put('/:id', eventcontroller.update);
router.delete('/:id', eventcontroller.remove);

module.exports = router;