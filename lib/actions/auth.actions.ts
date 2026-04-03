'use server';

import { auth } from "@/lib/better-auth/auth";
import { inngest } from "@/lib/inngest/client";
import { sendOtpEmail } from "@/lib/email";
import { headers } from "next/headers";
import clientPromise from "@/lib/mongodb";

// ==================== REQUEST OTP (FRONTEND CALLABLE) ====================
export const requestOtpViaApi = async (email: string) => {
  try {
    const response = await fetch(`${process.env.BETTER_AUTH_URL || "http://localhost:3000"}/api/send-otp`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email }),
    });

    const data = await response.json();

    if (!data.success) {
      return { success: false, error: data.error || "Failed to send OTP" };
    }

    console.log(`✅ OTP requested for: ${email}`);
    return { success: true, message: data.message };
  } catch (error) {
    console.error("Failed to request OTP:", error);
    return { success: false, error: error instanceof Error ? error.message : "Failed to request OTP" };
  }
};

// ==================== SIGN UP ====================
export const signUpWithEmail = async ({
    email,
    password,
    fullName,
    country,
    investmentGoals,
    riskTolerance,
    preferredIndustry
}: SignUpFormData) => {
    try {
        if (!auth) throw new Error("Auth instance is not available");
        
        console.log('[Auth] Starting sign up for:', email);
        
        // 1️⃣ Sign up user
        const response = await auth.api.signUpEmail({
            body: { email, password, name: fullName }
        });

        console.log('[Auth] Sign up response:', response);
        
        if (!response) throw new Error("Sign up failed");

        // 2️⃣ Send verification email
        try {
            await auth.api.sendVerificationEmail({ body: { email } });
            console.log('[Auth] Verification email sent');
        } catch (emailError) {
            console.warn("Failed to send verification email:", emailError);
        }

        // 3️⃣ Trigger Inngest event
        try {
            await inngest.send({
                name: 'app/user.created',
                data: { email, name: fullName, country, investmentGoals, riskTolerance, preferredIndustry }
            });
            console.log('[Auth] Inngest event sent');
        } catch (eventError) {
            console.warn("Inngest event failed:", eventError);
        }

        console.log('[Auth] Sign up successful for:', email);
        return { success: true, data: response };
    } catch (e) {
        console.error("[Auth] Sign up failed:", e);
        return { success: false, error: e instanceof Error ? e.message : 'Sign up failed' };
    }
}

// ------------------ SIGN IN ------------------
export const signInWithEmail = async ({ email, password }: SignInFormData) => {
    try {
        if (!auth) throw new Error("Auth instance is not available");
        
        const response = await auth.api.signInEmail({ body: { email, password } });
        return { success: true, data: response };
    } catch (e) {
        console.error("Sign in failed:", e);
        return { success: false, error: e instanceof Error ? e.message : 'Sign in failed' };
    }
}

// ------------------ SIGN OUT ------------------
export const signOut = async () => {
    try {
        if (!auth) throw new Error("Auth instance is not available");
        
        await auth.api.signOut({ headers: await headers() });
        return { success: true };
    } catch (e) {
        console.error("Sign out failed:", e);
        return { success: false, error: e instanceof Error ? e.message : 'Sign out failed' };
    }
}

// ------------------ REQUEST OTP ------------------
export const requestEmailOtp = async (email: string) => {
    try {
        // Generate a 6-digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();

        // Save OTP in MongoDB with 10-minute expiration
        const client = await clientPromise;
        const db = client.db("stock_app");
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes from now
        
        await db.collection("otps").updateOne(
            { email },
            { 
                $set: { 
                    email,
                    otp,
                    createdAt: new Date(),
                    expiresAt
                } 
            },
            { upsert: true }
        );

        // Send OTP email using nodemailer
        await sendOtpEmail(email, otp);
        console.log(`[OTP] Sent to ${email}`);

        return { success: true, otp, message: "OTP sent to your email" };
    } catch (e) {
        console.error("Failed to send OTP:", e);
        return { success: false, error: e instanceof Error ? e.message : "Failed to send OTP" };
    }
}

// ------------------ VERIFY OTP AND REGISTER ------------------
export const verifyOtpAndRegister = async (data: SignUpFormData & { otp: string; email: string }) => {
    try {
        const { email: rawEmail, otp, fullName, password, country, investmentGoals, riskTolerance, preferredIndustry } = data;
        const email = rawEmail.toLowerCase().trim();

        // Verify OTP from database
        const client = await clientPromise;
        const db = client.db("stock_app");
        
        console.log(`[OTP Verification] Looking for OTP with email: ${email}`);
        const otpRecord = await db.collection("otps").findOne({ email });
        
        if (!otpRecord) {
            console.log(`[OTP Verification] No OTP found for email: ${email}`);
            const allOtps = await db.collection("otps").find({}).toArray();
            console.log("[OTP Verification] Available OTPs in database:", allOtps);
            return { success: false, error: "OTP not found. Please request a new OTP." };
        }
        
        console.log(`[OTP Verification] OTP record found for ${email}`, {
            storedOtp: otpRecord.otp,
            providedOtp: otp,
            match: otpRecord.otp === otp,
            expiresAt: otpRecord.expiresAt
        });
        
        if (otpRecord.otp !== otp) {
            return { success: false, error: "Invalid OTP. Please check and try again." };
        }
        
        // Check if OTP is expired
        const now = new Date();
        if (now > otpRecord.expiresAt) {
            await db.collection("otps").deleteOne({ email });
            return { success: false, error: "OTP has expired. Please request a new OTP." };
        }

        // Proceed with signup
        const response = await signUpWithEmail({ email, password, fullName, country, investmentGoals, riskTolerance, preferredIndustry });

        if (!response.success) throw new Error(response.error || "Registration failed");

        // Delete OTP after successful verification
        await db.collection("otps").deleteOne({ email });
        
        // Auto-signin the user after registration
        console.log(`[OTP Verification] Auto-signing in user: ${email}`);
        const signInResult = await signInWithEmail({ email, password });
        console.log(`[OTP Verification] Auto-signin result:`, signInResult);

        return { success: true, data: response.data };
    } catch (e) {
        console.error("OTP verification or registration failed:", e);
        return { success: false, error: e instanceof Error ? e.message : "OTP verification or registration failed" };
    }
}

// All functions are exported at the top with 'export const'