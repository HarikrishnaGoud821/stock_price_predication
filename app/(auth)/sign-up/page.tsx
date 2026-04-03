'use client';

import { useForm } from "react-hook-form";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import InputField from "@/components/forms/InputField";
import SelectField from "@/components/forms/SelectField";
import { INVESTMENT_GOALS, PREFERRED_INDUSTRIES, RISK_TOLERANCE_OPTIONS } from "@/lib/constants";
import { CountrySelectField } from "@/components/forms/CountrySelectField";
import FooterLink from "@/components/forms/FooterLink";
import { signUpWithEmail, requestOtpViaApi, verifyOtpAndRegister } from "@/lib/actions/auth.actions";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

interface SignUpFormData {
  fullName: string;
  email: string;
  password: string;
  country: string;
  investmentGoals: string;
  riskTolerance: string;
  preferredIndustry: string;
  otp?: string;
}

const SignUp = () => {
  const router = useRouter();
  const [otpSent, setOtpSent] = useState(false);
  const [otpRequesting, setOtpRequesting] = useState(false);
  const [emailForOtp, setEmailForOtp] = useState("");

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
    watch,
  } = useForm<SignUpFormData>({
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      country: 'US',
      investmentGoals: 'Growth',
      riskTolerance: 'Medium',
      preferredIndustry: 'Technology',
      otp: '',
    },
    mode: 'onBlur',
  });

  const watchEmail = watch('email');

  const handleRequestOtp = async () => {
    if (!watchEmail) {
      toast.error('Please enter your email first');
      return;
    }

    setOtpRequesting(true);
    try {
      const normalizedEmail = watchEmail.toLowerCase().trim();
      const result = await requestOtpViaApi(normalizedEmail);
      if (result.success) {
        setOtpSent(true);
        setEmailForOtp(normalizedEmail);
        toast.success('OTP sent! Check your email inbox (and spam folder)');
      } else {
        toast.error(result.error || 'Failed to send OTP');
      }
    } catch (error) {
      toast.error('Error requesting OTP');
      console.error(error);
    } finally {
      setOtpRequesting(false);
    }
  };

  const onSubmit = async (data: SignUpFormData) => {
    try {
      if (!otpSent) {
        toast.error('Please request an OTP first');
        return;
      }

      if (!data.otp) {
        toast.error('Please enter the OTP from your email');
        return;
      }

      console.log('[Sign Up] Submitting with email:', emailForOtp, 'OTP:', data.otp);
      
      const result = await verifyOtpAndRegister({
        ...data,
        otp: data.otp as string,
        email: emailForOtp,
      });

      console.log('[Sign Up] Verification result:', result);

      if (result.success) {
        toast.success('Account created successfully! Redirecting to dashboard...');
        console.log('[Sign Up] Account created, about to redirect to home...');
        // Small delay to ensure all auth operations complete
        await new Promise(resolve => setTimeout(resolve, 500));
        console.log('[Sign Up] Calling router.push...');
        await router.push('/');
        console.log('[Sign Up] router.push completed');
      } else {
        console.error('[Sign Up] Registration failed:', result.error);
        toast.error('Registration failed', {
          description: result.error || 'Failed to create an account.',
        });
      }
    } catch (e) {
      console.error('[Sign Up] Exception:', e);
      toast.error('Sign up failed', {
        description: e instanceof Error ? e.message : 'Failed to create an account.',
      });
    }
  };

  return (
    <>
      <h1 className="form-title">Sign Up & Personalize</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <InputField
          name="fullName"
          label="Full Name"
          placeholder="John Doe"
          register={register}
          error={errors.fullName}
          validation={{ required: 'Full name is required', minLength: 2 }}
        />

        <InputField
          name="email"
          label="Email"
          placeholder="contact@jsmastery.com"
          register={register}
          error={errors.email}
          validation={{
            required: 'Email is required',
            pattern: { value: /^\w+@\w+\.\w+$/, message: 'Invalid email address' },
          }}
        />

        <InputField
          name="password"
          label="Password"
          placeholder="Enter a strong password"
          type="password"
          register={register}
          error={errors.password}
          validation={{ required: 'Password is required', minLength: 8 }}
        />

        {/* OTP Request Section */}
        <div className="space-y-3 bg-blue-50 p-4 rounded-lg border border-blue-200">
          <p className="text-sm text-gray-700 font-medium text-center">🔐 Verify Your Email with OTP</p>
          <Button
            type="button"
            onClick={handleRequestOtp}
            disabled={!watchEmail || otpRequesting || otpSent}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white"
          >
            {otpRequesting ? 'Sending OTP...' : otpSent ? '✅ OTP Sent - Check Your Email' : 'Request OTP'}
          </Button>
          
          {otpSent && (
            <InputField
              name="otp"
              label="Enter OTP"
              placeholder="000000"
              register={register}
              error={errors.otp}
              validation={{ required: 'OTP is required', minLength: 6, maxLength: 6 }}
            />
          )}
        </div>

        <CountrySelectField
          name="country"
          label="Country"
          control={control}
          error={errors.country}
          required
        />

        <SelectField
          name="investmentGoals"
          label="Investment Goals"
          placeholder="Select your investment goal"
          options={INVESTMENT_GOALS}
          control={control}
          error={errors.investmentGoals}
          required
        />

        <SelectField
          name="riskTolerance"
          label="Risk Tolerance"
          placeholder="Select your risk level"
          options={RISK_TOLERANCE_OPTIONS}
          control={control}
          error={errors.riskTolerance}
          required
        />

        <SelectField
          name="preferredIndustry"
          label="Preferred Industry"
          placeholder="Select your preferred industry"
          options={PREFERRED_INDUSTRIES}
          control={control}
          error={errors.preferredIndustry}
          required
        />

        <Button type="submit" disabled={isSubmitting || !otpSent} className="yellow-btn w-full mt-5">
          {!otpSent ? 'Request OTP First →' : isSubmitting ? 'Creating Account...' : 'Start Your Investing Journey'}
        </Button>

        <FooterLink text="Already have an account?" linkText="Sign in" href="/sign-in" />
      </form>
    </>
  );
};

export default SignUp;