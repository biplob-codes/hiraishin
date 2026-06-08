"use server";

import { requireUser } from "@/lib/auth";
import { apiKeySchema } from "@/lib/schema";
import { generateApiKey } from "@/utils/api-key";
import { getErrorMessage } from "@/utils/error-message";
import { prisma } from "@repo/db";
import { revalidatePath } from "next/cache";

export interface CreateApiKeyResult {
  success: true;
  name: string;
  apiKey: string;
}

export interface CreateApiKeyError {
  success: false;
  message: string;
}

export async function createApiKeyAction(
  name: string,
): Promise<CreateApiKeyResult | CreateApiKeyError> {
  try {
    const user = await requireUser();
    const result = apiKeySchema.safeParse({ name });
    if (!result.success)
      return {
        success: false,
        message:
          result.error.flatten().fieldErrors.name?.[0] || "Invalid Key Name",
      };

    const { apiKey, keyHash, prefix } = generateApiKey();

    await prisma.apiKey.create({
      data: {
        name: result.data.name,
        keyHash,
        prefix,
        ownerId: user.id,
      },
    });
    revalidatePath("/dashboard/api-access");
    return {
      success: true,
      name: result.data.name,
      apiKey,
    };
  } catch (error) {
    console.log(error);
    return { success: false, message: getErrorMessage(error) };
  }
}
