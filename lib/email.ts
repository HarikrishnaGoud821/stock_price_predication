import nodemailer from "nodemailer";

// Read from your environment variables
const EMAIL_USER = process.env.EMAIL_USER;
const EMAIL_PASS = process.env.EMAIL_PASS;
const NODE_ENV = process.env.NODE_ENV;

// Skip email sending only if credentials are missing
const isDevelopment = !EMAIL_USER || !EMAIL_PASS;

// Create transporter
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

  // Verify connection at startup
  transporter.verify((error, success) => {
    if (error) {
      console.error("❌ Email transporter error:", error.message);
      console.log("📧 Falling back to development mode (console logging)");
    } else {
      console.log("✅ Email transporter ready");
    }
  });
}

// Function to send OTP
export const sendOtpEmail = async (to: string, otp: string) => {
  try {
    if (isDevelopment) {
      // Development mode - just log the OTP
      console.log("\n");
      console.log("═══════════════════════════════════════════════════");
      console.log("📧 [DEVELOPMENT MODE - EMAIL NOT SENT]");
      console.log("═══════════════════════════════════════════════════");
      console.log(`To: ${to}`);
      console.log(`Subject: Your OTP for Stock App Registration`);
      console.log(`---`);
      console.log(`Your OTP: ${otp}`);
      console.log(`Expires in: 10 minutes`);
      console.log("═══════════════════════════════════════════════════\n");
      
      return { 
        success: true, 
        messageId: "dev-mode", 
        message: "OTP logged to console (development mode)" 
      };
    }

    if (!transporter) {
      throw new Error("Email transporter not initialized");
    }

    const info = await transporter.sendMail({
      from: `"Stock App" <${EMAIL_USER}>`,
      to,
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

    console.log("✅ OTP email sent successfully to:", to);
    return { success: true, messageId: info.messageId };
  } catch (err) {
    console.error("❌ Error sending OTP email:", err);
    throw err;
  }
};