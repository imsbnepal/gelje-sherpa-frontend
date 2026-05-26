import React, { useEffect, useRef, useState } from "react";
import { FaEdit, FaUserCircle } from "react-icons/fa";
import { UserDetail, UserDetailUpdateRequest } from "@/types/profile";
import { useAuthStore } from "@/store/authStore";
import { motion, } from "framer-motion";

import { toast } from "sonner";
import { Edit } from "lucide-react";

// Define valid gender options
const GENDER_OPTIONS = [
  { value: "MALE", label: "Male" },
  { value: "FEMALE", label: "Female" },
  { value: "OTHER", label: "Other" },
] as const;

// Define valid relationship options
const RELATIONSHIP_OPTIONS = [
  { value: "NONE", label: "None" },
  { value: "SINGLE", label: "Single" },
  { value: "MARRIED", label: "Married" },
  { value: "COMPLICATED", label: "Complicated" },
] as const;

interface ProfileHeaderProps {
  userDetail: UserDetail | null;
  onImageUpload?: (file: File) => Promise<void>;
  onBioUpdate?: (updateData: UserDetailUpdateRequest) => Promise<void>;
  onOpenPrivacySettings?: () => void;
  profileUserId?: string;
}

const ProfileHeader: React.FC<ProfileHeaderProps> = ({
  userDetail,
  onImageUpload,
  onBioUpdate,
  profileUserId,
}) => {
  const { user } = useAuthStore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const optionsMenuRef = useRef<HTMLDivElement>(null);
  const blockedUsersButtonRef = useRef<HTMLButtonElement>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editableName, setEditableName] = useState(userDetail?.name || "");
  const [editablePhone, setEditablePhone] = useState(userDetail?.phone || "");
  const [editableBio, setEditableBio] = useState(userDetail?.bio || "");
  const [editableGender, setEditableGender] = useState<string>(
    userDetail?.gender || ""
  );
  const [editableRelation, setEditableRelation] = useState<string>(
    userDetail?.relation || ""
  );
  const [isHoveringAvatar, setIsHoveringAvatar] = useState(false);

  const [showOptionsMenu, setShowOptionsMenu] = useState(false);



  useEffect(() => {
    if (userDetail) {
      setEditableName(userDetail.name || "");
      setEditablePhone(userDetail.phone || "");
      setEditableBio(userDetail.bio || "");
      setEditableGender(userDetail.gender || "");
      setEditableRelation(userDetail.relation || "");
    }
  }, [userDetail]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        optionsMenuRef.current &&
        !optionsMenuRef.current.contains(target) &&
        !blockedUsersButtonRef.current?.contains(target)
      ) {
        console.log("Closing options menu due to outside click");
        setShowOptionsMenu(false);
      } else {
        console.log("Click inside options menu or modal, keeping open");
      }
    };

    if (showOptionsMenu) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showOptionsMenu]);


  const isProfileOwner = !profileUserId || profileUserId === user?.id;

  const triggerFileInput = () => {
    if (!isProfileOwner) return;
    fileInputRef.current?.click();
  };

  const handleImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file || !isProfileOwner || !onImageUpload) return;
    await onImageUpload(file);
  };

  const handleSaveDetails = async () => {
    if (!userDetail || !isProfileOwner) return;

    if (!editableName.trim()) {
      toast.error("Name cannot be empty");
      return;
    }

    if (!editableGender) {
      toast.error("Please select a gender");
      return;
    }

    try {
      const updateData: UserDetailUpdateRequest = {

        name: editableName.trim(),
        phone: editablePhone.trim(),
        bio: editableBio.trim() || undefined,
        gender: editableGender as UserDetailUpdateRequest["gender"],
        relation: editableRelation as UserDetailUpdateRequest["relation"],
      };

      console.log("User update details", updateData);
      if (onBioUpdate) await onBioUpdate(updateData);
      setIsEditing(false);
      toast.success("Profile updated successfully!");
    } catch (error: any) {
      console.error("Failed to update profile:", error);
      if (error.response?.data?.errors) {
        const fieldErrors = error.response.data.errors
          .map((err: any) => `${err.field}: ${err.message}`)
          .join(", ");
        toast.error(`Validation error: ${fieldErrors}`);
      } else {
        toast.error(
          error.response?.data?.message || "Failed to update profile"
        );
      }
    }
  };

  const getGenderLabel = (value: string) => {
    return GENDER_OPTIONS.find((opt) => opt.value === value)?.label || value;
  };

  const getRelationLabel = (value: string) => {
    return (
      RELATIONSHIP_OPTIONS.find((opt) => opt.value === value)?.label || value
    );
  };

  const getGenderIcon = (value: string) => {
    switch (value) {
      case "MALE":
        return "♂️";
      case "FEMALE":
        return "♀️";
      case "OTHER":
        return "⚧️";
      default:
        return "";
    }
  };

  const avatarVariants = {
    hover: { scale: 1.05 },
    tap: { scale: 0.95 },
  };

  const buttonVariants = {
    hover: { scale: 1.03, backgroundColor: "rgb(243, 244, 246)" },
    tap: { scale: 0.98 },
  };


  return (
    <div className="max-w-3xl mx-auto px-6 py-10 bg-gray-50 min-h-screen">
      {/* Profile header with background accent */}
      <div className="relative mb-8">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-600 opacity-25 rounded-lg"></div>
        <div className="relative flex flex-col md:flex-row items-center md:items-end md:space-x-8 px-6 py-8">
          {/* Avatar */}
          <motion.div
            className="relative"
            whileHover={isProfileOwner ? "hover" : undefined}
            whileTap={isProfileOwner ? "tap" : undefined}
            variants={avatarVariants}
          >
            <div
              className={`w-28 h-28 md:w-36 md:h-36 rounded-full overflow-hidden border-4 border-white shadow-xl ${isProfileOwner ? "cursor-pointer" : ""
                }`}
              onClick={isProfileOwner ? triggerFileInput : undefined}
              onMouseEnter={() => isProfileOwner && setIsHoveringAvatar(true)}
              onMouseLeave={() => isProfileOwner && setIsHoveringAvatar(false)}
            >
              {userDetail?.profileImage ? (
                <>
                  <img
                    src={userDetail.profileImage.url}
                    alt="Profile"
                    className="w-full h-full object-cover"
                  />
                  {isProfileOwner && isHoveringAvatar && (
                    <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center rounded-full">
                      <FaEdit className="text-white text-2xl" />
                    </div>
                  )}
                </>
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gray-200">
                  <FaUserCircle className="text-gray-400 text-6xl" />
                </div>
              )}
            </div>
            {isProfileOwner && (
              <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                accept="image/*"
                onChange={handleImageUpload}
              />
            )}
          </motion.div>

          {/* Name & actions */}
          <div className="mt-4 md:mt-0 flex-1 flex flex-col md:flex-row md:justify-between md:items-center">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
                {userDetail?.name || user?.name || "Username"}
              </h1>
              <p className="text-lg text-gray-600 mt-1">
                @{(userDetail?.name || user?.name || "username").toLowerCase().replace(/\s/g, "")}
              </p>
            </div>
            {isProfileOwner && (
              <motion.div className="mt-4 md:mt-0 flex space-x-3">
                <motion.button
                  onClick={() => {
                    if (!isEditing) {
                      setEditableName(userDetail?.name || "");
                      setEditablePhone(userDetail?.phone || "");
                      setEditableBio(userDetail?.bio || "");
                      setEditableGender(userDetail?.gender || "");
                      setEditableRelation(userDetail?.relation || "");
                    }
                    setIsEditing((prev) => !prev);
                  }}
                  className="px-5 py-2 rounded-lg bg-white border border-gray-300 text-gray-700 hover:bg-gray-100 shadow-sm transition"
                  whileHover="hover"
                  whileTap="tap"
                  variants={buttonVariants}
                >
                  <span className="flex items-center gap-1">
                    {isEditing ? (
                      "Cancel"
                    ) : (
                      < >
                        <Edit className="text-blue-500 text-xl font-bold" />   <span className="font-bold text-blue-500">Edit</span>
                      </>
                    )}
                  </span>
                </motion.button>

              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* Bio & details card */}
      <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
        {isEditing && isProfileOwner ? (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
              <input
                type="text"
                value={editableName}
                onChange={(e) => setEditableName(e.target.value)}
                className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-blue-500 transition"
                placeholder={userDetail?.name || "Enter your name"}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
              <input
                type="number"
                value={editablePhone}
                onChange={(e) => setEditablePhone(e.target.value)}
                className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-blue-500 transition"
                placeholder={userDetail?.phone || "Enter your phone number"}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Bio</label>
              <textarea
                value={editableBio}
                onChange={(e) => setEditableBio(e.target.value)}
                rows={3}
                className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-blue-500 transition"
                placeholder="Tell your story..."
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Gender
                </label>
                <select
                  value={editableGender}
                  onChange={(e) => setEditableGender(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 transition"
                >
                  <option value="">Select Gender</option>
                  {GENDER_OPTIONS.map(opt => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

            </div>
            <div className="flex justify-end space-x-4">
              <motion.button
                onClick={() => setIsEditing(false)}
                className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
                whileHover="hover"
                whileTap="tap"
              >
                Cancel
              </motion.button>
              <motion.button
                onClick={handleSaveDetails}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
              >
                Save Changes
              </motion.button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4 text-gray-800"
          >
            {userDetail?.bio && (
              <p className="leading-relaxed">
                {userDetail.bio}
              </p>
            )}
            <div className="flex flex-wrap gap-4 items-center">
              {userDetail?.gender && (
                <div className="flex items-center bg-blue-50 px-4 py-2 rounded-full">
                  <span className="mr-2">{getGenderIcon(userDetail.gender)}</span>
                  <span className="text-sm font-medium text-blue-700">
                    {getGenderLabel(userDetail.gender)}
                  </span>
                </div>
              )}

              {(!userDetail?.gender && !userDetail?.relation) && (
                <span className="text-sm italic text-gray-500">No additional details</span>
              )}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );


};

export default ProfileHeader;
