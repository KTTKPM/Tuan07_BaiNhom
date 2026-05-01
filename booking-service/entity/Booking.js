const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Booking = sequelize.define('Booking', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    userId: {
        type: DataTypes.STRING,
        allowNull: false
    },
    movieId: {
        type: DataTypes.STRING,
        allowNull: false
    },
    seats: {
        type: DataTypes.JSON, // Lưu mảng ghế dưới dạng JSON
        allowNull: false
    },
    totalPrice: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    status: {
        type: DataTypes.ENUM('PENDING', 'COMPLETED', 'FAILED'),
        defaultValue: 'PENDING'
    }
}, {
    tableName: 'bookings',
    timestamps: true // Tự động thêm createdAt và updatedAt
});

module.exports = Booking;