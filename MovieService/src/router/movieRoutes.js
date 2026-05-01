const express = require('express');
const { getAllMovies, createMovie, updateMovie } = require('../controller/movieController');

const router = express.Router();

router.get('/', getAllMovies);
router.post('/', createMovie);
router.put('/:id', updateMovie);

module.exports = router;
