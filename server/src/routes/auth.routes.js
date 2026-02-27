import { requestMockOtp, verifyOtp } from "../services/otp.service.js";
import { BadRequestError } from "../utils/errors.js";
import { createUserIfNotExists } from "../services/user.service.js";
import {
  generateAccessToken,
  generateRefreshToken,
} from "../services/token.service.js";

export default async function authRoutes(fastify) {
  // Request OTP
  fastify.post(
    "/request-otp",
    {
      schema: {
        body: {
          type: "object",
          required: ["aadharNumber"],
          properties: {
            aadharNumber: {
              type: "string",
              pattern: "^[0-9]{12}$",
            },
          },
        },
      },
    },
    async (request, reply) => {
      const { aadharNumber } = request.body;

      if (!aadharNumber) {
        throw new BadRequestError("Aadhar number is required");
      }

      const existingUser = await fastify.prisma.user.findUnique({
        where: { aadharNumber },
      });

      if (existingUser) {
        throw new BadRequestError("User already registered");
      }

      const otpResponse = await requestMockOtp(fastify, aadharNumber);

      return reply.send({
        success: true,
        data: otpResponse,
      });
    },
  );

  // Verify OTP
  fastify.post(
    "/verify-otp",
    {
      schema: {
        body: {
          type: "object",
          required: ["aadharNumber", "otp"],
          properties: {
            aadharNumber: {
              type: "string",
              pattern: "^[0-9]{12}$",
            },
            otp: {
              type: "string",
              pattern: "^[0-9]{4}$",
            },
          },
        },
      },
    },
    async (request, reply) => {
      const { aadharNumber, otp } = request.body;

      if (!aadharNumber || !otp) {
        throw new BadRequestError("Aadhar number and OTP are required");
      }

      const verificationResult = await verifyOtp(fastify, aadharNumber, otp);

      if (!verificationResult.success) {
        throw new BadRequestError(verificationResult.message);
      }

      // ✅ Create user AFTER OTP success
      const user = await createUserIfNotExists(fastify, aadharNumber);

      // ✅ Issue tokens
      const accessToken = generateAccessToken(fastify, user);
      const refreshToken = generateRefreshToken(fastify, user);

      return reply.send({
        success: true,
        message: "Authentication successful",
        data: {
          accessToken,
          refreshToken,
        },
      });
    },
  );

  // refresh token endpoint
  fastify.post("/refresh-token", async (request, reply) => {
    const { refreshToken } = request.body;

    if (!refreshToken) {
      throw new BadRequestError("Refresh token required");
    }

    let payload;

    try {
      payload = fastify.jwt.verify(refreshToken);
    } catch (err) {
      throw new BadRequestError("Invalid refresh token");
    }

    if (payload.type !== "refresh") {
      throw new BadRequestError("Invalid token type");
    }

    const user = await fastify.prisma.user.findUnique({
      where: { id: payload.userId },
    });

    if (!user) {
      throw new BadRequestError("User no longer exists");
    }

    const newAccessToken = generateAccessToken(fastify, user);

    return reply.send({
      success: true,
      data: {
        accessToken: newAccessToken,
      },
    });
  });
}
