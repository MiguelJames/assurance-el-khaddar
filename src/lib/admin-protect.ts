import { supabaseAdmin } from "@/lib/supabase-admin";

export async function verifyAdmin(authId: string) {
  const { data, error } = await supabaseAdmin
    .from("users")
    .select("role,status")
    .eq("auth_id", authId)
    .single();

  if (error || !data) {
    return false;
  }

  return (
    data.status === "Active" &&
    (data.role === "ADMIN" ||
      data.role === "Gérant")
  );
}