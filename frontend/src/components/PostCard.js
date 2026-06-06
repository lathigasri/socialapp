import React, { useState } from 'react';
import {
  Card, CardContent, CardMedia, Box, Typography, IconButton,
  Button, TextField, Divider, Collapse, Menu, MenuItem,
  Chip, CircularProgress, Tooltip,
} from '@mui/material';
import {
  FavoriteBorder, Favorite, ChatBubbleOutline,
  MoreVert, Delete, Send,
} from '@mui/icons-material';
import UserAvatar from './UserAvatar';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { format } from 'timeago.js';

const PostCard = ({ post, onPostDeleted, onPostUpdated }) => {
  const { user } = useAuth();
  const [likeLoading, setLikeLoading] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [commentLoading, setCommentLoading] = useState(false);
  const [menuAnchor, setMenuAnchor] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Compute like status locally
  const isLiked = user ? post.likes?.some((id) => id === user._id || id?._id === user._id) : false;
  const likeCount = post.likes?.length || 0;
  const commentCount = post.comments?.length || 0;

  // Toggle like
  const handleLike = async () => {
    if (!user || likeLoading) return;
    setLikeLoading(true);
    try {
      const { data } = await api.post(`/posts/${post._id}/like`);
      // Optimistic update via callback
      onPostUpdated(post._id, { likes: data.likes });
    } catch (err) {
      console.error('Like error:', err);
    } finally {
      setLikeLoading(false);
    }
  };

  // Add comment
  const handleComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim() || commentLoading) return;

    setCommentLoading(true);
    try {
      const { data } = await api.post(`/posts/${post._id}/comment`, { text: commentText });
      onPostUpdated(post._id, {
        comments: [...(post.comments || []), data.comment],
      });
      setCommentText('');
    } catch (err) {
      console.error('Comment error:', err);
    } finally {
      setCommentLoading(false);
    }
  };

  // Delete post
  const handleDelete = async () => {
    setMenuAnchor(null);
    setDeleteLoading(true);
    try {
      await api.delete(`/posts/${post._id}`);
      onPostDeleted(post._id);
    } catch (err) {
      console.error('Delete error:', err);
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <Card
      elevation={0}
      sx={{
        border: '1px solid rgba(0,0,0,0.08)',
        mb: 2,
        transition: 'box-shadow 0.2s',
        '&:hover': { boxShadow: '0 2px 8px rgba(0,0,0,0.1)' },
      }}
    >
      <CardContent sx={{ pb: 1 }}>
        {/* Post header */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <UserAvatar user={post.author} size={44} />
            <Box>
              <Typography variant="subtitle2" fontWeight={700} sx={{ lineHeight: 1.2 }}>
                {post.author?.username || 'Unknown User'}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {format(post.createdAt)}
              </Typography>
            </Box>
          </Box>

          {/* Options menu — only for post author */}
          {user?._id === (post.author?._id || post.author) && (
            <Box>
              <IconButton size="small" onClick={(e) => setMenuAnchor(e.currentTarget)} disabled={deleteLoading}>
                {deleteLoading ? <CircularProgress size={18} /> : <MoreVert />}
              </IconButton>
              <Menu anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={() => setMenuAnchor(null)}>
                <MenuItem onClick={handleDelete} sx={{ color: 'error.main' }}>
                  <Delete fontSize="small" sx={{ mr: 1 }} />
                  Delete Post
                </MenuItem>
              </Menu>
            </Box>
          )}
        </Box>

        {/* Post text content */}
        {post.content && (
          <Typography variant="body1" sx={{ mb: post.imageUrl ? 1.5 : 0, lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
            {post.content}
          </Typography>
        )}
      </CardContent>

      {/* Post image */}
      {post.imageUrl && (
        <CardMedia
          component="img"
          image={post.imageUrl}
          alt="Post image"
          sx={{ maxHeight: 500, objectFit: 'cover', width: '100%' }}
        />
      )}

      <CardContent sx={{ pt: 1 }}>
        {/* Like / Comment counts */}
        {(likeCount > 0 || commentCount > 0) && (
          <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
            {likeCount > 0 && (
              <Chip
                icon={<Favorite sx={{ fontSize: 14, color: '#e53935 !important' }} />}
                label={`${likeCount} ${likeCount === 1 ? 'like' : 'likes'}`}
                size="small"
                variant="outlined"
                sx={{ fontSize: 12, height: 24 }}
              />
            )}
            {commentCount > 0 && (
              <Chip
                label={`${commentCount} ${commentCount === 1 ? 'comment' : 'comments'}`}
                size="small"
                variant="outlined"
                sx={{ fontSize: 12, height: 24 }}
                onClick={() => setShowComments((s) => !s)}
              />
            )}
          </Box>
        )}

        <Divider sx={{ mb: 0.5 }} />

        {/* Action buttons */}
        <Box sx={{ display: 'flex', gap: 0.5 }}>
          <Tooltip title={isLiked ? 'Unlike' : 'Like'}>
            <Button
              startIcon={isLiked ? <Favorite sx={{ color: '#e53935' }} /> : <FavoriteBorder />}
              onClick={handleLike}
              disabled={likeLoading}
              color={isLiked ? 'error' : 'inherit'}
              size="small"
              sx={{ flex: 1, color: isLiked ? '#e53935' : 'text.secondary' }}
            >
              Like
            </Button>
          </Tooltip>
          <Button
            startIcon={<ChatBubbleOutline />}
            onClick={() => setShowComments((s) => !s)}
            size="small"
            color="inherit"
            sx={{ flex: 1, color: 'text.secondary' }}
          >
            Comment
          </Button>
        </Box>

        {/* Comments section */}
        <Collapse in={showComments}>
          <Box sx={{ mt: 1.5 }}>
            {/* Existing comments */}
            {post.comments?.map((comment) => (
              <Box
                key={comment._id}
                sx={{ display: 'flex', gap: 1, mb: 1.5, alignItems: 'flex-start' }}
              >
                <UserAvatar user={{ username: comment.username }} size={32} />
                <Box
                  sx={{
                    bgcolor: '#f0f2f5',
                    borderRadius: '0 12px 12px 12px',
                    px: 1.5,
                    py: 0.75,
                    flex: 1,
                  }}
                >
                  <Typography variant="caption" fontWeight={700} display="block">
                    {comment.username}
                  </Typography>
                  <Typography variant="body2">{comment.text}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {format(comment.createdAt)}
                  </Typography>
                </Box>
              </Box>
            ))}

            {/* Add comment input */}
            <Box
              component="form"
              onSubmit={handleComment}
              sx={{ display: 'flex', gap: 1, alignItems: 'center', mt: 1 }}
            >
              <UserAvatar user={user} size={32} />
              <TextField
                fullWidth
                size="small"
                placeholder="Write a comment..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                disabled={commentLoading}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 20,
                    bgcolor: '#f0f2f5',
                    '& fieldset': { border: 'none' },
                  },
                }}
                InputProps={{
                  endAdornment: (
                    <IconButton
                      type="submit"
                      size="small"
                      disabled={!commentText.trim() || commentLoading}
                      color="primary"
                    >
                      {commentLoading ? <CircularProgress size={16} /> : <Send fontSize="small" />}
                    </IconButton>
                  ),
                }}
              />
            </Box>
          </Box>
        </Collapse>
      </CardContent>
    </Card>
  );
};

export default PostCard;
