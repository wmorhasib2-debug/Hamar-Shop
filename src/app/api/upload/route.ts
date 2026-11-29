import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/server/auth";
import { cloudinary, CLOUDINARY_FOLDER } from "@/lib/cloudinary";

export const runtime = "nodejs";

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"];

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.isAdmin) return NextResponse.json({ error: "অনুমতি নেই" }, { status: 403 });

  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "কোনো ছবি পাওয়া যায়নি" }, { status: 400 });
  if (!ALLOWED_TYPES.includes(file.type)) return NextResponse.json({ error: "শুধু JPG/PNG/WEBP/GIF ছবি আপলোড করুন" }, { status: 400 });
  if (file.size > MAX_BYTES) return NextResponse.json({ error: "ছবির আকার সর্বোচ্চ ৫MB হতে পারবে" }, { status: 400 });

  const buffer = Buffer.from(await file.arrayBuffer());
  try {
    const result = await new Promise<{ secure_url: string; public_id: string }>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: CLOUDINARY_FOLDER, resource_type: "image" },
        (err, res) => (err || !res ? reject(err) : resolve(res))
      );
      stream.end(buffer);
    });
    return NextResponse.json({ url: result.secure_url, publicId: result.public_id });
  } catch (err) {
    console.error("Cloudinary upload failed", err);
    return NextResponse.json({ error: "ছবি আপলোড ব্যর্থ হয়েছে" }, { status: 500 });
  }
}
