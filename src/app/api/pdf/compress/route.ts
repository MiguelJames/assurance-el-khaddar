import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    console.log("STEP 1");

    console.log(
      "CONTENT TYPE:",
      req.headers.get("content-type")
    );

    console.log("STEP 2");

    const formData = await req.formData();

    console.log("STEP 3");

    const file = formData.get("file");

    console.log("FILE:", file);

    return NextResponse.json({
      success: true,
    });
  } catch (error: any) {
    console.error("FULL ERROR:", error);

    return NextResponse.json(
      {
        error: error.message,
      },
      { status: 500 }
    );
  }
}