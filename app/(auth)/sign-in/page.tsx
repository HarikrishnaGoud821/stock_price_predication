'use client';

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import InputField from "@/components/forms/InputField";
import FooterLink from "@/components/forms/FooterLink";
import { signInWithEmail } from "@/lib/actions/auth.actions";
import { toast } from "sonner";

interface SignInFormData {
  email: string;
  password: string;
}

export default function SignIn() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<SignInFormData>({
    defaultValues: {
      email: '',
      password: '',
    }
  });

  const onSubmit = async (data: SignInFormData) => {
    try {
      setIsLoading(true);
      console.log('[Sign In] Attempting login for:', data.email);
      
      const result = await signInWithEmail(data);
      console.log('[Sign In] Login result:', result);

      if (result.success) {
        console.log('[Sign In] Login successful, redirecting to dashboard');
        toast.success('Welcome back! Redirecting to dashboard...');
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Redirect to dashboard or home
        await router.push('/');
      } else {
        console.error('[Sign In] Login failed:', result.error);
        toast.error(result.error || 'Failed to sign in');
      }
    } catch (error) {
      console.error('[Sign In] Exception:', error);
      toast.error(error instanceof Error ? error.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <h1 className="form-title">Sign In to Your Account</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <InputField
          name="email"
          label="Email"
          placeholder="you@example.com"
          type="email"
          register={register}
          error={errors.email}
          validation={{
            required: "Email is required",
            pattern: {
              value: /^\w+@\w+\.\w+$/,
              message: "Please enter a valid email"
            }
          }}
        />

        <InputField
          name="password"
          label="Password"
          placeholder="Enter your password"
          type="password"
          register={register}
          error={errors.password}
          validation={{
            required: "Password is required",
            minLength: {
              value: 8,
              message: "Password must be at least 8 characters"
            }
          }}
        />

        <Button 
          type="submit" 
          disabled={isLoading} 
          className="yellow-btn w-full mt-5"
        >
          {isLoading ? 'Signing in...' : 'Sign In'}
        </Button>

        <FooterLink 
          text="Don't have an account?" 
          linkText="Sign up" 
          href="/sign-up" 
        />
      </form>
    </>
  );
}