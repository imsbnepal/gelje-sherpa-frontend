// src/pages/ProfilePage.tsx
import React, { useState, useEffect } from 'react';
import {
  UserDetail,
  UserDetailUpdateRequest,

} from '@/types/profile';
import { documentApi } from '@/api/document';
import { profileApi } from '@/api/profile';
import ProfileHeader from '@/components/profile/ProfileHeader';

const ProfilePage: React.FC = () => {
  const [userDetail, setUserDetail] = useState<UserDetail | null>(null);
  
  const [isLoading, setIsLoading] = useState(true);
  const [, setError] = useState<string | null>(null);

  // Fetch initial data
  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        setIsLoading(true);
        const [userDetailData] = await Promise.all([
          profileApi.getUserDetail(),
    
        ]);

        setUserDetail(userDetailData);
        
      } catch (error) {
        console.error('Error fetching profile data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfileData();
  }, []);

  const handleImageUpload = async (file: File) => {
    try {
      setIsLoading(true);
      const uploadResponse = await documentApi.uploadDocument(file);
      const updatedUserDetail = await profileApi.updateProfileImage(uploadResponse.id);
      setUserDetail(updatedUserDetail);
    } catch (error) {
      console.error('Error uploading profile image:', error);
      setError('Failed to upload profile image');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBioUpdate = async (updateData: UserDetailUpdateRequest) => {
    try {
      const updatedUserDetail = await profileApi.updateUserDetail(updateData);
      setUserDetail(updatedUserDetail);
    } catch (error) {
      console.error('Error updating bio:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-4">
      <ProfileHeader
        userDetail={userDetail}
        onImageUpload={handleImageUpload}
        onBioUpdate={handleBioUpdate}
      />
    </div>
  );
};

export default ProfilePage;