import { createClient } from "@supabase/supabase-js";

// Initialize Supabase Admin client for backend operations
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

export class StorageService {
  private bucket = "procurement_docs";

  /**
   * Upload a file to storage
   */
  async uploadFile(
    path: string,
    fileBody: ArrayBuffer | Buffer | string,
    contentType: string = "application/pdf"
  ): Promise<string | null> {
    const { data, error } = await supabase.storage
      .from(this.bucket)
      .upload(path, fileBody, {
        contentType,
        upsert: true,
      });

    if (error) {
      console.error("Storage Upload Error:", error);
      throw error;
    }

    return this.getPublicUrl(path);
  }

  /**
   * Get public URL for a file
   */
  getPublicUrl(path: string): string {
    const { data } = supabase.storage.from(this.bucket).getPublicUrl(path);
    return data.publicUrl;
  }
}
