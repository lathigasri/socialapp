import React from 'react';
import { Avatar } from '@mui/material';

// Generate consistent color from username string
const stringToColor = (str = '') => {
  const colors = [
    '#1a73e8', '#e53935', '#8e24aa', '#00897b',
    '#f57c00', '#3949ab', '#039be5', '#43a047',
    '#d81b60', '#6d4c41',
  ];
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
};

// User avatar — shows image if available, else colored initials
const UserAvatar = ({ user, size = 40, sx = {} }) => {
  const username = user?.username || '?';
  const initial = username[0].toUpperCase();
  const bgColor = stringToColor(username);

  if (user?.avatar) {
    return (
      <Avatar
        src={user.avatar}
        alt={username}
        sx={{ width: size, height: size, ...sx }}
      />
    );
  }

  return (
    <Avatar
      sx={{
        width: size,
        height: size,
        bgcolor: bgColor,
        fontSize: size * 0.4,
        fontWeight: 700,
        ...sx,
      }}
    >
      {initial}
    </Avatar>
  );
};

export default UserAvatar;
