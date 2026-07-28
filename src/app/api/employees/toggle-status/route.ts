import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const { id, status } = body;

    if (!id) {
      return NextResponse.json(
        {
          error: "Employee ID is required",
        },
        {
          status: 400,
        }
      );
    }

    const newStatus =
      status === "Active"
        ? "Inactive"
        : "Active";

    const { data, error } = await supabaseAdmin
      .from("users")
      .update({
        status: newStatus,
      })
      .eq("id", id)
      .select()
      .single();

    if (error) {
      return NextResponse.json(
        {
          error: error.message,
        },
        {
          status: 400,
        }
      );
    }

    return NextResponse.json({
      success: true,
      employee: data,
      status: newStatus,
      message:
        newStatus === "Active"
          ? "Employee activated successfully"
          : "Employee deactivated successfully",
    });
  } catch (error) {
    console.error("TOGGLE STATUS ERROR:", error);

    return NextResponse.json(
      {
        error: "Server Error",
      },
      {
        status: 500,
      }
    );
  }
}