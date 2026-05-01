const userRepository = require("../repositories/userRepository");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const config = require("../config/jwtConfig");
const { getChannel } = require("../config/rabbitConfig");

class AuthError extends Error {
  constructor(message, statusCode = 401) {
    super(message);
    this.name = "AuthError";
    this.statusCode = statusCode;
  }
}

function hashToken(value) {
  return crypto.createHash("sha256").update(value).digest("hex");
}

class UserService {
  assertJwtConfig() {
    if (!config.accessTokenSecret || !config.refreshTokenSecret) {
      throw new Error("Thiếu cấu hình JWT_SECRET hoặc JWT_REFRESH_SECRET");
    }
  }

  issueAccessToken(user) {
    return jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      config.accessTokenSecret,
      { expiresIn: config.accessTokenExpiresIn },
    );
  }

  issueRefreshToken(user) {
    return jwt.sign({ id: user.id }, config.refreshTokenSecret, {
      expiresIn: config.refreshTokenExpiresIn,
    });
  }

  async saveRefreshToken(userId, refreshToken) {
    const refreshTokenHash = hashToken(refreshToken);
    const refreshTokenExpiresAt = new Date(
      Date.now() + config.refreshTokenTtlMs,
    );

    await userRepository.updateRefreshToken(
      userId,
      refreshTokenHash,
      refreshTokenExpiresAt,
    );
  }

  async register(userData) {
    const { username, password, role } = userData;

    // Kiểm tra trùng lặp
    const existing = await userRepository.findByUsername(username);
    if (existing) throw new Error("Tên đăng nhập đã tồn tại!");

    // Mã hóa mật khẩu
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = {
      username,
      password: hashedPassword,
      role: role || "USER",
    };

    // Lưu người dùng vào DB
    const savedUser = await userRepository.save(newUser);

    // --- PHẦN PHÁT EVENT SANG RABBITMQ ---
    try {
        const channel = getChannel();
        if (channel) {
            const eventPayload = {
                userId: savedUser.id,
                username: savedUser.username,
                role: savedUser.role,
                timestamp: new Date().toISOString()
            };

            const exchange = process.env.EXCHANGE_USER_EVENTS;
            const routingKey = process.env.ROUTING_KEY_USER_REGISTERED;

            channel.publish(
                exchange,
                routingKey,
                Buffer.from(JSON.stringify(eventPayload)),
                { persistent: true } // Đảm bảo tin nhắn không bị mất nếu RabbitMQ restart
            );
            console.log(`[Event] Đã gửi sự kiện ${routingKey} cho người dùng: ${savedUser.username}`);
        }
    } catch (error) {
        console.error("[RabbitMQ] Không thể gửi event:", error.message);
        // Lưu ý: Trong thực tế bạn có thể dùng Outbox Pattern nếu muốn đảm bảo 100% tin nhắn được gửi
    }

    return savedUser;
  }

  async login(username, password) {
    const user = await userRepository.findByUsername(username);
    if (!user) throw new Error("Người dùng không tồn tại!");

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) throw new Error("Mật khẩu không chính xác!");

    this.assertJwtConfig();

    const accessToken = this.issueAccessToken(user);
    const refreshToken = this.issueRefreshToken(user);

    await this.saveRefreshToken(user.id, refreshToken);

    return { accessToken, refreshToken, user };
  }

  async refresh(refreshToken) {
    if (!refreshToken) {
      throw new AuthError("Thiếu refresh token", 401);
    }

    this.assertJwtConfig();

    let decoded;
    try {
      decoded = jwt.verify(refreshToken, config.refreshTokenSecret);
    } catch (error) {
      throw new AuthError("Refresh token không hợp lệ hoặc đã hết hạn", 401);
    }

    const userId = decoded?.id;
    if (!userId) {
      throw new AuthError("Refresh token không hợp lệ", 401);
    }

    const user = await userRepository.findById(userId);
    if (!user || !user.refreshTokenHash) {
      throw new AuthError("Refresh token đã bị thu hồi", 401);
    }

    const currentHash = hashToken(refreshToken);
    if (currentHash !== user.refreshTokenHash) {
      await userRepository.revokeRefreshToken(userId);
      throw new AuthError("Refresh token không hợp lệ", 401);
    }

    if (
      user.refreshTokenExpiresAt &&
      new Date(user.refreshTokenExpiresAt).getTime() <= Date.now()
    ) {
      await userRepository.revokeRefreshToken(userId);
      throw new AuthError("Refresh token đã hết hạn", 401);
    }

    const accessToken = this.issueAccessToken(user);
    const newRefreshToken = this.issueRefreshToken(user);

    await this.saveRefreshToken(userId, newRefreshToken);

    return {
      accessToken,
      refreshToken: newRefreshToken,
      user,
    };
  }

  async logout(userId) {
    if (!userId) {
      throw new AuthError("Không tìm thấy thông tin người dùng đăng nhập", 401);
    }

    await userRepository.revokeRefreshToken(userId);
    return { success: true };
  }

  async getAll() {
    return await userRepository.findAll();
  }
}

module.exports = new UserService();
