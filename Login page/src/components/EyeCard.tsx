
import { useState } from "react";
import { Eye } from "./Eye";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Label } from "./ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { createClient } from "@supabase/supabase-js";
import { projectId, publicAnonKey } from "../utils/supabase/info";

function Eyes() {
  return (
    <div className="relative shrink-0" data-name="eyes">
      <div className="box-border content-stretch flex flex-row gap-1 items-center justify-center p-0 relative">
        <Eye isRightEye={false} />
        <Eye isRightEye={true} />
      </div>
    </div>
  );
}

function Monster() {
  return (
    <div
      className="bg-[var(--cookie-monster-blue)] relative shrink-0 h-[280px] w-full overflow-clip"
      data-name="monster"
    >
      <div className="flex flex-col items-center justify-center overflow-clip relative size-full">
        <div className="box-border content-stretch flex flex-col gap-2 items-center justify-center px-[22px] py-[60px] relative">
          <Eyes />
        </div>
      </div>
    </div>
  );
}

function AuthForm() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resetEmail, setResetEmail] = useState("");
  const [resetLoading, setResetLoading] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);
  const [resetError, setResetError] = useState<string | null>(null);

  const supabase = createClient(
    `https://${projectId}.supabase.co`,
    publicAnonKey
  );

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError(null);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin,
        }
      });
      if (error) throw error;
    } catch (err: any) {
      console.error("Google sign-in error:", err);
      setError(err.message || "Failed to sign in with Google");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetLoading(true);
    setResetError(null);
    setResetSuccess(false);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(resetEmail, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) throw error;
      setResetSuccess(true);
    } catch (err: any) {
      console.error("Password reset error:", err);
      setResetError(err.message || "Failed to send reset email");
    } finally {
      setResetLoading(false);
    }
  };

  const handleGuestLogin = () => {
    console.log("Continuing as guest");
    // Handle guest login - you can navigate to the app or set a guest flag
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (isLogin) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        console.log("Login successful:", data);
      } else {
        if (password !== confirmPassword) {
          throw new Error("Passwords do not match");
        }
        
        const response = await fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-8c78ca1d/signup`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${publicAnonKey}`,
            },
            body: JSON.stringify({ email, password }),
          }
        );

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || "Sign up failed");
        }

        const data = await response.json();
        console.log("Sign up successful:", data);
        
        // Auto-login after signup
        const { error: loginError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (loginError) throw loginError;
      }
    } catch (err: any) {
      console.error("Authentication error:", err);
      setError(err.message || "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative shrink-0 w-full" data-name="auth-form">
      <div className="box-border content-stretch flex flex-col gap-6 items-start justify-start px-0 py-[9px] relative w-full">
        <div className="w-full">
          <h2 className="font-['Inter:Bold',_sans-serif] text-[32px] leading-[38px] text-[#000000]">
            {isLogin ? "Welcome to Familfy" : "Create Account"}
          </h2>
          <p className="font-['Inter:Medium',_sans-serif] text-[14px] text-[#666] mt-1">
            {isLogin ? "Login to continue" : "Sign up to get started"}
          </p>
        </div>

        {error && (
          <div className="w-full p-3 bg-red-50 border border-red-200 rounded-md">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="w-full space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email" className="text-[#000000]">
              Email
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="your.email@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={loading}
              className="bg-white border-[#0062ad]/20 focus:border-[var(--cookie-monster-blue)] focus:ring-[var(--cookie-monster-blue)]"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="password" className="text-[#000000]">
                Password
              </Label>
              {isLogin && (
                <Dialog>
                  <DialogTrigger asChild>
                    <button
                      type="button"
                      className="font-['Inter:Medium',_sans-serif] text-[12px] text-[var(--cookie-monster-blue)] hover:underline"
                    >
                      Forgot password?
                    </button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                      <DialogTitle>Reset Password</DialogTitle>
                      <DialogDescription>
                        Enter your email address and we'll send you a link to reset your password.
                      </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleForgotPassword} className="space-y-4 mt-4">
                      {resetSuccess ? (
                        <div className="p-3 bg-green-50 border border-green-200 rounded-md">
                          <p className="text-sm text-green-600">
                            Password reset email sent! Check your inbox.
                          </p>
                        </div>
                      ) : (
                        <>
                          {resetError && (
                            <div className="p-3 bg-red-50 border border-red-200 rounded-md">
                              <p className="text-sm text-red-600">{resetError}</p>
                            </div>
                          )}
                          <div className="space-y-2">
                            <Label htmlFor="resetEmail">Email</Label>
                            <Input
                              id="resetEmail"
                              type="email"
                              placeholder="your.email@example.com"
                              value={resetEmail}
                              onChange={(e) => setResetEmail(e.target.value)}
                              required
                              disabled={resetLoading}
                            />
                          </div>
                          <Button
                            type="submit"
                            disabled={resetLoading}
                            className="w-full bg-[var(--cookie-monster-blue)] hover:bg-[#004d8a] text-white"
                          >
                            {resetLoading ? "Sending..." : "Send Reset Link"}
                          </Button>
                        </>
                      )}
                    </form>
                  </DialogContent>
                </Dialog>
              )}
            </div>
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={loading}
              className="bg-white border-[#0062ad]/20 focus:border-[var(--cookie-monster-blue)] focus:ring-[var(--cookie-monster-blue)]"
            />
          </div>

          {!isLogin && (
            <div className="space-y-2">
              <Label htmlFor="confirmPassword" className="text-[#000000]">
                Confirm Password
              </Label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                disabled={loading}
                className="bg-white border-[#0062ad]/20 focus:border-[var(--cookie-monster-blue)] focus:ring-[var(--cookie-monster-blue)]"
              />
            </div>
          )}

          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-[var(--cookie-monster-blue)] hover:bg-[#004d8a] text-white mt-6"
          >
            {loading ? "Loading..." : isLogin ? "Login" : "Sign Up"}
          </Button>
        </form>

        <div className="relative w-full">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-300"></div>
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-[var(--cream-background)] px-2 text-gray-500">Or</span>
          </div>
        </div>

        <Button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={loading}
          className="w-full bg-white hover:bg-gray-50 text-[#000000] border border-gray-300 flex items-center justify-center gap-3"
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M17.64 9.20443C17.64 8.56625 17.5827 7.95262 17.4764 7.36353H9V10.8449H13.8436C13.635 11.9699 13.0009 12.9231 12.0477 13.5613V15.8194H14.9564C16.6582 14.2526 17.64 11.9453 17.64 9.20443Z" fill="#4285F4"/>
            <path d="M8.99976 18C11.4298 18 13.467 17.1941 14.9561 15.8195L12.0475 13.5613C11.2416 14.1013 10.2107 14.4204 8.99976 14.4204C6.65567 14.4204 4.67158 12.8372 3.96385 10.71H0.957031V13.0418C2.43794 15.9831 5.48158 18 8.99976 18Z" fill="#34A853"/>
            <path d="M3.96409 10.7098C3.78409 10.1698 3.68182 9.59301 3.68182 8.99983C3.68182 8.40665 3.78409 7.82983 3.96409 7.28983V4.95801H0.957273C0.347727 6.17301 0 7.54755 0 8.99983C0 10.4521 0.347727 11.8267 0.957273 13.0417L3.96409 10.7098Z" fill="#FBBC05"/>
            <path d="M8.99976 3.57955C10.3211 3.57955 11.5075 4.03364 12.4402 4.92545L15.0216 2.34409C13.4629 0.891818 11.4257 0 8.99976 0C5.48158 0 2.43794 2.01682 0.957031 4.95818L3.96385 7.29C4.67158 5.16273 6.65567 3.57955 8.99976 3.57955Z" fill="#EA4335"/>
          </svg>
          {loading ? "Signing in..." : "Continue with Google"}
        </Button>

        <Button
          type="button"
          onClick={handleGuestLogin}
          disabled={loading}
          variant="outline"
          className="w-full bg-transparent hover:bg-[var(--cookie-monster-blue)]/5 text-[var(--cookie-monster-blue)] border-[var(--cookie-monster-blue)]/30 hover:border-[var(--cookie-monster-blue)]"
        >
          Continue as Guest
        </Button>

        <div className="w-full text-center">
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="font-['Inter:Medium',_sans-serif] text-[14px] text-[var(--cookie-monster-blue)] hover:underline"
          >
            {isLogin
              ? "Don't have an account? Sign up"
              : "Already have an account? Login"}
          </button>
        </div>
      </div>
    </div>
  );
}

export function EyeCard() {
  return (
    <div className="bg-[var(--cream-background)] relative w-full max-w-[458px]">
      <div className="flex flex-col justify-center overflow-clip relative size-full">
        <div className="box-border content-stretch flex flex-col gap-4 items-start justify-center p-[18px] relative">
          <Monster />
          <div className="w-full px-4 pb-4">
            <AuthForm />
          </div>
        </div>
      </div>
    </div>
  );
}
