import { googleSignInEnabled } from "@/lib/mobileAuth";
import { json } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET() {
  return json({ google: googleSignInEnabled() });
}
