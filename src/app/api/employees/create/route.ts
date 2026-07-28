import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    console.log("BODY:", body);

    const {
      firstName,
      lastName,
      email,
      phone,
      role,
      dateJoined,
    } = body;

    const { data: authUser, error: authError } =
      await supabaseAdmin.auth.admin.createUser({
        email,
        password: "Welcome123!",
        email_confirm: true,
      });

    console.log("AUTH USER:", authUser);
    console.log("AUTH ERROR:", authError);

    if (authError) {
      return NextResponse.json(
        { error: authError.message },
        { status: 400 }
      );
    }

    const { error: userError } =
await supabaseAdmin.from("users").insert({
  first_name: firstName,
  last_name: lastName,
  email,
  phone,
  role,
  status: "Active",
  date_joined: dateJoined,
  auth_id: authUser.user.id,
  must_change_password: true,
});

    console.log("USER ERROR:", userError);

    if (userError) {
      return NextResponse.json(
        { error: userError.message },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      temporaryPassword: "Welcome123!",
    });
  } catch (error) {
    console.error("SERVER ERROR:", error);

    return NextResponse.json(
      { error: "Server Error" },
      { status: 500 }
    );
  }
}