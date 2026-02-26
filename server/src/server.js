import Fastify from "fastify";
import dotenv from "dotenv";
import prismaPlugin from "./plugins/prisma.js";
import authRoutes from "./routes/auth.routes.js";

dotenv.config();

const fastify = Fastify({
  logger: true,
});

async function start() {
  try {
    await fastify.register(prismaPlugin);
    await fastify.register(authRoutes, { prefix: "/auth" });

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