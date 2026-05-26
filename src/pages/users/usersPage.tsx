import React from 'react';
import UsersTable from '@/components/users/UserTable';

const usersPage: React.FC = () => {
  return (
    <div className="w-full min-w-0 overflow-x-auto">
      <UsersTable />
    </div>
  );
};

export default usersPage;
