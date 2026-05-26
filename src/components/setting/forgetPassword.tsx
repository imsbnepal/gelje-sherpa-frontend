import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuthStore } from "@/store/authStore";
import { OtpEmailVerify, OtpVerify, PasswordReset } from "@/api/user";
import { ForgotPasswordRequest } from "@/types/auth";
let timerInterval: NodeJS.Timeout | null = null;

interface ForgotPasswordProps {
  isFromVault?: boolean;
}

const ForgetPassword: React.FC<ForgotPasswordProps> = () => {
  const location = useLocation();
  const isFromVault = location.state?.isFromVault ?? false;
  const { logout } = useAuthStore();
  const navigate = useNavigate();
  const [email, setEmail] = useState(localStorage.getItem("email") || "");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isOtpSent, setIsOtpSent] = useState(JSON.parse(localStorage.getItem("isOtpSent") || "false"));
  const [isOtpVerified, setIsOtpVerified] = useState(false);
  const [timer, setTimer] = useState(parseInt(localStorage.getItem("timer") || "0", 10));
  const [isLoading, setIsLoading] = useState(false);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const [accessToken, setAccessToken] = useState(localStorage.getItem("accessToken") || "");

  const requestPasswordChange: ForgotPasswordRequest = {
    password,
    rePassword: confirmPassword,
  };

  const handleSendOtp = () => {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@(gmail|yahoo)\.com$/i;
    if (!emailRegex.test(email)) {
      toast.error("Please enter a valid email address.");
      return;
    }
    if (email) {
      setIsLoading(true);
      console.log(`Sending OTP to ${email}`);
      OtpEmailVerify(email)
        .then(() => {
          toast.success("OTP sent successfully. Please check your email.");
          setIsOtpSent(true);
          setIsLoading(false);
          setTimer(120);
          const interval = setInterval(() => {
            setTimer((prev) => {
              if (prev <= 1) {
                clearInterval(interval);
                return 0;
              }
              return prev - 1;
            });
          }, 1000);
        })
        .catch((error) => {
          setIsLoading(false);
          toast.error(error.response?.data?.message || "Failed to send OTP. Please try again.");
        })
    } else {
      toast.error("Please enter a valid email address.");
    }
  };
  const handleVerifyOtp = () => {

    if (email && otp) {
      setIsLoading(true);
      OtpVerify(email, otp)
        .then((response) => {
          setAccessToken(response?.accessToken?.token || "");
          setIsOtpVerified(true);
          if (isFromVault && isAuthenticated) {
            navigate("/home/vault/change-password", { state: { isForPasswordReset: true } });
          }
          setIsOtpSent(false);
          setIsLoading(false);
          console.log(`Verifying OTP: ${otp}`);
          toast.success("OTP Verified Successfully!");
        })
        .catch((error) => {
          setIsLoading(false);
          console.error("Error verifying OTP:", error);
          toast.error(error.response?.data?.message || "Failed to verify OTP. Please try again.");
        });
    } else {
      toast.error("Please enter the OTP.");
    }
  };


  const handleChangePassword = () => {
    if (!accessToken) {
      toast.error("Token is missing or Expired to change your password.");
      return;
    }
    if (password.length < 8) {
      return toast.error("Password must be at least 8 characters long.");
    }
    if (confirmPassword.length < 8) {
      return toast.error("Confirm Password must be at least 8 characters long.");
    }
    if (password && confirmPassword) {

      if (password === confirmPassword) {
        setIsLoading(true);
        PasswordReset(accessToken, email, requestPasswordChange)
          .then(() => {
            toast.success("Password changed successfully!");
            setEmail("");
            setOtp("");
            setPassword("");
            setConfirmPassword("");
            setIsOtpSent(false);
            setIsOtpVerified(false);
            setIsLoading(false);
            logout();
            navigate("/login");
          })
          .catch((error) => {
            setIsLoading(false);
            console.error("Error changing password:", error);
            toast.error(error.response?.data?.message || "Failed to change password. Please try again.");
          });
      } else {
        toast.error("Passwords do not match.");
      }
    } else {
      toast.error("Please fill in all fields.");
    }
  };

  useEffect(() => {
    localStorage.setItem("email", email);
    localStorage.setItem("isOtpSent", JSON.stringify(isOtpSent));
    localStorage.setItem("isOtpVerified", JSON.stringify(isOtpVerified));
    localStorage.setItem("accessToken", accessToken);
    localStorage.setItem("timer", timer.toString());

    // Set a 2-minute timer to clear all localStorage items related to forget password
    setTimeout(() => {
      if (timer === 0) {
        localStorage.removeItem("email");
        localStorage.removeItem("isOtpSent");
        localStorage.removeItem("isOtpVerified");
        localStorage.removeItem("accessToken");
        localStorage.removeItem("timer");
      }
    }, 120000);

    if (timer > 0) {
      timerInterval = setInterval(() => {
        setTimer((prev) => {
          if (prev <= 1) {
            clearInterval(timerInterval!);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      clearInterval(timerInterval!);
    };
  }, [email, isOtpSent, isOtpVerified, accessToken, timer]);



  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds < 10 ? "0" : ""}${remainingSeconds}`;
  };



  return (
    <div className="flex justify-center items-center h-screen bg-gray-100">
      <Card className="w-full max-w-md p-4">
        <CardContent>
          <h2 className="text-xl font-bold text-center mb-4">Forget Password</h2>
          {!isOtpVerified && (
            <div className="mb-4">
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                Email Address
              </label>
              <Input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full"
              />
              <Button
                onClick={handleSendOtp}
                className="w-full bg-blue-500 text-white py-2 rounded-md hover:bg-blue-600 mt-2"
                disabled={timer > 0 || isLoading}
              >
                {isLoading ? "Sending..." : timer > 0 ? `Resend OTP in ${formatTime(timer)}` : "Send"}
              </Button>
            </div>
          )}

          {(isOtpSent) && (
            <div className="mt-4">
              <label htmlFor="otp" className="block text-sm font-medium text-gray-700">
                Enter OTP
              </label>
              <Input
                id="otp"
                type="text"
                placeholder="Enter the OTP"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className="mt-1 w-full"
              />
              <Button
                onClick={handleVerifyOtp}
                className="w-full mt-4 bg-green-500 text-white py-2 rounded-md hover:bg-green-600"
              >
                {isLoading ? "Verifying..." : "Verify OTP"}
              </Button>
            </div>
          )}

          {(isOtpVerified && !isFromVault) && (
            <div className="mt-4">
              <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                Enter New Password
              </label>
              <Input
                id="password"
                type="password"
                placeholder="Enter your new password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 w-full"

              />
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mt-2">
                Confirm New Password
              </label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="Confirm your new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="mt-1 w-full"

              />
              <Button
                onClick={handleChangePassword}
                className="w-full mt-4 bg-green-500 text-white py-2 rounded-md hover:bg-green-600"
              >
                {isLoading ? "Changing Password..." : "Change Password"}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ForgetPassword;
