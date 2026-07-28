import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { createSupabaseServerClient } from "@/lib/supabase-server";

export async function POST(req: Request) {
  try {
    const supabase =
      await createSupabaseServerClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const {
      data: currentEmployee,
      error: employeeError,
    } = await supabaseAdmin
      .from("users")
      .select("role,status")
      .eq("auth_id", user.id)
      .single();

    if (
      employeeError ||
      !currentEmployee
    ) {
      return NextResponse.json(
        { error: "Access denied" },
        { status: 403 }
      );
    }

    const allowed =
      currentEmployee.status ===
        "Active" &&
      (currentEmployee.role ===
        "ADMIN" ||
        currentEmployee.role ===
          "Gérant");

    if (!allowed) {
      return NextResponse.json(
        { error: "Access denied" },
        { status: 403 }
      );
    }

    const {
      id,
      first_name,
      last_name,
      email,
      phone,
      role,
      date_joined,
    } = await req.json();

    const { error } =
      await supabaseAdmin
        .from("users")
        .update({
          first_name,
          last_name,
          email,
          phone,
          role,
          date_joined,
        })
        .eq("id", id);

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "Server Error" },
      { status: 500 }
    );
  }
}