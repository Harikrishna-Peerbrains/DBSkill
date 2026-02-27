export async function createUserIfNotExists(fastify, aadharNumber) {
  const existingUser = await fastify.prisma.user.findUnique({
    where: { aadharNumber },
  });

  if (existingUser) {
    return existingUser;
  }

  return fastify.prisma.user.create({
    data: { aadharNumber },
  });
}