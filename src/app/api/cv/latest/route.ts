import { getPublishedCvInfo } from "@/lib/cv-storage";
import { handleApiError, jsonError, jsonSuccess } from "@/lib/api-response";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const latest = await getPublishedCvInfo();
    if (!latest) {
      return jsonError("No published CV is currently available.", 404);
    }
    return jsonSuccess(latest, 200);
  } catch (error) {
    return handleApiError(error);
  }
}
