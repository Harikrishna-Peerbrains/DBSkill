import dotenv from "dotenv";
dotenv.config();
import Fastify from "fastify";
import prismaPlugin from "./plugins/prisma.js";
import authRoutes from "./routes/auth.routes.js";
import fastifyJwt from "@fastify/jwt";
import authPlugin from "./plugins/auth.plugin.js";
import enrollRoutes from "./routes/enroll.routes.js";
import fastifyMultipart from "@fastify/multipart";

const fastify = Fastify({
  logger: true,
});

async function start() {
  try {
    await fastify.register(prismaPlugin);
    await fastify.register(fastifyJwt, {
      secret: process.env.JWT_SECRET,
    });
    await fastify.register(authPlugin);
    await fastify.register(fastifyMultipart, {
      limits: {
        fileSize: 5 * 1024 * 1024, // 5MB
      },
    });
    await fastify.register(authRoutes, { prefix: "/auth" });
    await fastify.register(enrollRoutes);

    fastify.setErrorHandler((error, request, reply) => {
      const statusCode = error.statusCode || 500;

      reply.status(statusCode).send({
        success: false,
        message: error.message || "Internal Server Error",
      });
    });

    await fastify.listen({ port: process.env.PORT, host: "0.0.0.0" });
    console.log(`Server running on port ${process.env.PORT}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
}

start();
