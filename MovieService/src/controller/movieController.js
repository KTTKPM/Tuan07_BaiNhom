const Movie = require('../model/Movie');
const { getChannel } = require('../config/rabbitmq');

// API: Lấy danh sách tất cả các phim
const getAllMovies = async (req, res) => {
    try {
        const movies = await Movie.find();
        res.status(200).json({
            success: true,
            data: movies
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Lỗi server', error: error.message });
    }
};

// API: Thêm phim mới
const createMovie = async (req, res) => {
    try {
        const { title, description, releaseDate, status } = req.body;

        // Tạo phim mới và lưu vào MongoDB
        const newMovie = new Movie({
            title,
            description,
            releaseDate,
            status
        });
        await newMovie.save();

        // [Tùy chọn] Publish event "MOVIE_ADDED" lên RabbitMQ
        // Nếu bài tập không bắt buộc, bạn có thể comment đoạn này lại
        const channel = getChannel();
        if (channel) {
            const queueName = 'movie_events';
            await channel.assertQueue(queueName, { durable: true }); // Đảm bảo queue tồn tại
            
            const eventPayload = {
                eventType: 'MOVIE_ADDED',
                data: newMovie
            };
            
            channel.sendToQueue(queueName, Buffer.from(JSON.stringify(eventPayload)));
            console.log(`Đã gửi event MOVIE_ADDED cho phim: ${title}`);
        }

        res.status(201).json({
            success: true,
            message: 'Thêm phim thành công',
            data: newMovie
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Lỗi khi thêm phim', error: error.message });
    }
};

const updateMovie = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, releaseDate, status } = req.body;

        const movie = await Movie.findByIdAndUpdate(
            id,
            { title, description, releaseDate, status },
            { new: true, runValidators: true }
        );

        if (!movie) {
            res.status(404).json({ success: false, message: 'Movie not found' });
            return;
        }

        res.status(200).json({
            success: true,
            message: 'Cập nhật phim thành công',
            data: movie
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Lỗi khi cập nhật phim', error: error.message });
    }
};

module.exports = {
    getAllMovies,
    createMovie,
    updateMovie
};
