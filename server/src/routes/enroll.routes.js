import fs from "fs";
import path from "path";
import { pipeline } from "stream/promises";
import { BadRequestError } from "../utils/errors.js";
import { enrollSchema } from "../validations/enroll.validation.js";

const uploadDir = path.resolve("uploads");

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

export default async function enrollRoutes(fastify) {
  fastify.post(
    "/enroll",
    { preHandler: [fastify.authenticate] },
    async (request, reply) => {
      const parts = request.parts();

      const body = {};
      let identityProofPath = null;
      let addressProofPath = null;

      const allowedMimeTypes = ["image/jpeg", "image/png", "application/pdf"];

      for await (const part of parts) {
        if (part.type === "file") {
          // File type validation
          if (!allowedMimeTypes.includes(part.mimetype)) {
            throw new BadRequestError("Invalid file type");
          }

          // Safer filename (prevent overwrite)
          const uniqueName = `${Date.now()}-${part.filename}`;
          const filePath = path.join(uploadDir, uniqueName);

          await pipeline(part.file, fs.createWriteStream(filePath));

          if (part.fieldname === "identityProof") {
            identityProofPath = filePath;
          }

          if (part.fieldname === "addressProof") {
            addressProofPath = filePath;
          }
        } else {
          body[part.fieldname] = part.value;
        }
      }

      // Validate AFTER body is populated
      const validationResult = enrollSchema.safeParse(body);

      if (!validationResult.success) {
        throw new BadRequestError(validationResult.error.errors[0].message);
      }

      if (!identityProofPath || !addressProofPath) {
        throw new BadRequestError("Required documents missing");
      }

      const userId = request.user.userId;

      const existingProfile = await fastify.prisma.userProfile.findUnique({
        where: { userId },
      });

      if (existingProfile) {
        throw new BadRequestError("User already enrolled");
      }

      const profile = await fastify.prisma.userProfile.create({
        data: {
          userId,
          firstName: body.firstName,
          lastName: body.lastName,
          dateOfBirth: new Date(body.dateOfBirth),
          gender: body.gender,
          mobile: body.mobile,
          house: body.house,
          street: body.street,
          city: body.city,
          state: body.state,
          pincode: body.pincode,
          identityProof: identityProofPath,
          addressProof: addressProofPath,
        },
      });

      return reply.send({
        success: true,
        message: "Enrollment successful",
        // data: profile,
      });
    },
  );
}
