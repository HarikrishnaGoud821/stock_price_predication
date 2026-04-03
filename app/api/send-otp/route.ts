import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";
import clientPromise from "@/lib/mongodb";

const EMAIL_USER = process.env.EMAIL_USER;
const EMAIL_PASS = process.env.EMAIL_PASS;
const NODE_ENV = process.env.NODE_ENV;

// Skip email sending only if credentials are missing
const isDevelopment = !EMAIL_USER || !EMAIL_PASS;

// Create transporter only if credentials are available
let transporter: nodemailer.Transporter | null = null;

if (!isDevelopment) {
  transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 587,
    secure: false,
    auth: {
      user: EMAIL_USER,
      pass: EMAIL_PASS,
    },
  });

  // Test the connection
  console.log("🔧 Testing email transporter connection...");
  transporter.verify((error, success) => {
    if (error) {
      console.error("❌ Email transporter verification failed:", error.message);
    } else {
      console.log("✅ Email transporter verified successfully");
    }
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email: rawEmail } = body;
    const email = rawEmail?.toLowerCase().trim();

    console.log("\n📧 OTP Request received for:", email);
    console.log("Environment - NODE_ENV:", NODE_ENV);
    console.log("Email configured:", !!EMAIL_USER && !!EMAIL_PASS);
    console.log("Development mode:", isDevelopment);

    if (!email) {
      return NextResponse.json(
        { success: false, error: "Email is required" },
        { status: 400 }
      );
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // Save OTP to MongoDB
    const client = await clientPromise;
    const db = client.db("stock_app");
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    await db.collection("otps").updateOne(
      { email },
      {
        $set: {
          email,
          otp,
          createdAt: new Date(),
          expiresAt,
        },
      },
      { upsert: true }
    );

    // Send OTP email
    if (isDevelopment) {
      // Development mode - log to console
      console.log("\n");
      console.log("═══════════════════════════════════════════════════");
      console.log("📧 [DEVELOPMENT MODE - EMAIL NOT SENT]");
      console.log("═══════════════════════════════════════════════════");
      console.log(`To: ${email}`);
      console.log(`Subject: Your OTP for Stock App Registration`);
      console.log(`---`);
      console.log(`🔐 Your OTP: ${otp}`);
      console.log(`⏱️ Expires in: 10 minutes`);
      console.log("═══════════════════════════════════════════════════\n");
      
      return NextResponse.json({
        success: true,
        message: "OTP saved to database (development mode - check console for OTP)",
        otp, // Return OTP in development for testing
        email,
      });
    }

    // Production mode - send email
    if (!transporter) {
      console.error("❌ Transporter is null - email credentials may be missing");
      return NextResponse.json(
        { success: false, error: "Email service not configured" },
        { status: 500 }
      );
    }

    console.log("📧 Sending email to:", email);
    const info = await transporter.sendMail({
      from: `"Stock App" <${EMAIL_USER}>`,
      to: email,
      subject: "Your OTP for Stock App Registration",
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f5f5f5;">
          <div style="background-color: white; border-radius: 8px; padding: 30px; max-width: 500px; margin: 0 auto;">
            <h2 style="color: #333; margin-bottom: 20px;">Stock App Registration</h2>
            <p style="color: #666; margin-bottom: 20px;">Your OTP for registration is:</p>
            <div style="background-color: #f0f0f0; border-radius: 8px; padding: 20px; text-align: center; margin-bottom: 20px;">
              <h1 style="color: #007bff; letter-spacing: 5px; font-size: 36px; margin: 0;">${otp}</h1>
            </div>
            <p style="color: #666; margin-bottom: 10px;">⏱️ This OTP will expire in 10 minutes.</p>
            <p style="font-size: 12px; color: #999; margin-top: 20px;">If you didn't request this OTP, please ignore this email.</p>
          </div>
        </div>
      `,
    });

    console.log("✅ Email sent successfully!");
    console.log("   Message ID:", info.messageId);
    console.log("   Response:", info.response);

    return NextResponse.json({
      success: true,
      message: "OTP sent to your email",
    });
  } catch (error) {
    console.error("❌ Error sending OTP:", error);
    const errorMessage = error instanceof Error ? error.message : "Failed to send OTP";
    console.error("Error details:", errorMessage);
    
    // Log full error for debugging
    if (error instanceof Error && error.stack) {
      console.error("Stack trace:", error.stack);
    }
    
    return NextResponse.json(
      { success: false, error: errorMessage },
      { status: 500 }
    );
  }
}
