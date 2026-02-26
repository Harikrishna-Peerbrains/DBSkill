import { requestMockOtp } from "../services/otp.service.js";
import { BadRequestError } from "../utils/errors.js";

export default async function authRoutes(fastify) {
  fastify.post("/request-otp", async (request, reply) => {
    const { aadharNumber } = request.body;

    if (!aadharNumber) {
      throw new BadRequestError("Aadhar number is required");
    }

    const existing = await fastify.prisma.userAadhar.findUnique({
      where: { aadharNumber },
    });

    if (existing) {
      throw new BadRequestError("Aadhar already registered");
    }

    const otpResponse = await requestMockOtp(aadharNumber);

    return reply.send({
      success: true,
      data: otpResponse,
    });
  });
}