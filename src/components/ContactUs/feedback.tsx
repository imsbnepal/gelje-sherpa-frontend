import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { contactUs } from "@/api/contactfeedback";
import { useAuthStore } from "@/store/authStore";
import BackButton from "@/components/global/backbutton";
import {
  Mail,
  Phone,
  User,
  MessageSquare,
  Send,
} from "lucide-react";

const Feedback: React.FC = () => {
  const user = useAuthStore((state) => state.user);

  const [isLoading, setIsLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });

  const [errors, setErrors] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });

  useEffect(() => {
    setFormData({
      name: user?.name ?? "",
      email: user?.email ?? "",
      phone: user?.phone ?? "",
      message: "",
    });
  }, [user]);

  const validateField = (name: string, value: string) => {
    let error = "";

    switch (name) {
      case "name":
        if (!value.trim()) error = "Name is required";
        else if (value.trim().length < 2)
          error = "Name must be at least 2 characters";
        break;

      case "email":
        if (!value.trim()) error = "Email is required";
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
          error = "Please enter a valid email";
        break;

      case "phone":
        if (value && !/^\+?[\d\s\-()]+$/.test(value))
          error = "Please enter a valid phone number";
        break;

      case "message":
        if (!value.trim()) error = "Message is required";
        else if (value.trim().length < 10)
          error = "Message must be at least 10 characters";
        break;
    }

    return error;
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: validateField(name, value),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const newErrors = {
      name: validateField("name", formData.name),
      email: validateField("email", formData.email),
      phone: validateField("phone", formData.phone),
      message: validateField("message", formData.message),
    };

    setErrors(newErrors);

    if (Object.values(newErrors).some((err) => err !== "")) {
      toast.error("Please fix the errors before submitting");
      return;
    }

    setIsLoading(true);

    try {
      await contactUs(formData);

      toast.success("Feedback submitted successfully!");

      setFormData({
        name: user?.name ?? "",
        email: user?.email ?? "",
        phone: user?.phone ?? "",
        message: "",
      });
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ||
          "Failed to submit feedback"
      );
    } finally {
      setIsLoading(false);
    }
  };

  const inputStyle =
    "w-full rounded-2xl border border-white/20 bg-white/70 backdrop-blur-md px-12 py-4 text-gray-700 placeholder:text-gray-400 shadow-sm outline-none transition-all duration-300 focus:ring-2 focus:ring-purple-500 focus:border-transparent";

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#eef2ff] via-[#f5f3ff] to-[#ede9fe] flex items-center justify-center px-4 py-12">
      
      {/* Background Blobs */}
      <div className="absolute top-0 left-0 w-72 h-72 bg-purple-300 opacity-30 blur-3xl rounded-full"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-300 opacity-30 blur-3xl rounded-full"></div>

      {/* Back Button */}
      <div className="absolute top-6 left-6 z-20">
        <BackButton />
      </div>

      <div className="relative z-10 w-full max-w-6xl overflow-hidden rounded-3xl bg-white/40 backdrop-blur-2xl shadow-[0_20px_80px_rgba(0,0,0,0.15)] border border-white/20 grid grid-cols-1 md:grid-cols-2">

        {/* Left Section */}
        <div className="relative hidden md:flex flex-col justify-center items-center bg-gradient-to-br from-purple-600 to-blue-600 p-10 text-white overflow-hidden">
          
          <div className="absolute inset-0 opacity-10 bg-[url('/assets/images/grid.svg')]"></div>

          <img
            src="/assets/images/person-calling.png"
            alt="feedback"
            className="relative z-10 w-[90%] max-w-md object-contain drop-shadow-2xl"
          />

          <div className="relative z-10 mt-8 text-center">
            <h2 className="text-4xl font-extrabold leading-tight">
              Your Feedback Matters
            </h2>

            <p className="mt-4 text-white/80 text-lg leading-relaxed">
              We value your thoughts and suggestions to improve our platform experience.
            </p>
          </div>
        </div>

        {/* Right Section */}
        <div className="p-8 sm:p-12 bg-white/60 backdrop-blur-xl">
          
          <div className="mb-8">
            <h1 className="text-4xl font-black text-gray-800">
              Contact Us
            </h1>

            <p className="mt-2 text-gray-500">
              Send us your valuable feedback 
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Name */}
            <div className="relative">
              <User
                size={20}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-800"
              />

              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Full Name"
                className={inputStyle}
              />

              {errors.name && (
                <p className="mt-1 text-sm text-red-500">
                  {errors.name}
                </p>
              )}
            </div>

            {/* Email */}
            <div className="relative">
              <Mail
                size={20}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-800"
              />

              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Email Address"
                className={inputStyle}
              />

              {errors.email && (
                <p className="mt-1 text-sm text-red-500">
                  {errors.email}
                </p>
              )}
            </div>

            {/* Phone */}
            <div className="relative">
              <Phone
                size={20}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-800"
              />

              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="Phone Number"
                className={inputStyle}
              />

              {errors.phone && (
                <p className="mt-1 text-sm text-red-500">
                  {errors.phone}
                </p>
              )}
            </div>

            {/* Message */}
            <div className="relative">
              <MessageSquare
                size={20}
                className="absolute left-4 top-5 text-gray-800  "
              />

              <textarea
                rows={5}
                name="message"
                value={formData.message}
                onChange={handleChange}
                placeholder="Write your message..."
                className={`${inputStyle} pt-4 resize-none`}
              />

              {errors.message && (
                <p className="mt-1 text-sm text-red-500">
                  {errors.message}
                </p>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="group flex items-center justify-center gap-2 w-full rounded-2xl bg-gradient-to-r from-purple-600 to-blue-600 px-6 py-4 text-lg font-semibold text-white shadow-lg transition-all duration-300 hover:scale-[1.02] hover:shadow-purple-300 disabled:opacity-70"
            >
              {isLoading ? (
                "Sending..."
              ) : (
                <>
                  Submit Feedback
                  <Send
                    size={18}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Feedback;