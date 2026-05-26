import { useState } from 'react';
import { UserDetail } from '@/types/profile';
import React from 'react';

interface FollowerProfileHeaderProps {
  profile: UserDetail;
}

const FollowerProfileHeader: React.FC<FollowerProfileHeaderProps> = ({ profile }) => {
  // State to control the modal visibility
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Function to open the modal
  const openModal = () => {
    setIsModalOpen(true);
  };

  // Function to close the modal
  const closeModal = () => {
    setIsModalOpen(false);
  };

  return (
    <div className="bg-gray-100 min-h-screen py-10">
      <div className="max-w-2xl mx-auto bg-white border border-gray-200 rounded-lg p-8">

        {/* Profile Header */}
        <div className="flex items-center gap-6">
          <img
            src={profile.picture?.url || '/placeholder-profile.jpg'}
            alt={profile.name || 'Profile Picture'}
            className="w-20 h-20 rounded-full object-cover border border-gray-300 cursor-pointer"
            onClick={openModal} // Open modal on image click
          />

          <div className="flex-1">
            <h1 className="text-2xl font-semibold text-gray-900">{profile.name}</h1>
            <p className="mt-1 text-sm text-gray-600 max-w-xl">
              {profile.bio || 'No bio available'}
            </p>
          </div>
        </div>

        {/* Divider */}
        <div className="my-6 border-t border-gray-200" />

        {/* Actions */}
        <div className="flex gap-3">
          <button
            className={`px-5 py-2 text-sm font-medium rounded-md border transition ${profile.following
              ? 'bg-gray-900 text-white border-gray-900 hover:bg-gray-800'
              : 'bg-white text-gray-900 border-gray-300 hover:bg-gray-50'
              }`}
          >
            {profile.following ? 'Following' : 'Follow'}
          </button>
        </div>
      </div>

      {isModalOpen && (
        <div
          className="fixed inset-0 flex justify-center items-center z-50 backdrop-blur-md" 
          onClick={closeModal} 
        >
          <div
            className="bg-white p-4 rounded-lg shadow-lg"
            onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside the modal
          >
            <img
              src={profile.picture?.url || '/placeholder-profile.jpg'}
              alt={profile.name || 'Profile Picture'}
              className="w-96 h-96 object-cover rounded-lg"
            />
          </div>
        </div>
      )}


    </div>
  );
};

export default FollowerProfileHeader;
