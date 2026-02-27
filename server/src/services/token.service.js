export function generateAccessToken(fastify, user) {
  return fastify.jwt.sign(
    {
      userId: user.id,
      aadharNumber: user.aadharNumber,
      type: "access",
    },
    {
      expiresIn: process.env.ACCESS_TOKEN_EXPIRY || "15m",
    }
  );
}

export function generateRefreshToken(fastify, user) {
  return fastify.jwt.sign(
    {
      userId: user.id,
      type: "refresh",
    },
    {
      expiresIn: process.env.REFRESH_TOKEN_EXPIRY || "7d",
    }
  );
}