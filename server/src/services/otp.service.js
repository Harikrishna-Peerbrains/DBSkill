export async function requestMockOtp(fastify, aadharNumber) {
  const existingOtp = await fastify.prisma.otpRequest.findFirst({
    where: {
      aadharNumber,
      verified: false,
      expiresAt: {
        gt: new Date(), // still valid
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  if (existingOtp) {
    return {
      success: true,
      message: "OTP already sent. Please wait.",
    };
  }

  const otp = "0000";
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

  await fastify.prisma.otpRequest.create({
    data: {
      aadharNumber,
      otp,
      expiresAt,
    },
  });

  return {
    success: true,
    message: "OTP generated",
  };
}

export async function verifyOtp(fastify, aadharNumber, otp) {
  const record = await fastify.prisma.otpRequest.findFirst({
    where: {
      aadharNumber,
      verified: false,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  if (!record) {
    return { success: false, message: "OTP not found" };
  }

  if (record.expiresAt < new Date()) {
    return { success: false, message: "OTP expired" };
  }

  if (record.otp !== otp) {
    return { success: false, message: "Invalid OTP" };
  }

  await fastify.prisma.otpRequest.update({
    where: { id: record.id },
    data: { verified: true },
  });

  return { success: true };
}
