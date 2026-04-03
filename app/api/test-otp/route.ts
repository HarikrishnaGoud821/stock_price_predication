import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const email = request.nextUrl.searchParams.get("email");

    if (!email) {
      return NextResponse.json(
        { success: false, error: "Email parameter is required. Usage: /api/test-otp?email=test@example.com" },
        { status: 400 }
      );
    }

    // Call the send-otp API
    const response = await fetch(`${process.env.BETTER_AUTH_URL || "http://localhost:3000"}/api/send-otp`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email }),
    });

    const data = await response.json();

    return NextResponse.json({
      success: data.success,
      message: data.message,
      email,
      note: "Check the server console for OTP in development mode",
      response: data,
    });
  } catch (error) {
    console.error("Test OTP error:", error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Failed to test OTP" },
      { status: 500 }
    );
  }
}
