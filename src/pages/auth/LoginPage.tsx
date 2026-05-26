import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth } from "@/hooks/useAuth";
import { LoginRequest } from "@/types/auth";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, Eye, EyeOff } from "lucide-react";


const loginSchema = z.object({
  loginId: z.string().min(1, { message: "Email or Phone is required" }),
  password: z.string().min(1, { message: "Password is required" }),
});

const LoginPage: React.FC = () => {
  const { login, isLoggingIn, loginError } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [googleAuthError, setGoogleAuthError] = useState<string | null>(null);
  const navigate = useNavigate();
  const [, setServerResponse] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [, setError] = useState<string | null>(null);

  const togglePasswordVisibility = () => {
    setShowPassword((prev) => !prev);
  };

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginRequest>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      loginId: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginRequest) => {
    try {
      const payload = {
        ...data,
        loginId: data.loginId.toLowerCase(),
      };
      await login(payload);
    } catch (error: any) {
      let message = "Failed to login. Please check your credentials and try again.";

      if (error?.response?.data) {
        message = error.response.data.message || message;

        if (Array.isArray(error.response.data.errors)) {
          message = error.response.data.errors.join(", ");
        }
      }

      setError(message);
    }
  };


  return (
    <div className="flex min-h-screen">
      {/* Left Side: Image */}
      <div className="hidden sm:block sm:w-1/2 bg-cover bg-center">
        {/* <img src="/assets/images/login_image.jpeg" alt="" /> */}
      </div>
      {/* Right Side: Login Form */}
      <div
        className="w-full sm:w-1/2 flex justify-center items-center min-h-screen bg-gray-50 p-6"
        style={{ backgroundColor: "#EAF0FF" }}
      >
        {/* Overlay for Google Auth Loading */}
        {isLoading && (
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100vw',
              height: '100vh',
              background: 'rgba(0,0,0,0.3)',
              zIndex: 50,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexDirection: 'column',
            }}
          >
            <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mb-6"></div>
            <span className="text-white text-xl font-semibold drop-shadow-lg">Authenticating with Google...</span>
          </div>
        )}
        <div className="w-full max-w-md">
          <h2 className="text-2xl font-bold text-center mb-2">Admin login</h2>

          <form onSubmit={handleSubmit(onSubmit)}>
            {/* Display login error */}
            {loginError && (
              <Alert className="mb-4 bg-red-50 text-red-800 border-red-200">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  {loginError?.response?.data?.message ??
                    "Failed to login. Please check your credentials and try again."}
                </AlertDescription>
              </Alert>
            )}


            <div className="grid gap-4">
              {/* Email or Phone Input */}
              <div className="grid gap-2">
                <Label htmlFor="loginId">Email or Phone</Label>
                <Input
                  id="loginId"
                  type="text"
                  placeholder="example@example.com"
                  {...register("loginId")}
                  className={errors.loginId ? "border-red-500" : ""}
                />
                {errors.loginId && (
                  <p className="text-red-500 text-sm">
                    {errors.loginId.message}
                  </p>
                )}
              </div>

              {/* Password Input */}
              <div className="grid gap-2 relative">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                  <Link
                    to="/auth/forgot-password"
                    className="text-sm text-blue-600 hover:text-blue-800"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    {...register("password")}
                    className={errors.password ? "border-red-500" : ""}
                  />
                  <button
                    type="button"
                    onClick={togglePasswordVisibility}
                    className="absolute inset-y-0 right-3 flex items-center text-gray-500 hover:text-gray-700"
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-red-500 text-sm">
                    {errors.password.message}
                  </p>
                )}
              </div>
            </div>

            {/* Submit Button */}
            <Button
              className="w-full mt-6"
              type="submit"
              disabled={isLoggingIn}
            >
              {isLoggingIn ? "Logging in..." : "Login"}
            </Button>
          </form>

        
        </div>
      </div>
    </div>
  );
};

export default LoginPage;


