// components/ProfilePictureUploader.tsx
import React, { useRef, useState } from 'react';
import { FaEdit, FaUserCircle } from 'react-icons/fa';
import { motion } from 'framer-motion';

interface ProfilePictureUploaderProps {
  profileImageUrl?: string;
  isProfileOwner: boolean;
  onImageUpload: (file: File) => Promise<void>;
  size?: 'sm' | 'lg'; // sm for mobile, lg for desktop
}

const ProfilePictureUploader: React.FC<ProfilePictureUploaderProps> = ({
  profileImageUrl,
  isProfileOwner,
  onImageUpload,
  size = 'lg'
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isHoveringAvatar, setIsHoveringAvatar] = useState(false);

  // Animation variants
  const avatarVariants = {
    hover: { scale: 1.05 },
    tap: { scale: 0.95 }
  };

  const triggerFileInput = () => {
    if (!isProfileOwner) return;
    fileInputRef.current?.click();
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !isProfileOwner) return;
    await onImageUpload(file);
  };

  // Determine sizes based on the size prop
  const containerSizeClass = size === 'sm' ? 'w-16 h-16' : 'w-36 h-36';
  const innerContainerClass = size === 'sm' ? 'w-full h-full' : 'w-full h-full';
  const iconSizeClass = size === 'sm' ? 'text-4xl' : 'text-6xl';
  const hoverTextClass = size === 'sm' ? 'text-xs' : 'text-sm';

  return (
    <motion.div
      className={containerSizeClass}
      whileHover={isProfileOwner ? "hover" : undefined}
      whileTap={isProfileOwner ? "tap" : undefined}
      variants={avatarVariants}
    >
      <div
        className={`${innerContainerClass} rounded-full overflow-hidden relative ${isProfileOwner ? "cursor-pointer" : ""} ${size === 'lg' ? 'shadow-lg' : 'shadow-md'}`}
        onClick={isProfileOwner ? triggerFileInput : undefined}
        onMouseEnter={() => isProfileOwner && setIsHoveringAvatar(true)}
        onMouseLeave={() => isProfileOwner && setIsHoveringAvatar(false)}
        style={{
          padding: size === 'lg' ? '3px' : '2px',
          background: '#f3f4f6'
        }}
      >
        <div className="w-full h-full rounded-full overflow-hidden border-2 border-white">
          {profileImageUrl ? (
            <>
              <img
                src={profileImageUrl}
                alt="Profile"
                className="w-full h-full object-cover"
              />
              {isProfileOwner && isHoveringAvatar && (
                <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center">
                  <span className={`text-white font-medium ${hoverTextClass}`}>
                    {size === 'lg' ? 'Change Photo' : <FaEdit className="text-white text-xl" />}
                  </span>
                </div>
              )}
            </>
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gray-200">
              <FaUserCircle className={`text-gray-500 ${iconSizeClass}`} />
            </div>
          )}
        </div>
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
  );
};

export default ProfilePictureUploader;