const mongoose = require('mongoose');

const movieSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: String,
    releaseDate: Date,
    status: { type: String, default: 'AVAILABLE' } // VD: AVAILABLE, COMING_SOON
}, { timestamps: true });

module.exports = mongoose.model('Movie', movieSchema);