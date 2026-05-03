import "server-only";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error("Supabase env varijable nedostaju");
}

// Server-only client sa service role ključem (zaobilazi RLS)
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

export type Bucket = "services" | "gallery" | "blog";

/**
 * Upload-uje fajl na Supabase Storage i vraća javni URL.
 */
export async function uploadImage(
  bucket: Bucket,
  fileName: string,
  fileBuffer: Buffer,
  contentType: string
): Promise<string> {
  const { error } = await supabaseAdmin.storage
    .from(bucket)
    .upload(fileName, fileBuffer, {
      contentType,
      upsert: true,
      cacheControl: "31536000",
    });
  
  if (error) {
    console.error(`Greška pri upload-u na ${bucket}:`, error);
    throw new Error(`Upload nije uspeo: ${error.message}`);
  }
  
  const { data } = supabaseAdmin.storage
    .from(bucket)
    .getPublicUrl(fileName);
  
  return data.publicUrl;
}

/**
 * Briše fajl iz Supabase Storage-a.
 */
export async function deleteImage(
  bucket: Bucket,
  fileName: string
): Promise<void> {
  const { error } = await supabaseAdmin.storage
    .from(bucket)
    .remove([fileName]);
  
  if (error) {
    console.error(`Greška pri brisanju iz ${bucket}:`, error);
    // Ne baca error — slika koja ne postoji nije kritičan problem
  }
}

/**
 * Iz pun URL-a slike izvlači ime fajla.
 */
export function extractFileNameFromUrl(url: string): string | null {
  const match = url.match(/\/(?:services|gallery|blog)\/([^?]+)/);
  return match?.[1] ?? null;
}