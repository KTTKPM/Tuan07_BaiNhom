const Movie = require('../model/Movie');

const DEFAULT_MOVIES = [
  {
    title: 'Galactic Drift',
    description: 'Sci-fi rescue mission in collapsing orbit ring.',
    releaseDate: new Date('2025-11-08'),
    status: 'AVAILABLE',
  },
  {
    title: 'Crimson Echo',
    description: 'Thriller about missing signal and hidden lab.',
    releaseDate: new Date('2025-09-23'),
    status: 'AVAILABLE',
  },
  {
    title: 'Paper Lantern City',
    description: 'Family drama in floating market at night.',
    releaseDate: new Date('2026-06-14'),
    status: 'COMING_SOON',
  },
  {
    title: 'Neon Monsoon',
    description: 'Action chase through flooded megacity highways.',
    releaseDate: new Date('2026-03-02'),
    status: 'AVAILABLE',
  },
];

async function initializeMovies() {
  const enabled = (process.env.ENABLE_STARTUP_SEED || 'true').toLowerCase() === 'true';
  if (!enabled) {
    console.log('[movie-service] startup seed disabled.');
    return;
  }

  const total = await Movie.countDocuments();
  if (total > 0) {
    console.log('[movie-service] movies already exist. Skip seeding.');
    return;
  }

  await Movie.insertMany(DEFAULT_MOVIES);
  console.log(`[movie-service] seeded ${DEFAULT_MOVIES.length} demo movies.`);
}

module.exports = { initializeMovies };
