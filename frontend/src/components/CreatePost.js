import React, { useState, useRef } from 'react';
import {
  Card, CardContent, Box, TextField, Button, IconButton,
  Typography, CircularProgress, Alert, Divider, Tooltip,
} from '@mui/material';
import { Image as ImageIcon, Close, Send } from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import UserAvatar from './UserAvatar';
import api from '../api/axios';

const CreatePost = ({ onPostCreated }) => {
  const { user } = useAuth();
  const [content, setContent] = useState('');
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef(null);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be under 5MB');
      return;
    }

    setImage(file);
    setImagePreview(URL.createObjectURL(file));
    setError('');
  };

  const removeImage = () => {
    setImage(null);
    setImagePreview('');
    if (fileRef.current) fileRef.current.value = '';
  };

  const handleSubmit = async () => {
    if (!content.trim() && !image) {
      setError('Please add text or an image');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const formData = new FormData();
      if (content.trim()) formData.append('content', content.trim());
      if (image) formData.append('image', image);

      const { data } = await api.post('/posts', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      // Reset form
      setContent('');
      removeImage();
      onPostCreated(data.post);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create post');
    } finally {
      setLoading(false);
    }
  };

  const charLeft = 1000 - content.length;

  return (
    <Card elevation={0} sx={{ border: '1px solid rgba(0,0,0,0.08)', mb: 2 }}>
      <CardContent sx={{ p: 2 }}>
        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
          <UserAvatar user={user} size={44} />
          <Box sx={{ flex: 1 }}>
            <TextField
              fullWidth
              multiline
              minRows={2}
              maxRows={6}
              placeholder={`What's on your mind, ${user?.username}?`}
              value={content}
              onChange={(e) => {
                if (e.target.value.length <= 1000) setContent(e.target.value);
              }}
              variant="outlined"
              sx={{
                '& .MuiOutlinedInput-root': {
                  backgroundColor: '#f8f9fa',
                  '&:hover fieldset': { borderColor: 'primary.main' },
                },
              }}
            />

            {/* Character counter */}
            {content.length > 800 && (
              <Typography
                variant="caption"
                color={charLeft < 50 ? 'error' : 'text.secondary'}
                sx={{ display: 'block', textAlign: 'right', mt: 0.5 }}
              >
                {charLeft} characters left
              </Typography>
            )}

            {/* Image preview */}
            {imagePreview && (
              <Box sx={{ position: 'relative', mt: 1.5, borderRadius: 2, overflow: 'hidden' }}>
                <img
                  src={imagePreview}
                  alt="Preview"
                  style={{ width: '100%', maxHeight: 300, objectFit: 'cover', display: 'block', borderRadius: 8 }}
                />
                <IconButton
                  size="small"
                  onClick={removeImage}
                  sx={{
                    position: 'absolute',
                    top: 6,
                    right: 6,
                    bgcolor: 'rgba(0,0,0,0.6)',
                    color: '#fff',
                    '&:hover': { bgcolor: 'rgba(0,0,0,0.8)' },
                  }}
                >
                  <Close fontSize="small" />
                </IconButton>
              </Box>
            )}

            {error && (
              <Alert severity="error" sx={{ mt: 1, borderRadius: 2 }} onClose={() => setError('')}>
                {error}
              </Alert>
            )}
          </Box>
        </Box>

        <Divider sx={{ my: 1.5 }} />

        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box>
            <input
              type="file"
              accept="image/*"
              hidden
              ref={fileRef}
              onChange={handleImageChange}
            />
            <Tooltip title="Add Image">
              <IconButton
                onClick={() => fileRef.current?.click()}
                color={imagePreview ? 'primary' : 'default'}
                disabled={loading}
              >
                <ImageIcon />
              </IconButton>
            </Tooltip>
            <Typography variant="caption" color="text.secondary">
              {imagePreview ? image?.name : 'Add photo'}
            </Typography>
          </Box>

          <Button
            variant="contained"
            endIcon={loading ? <CircularProgress size={16} color="inherit" /> : <Send />}
            onClick={handleSubmit}
            disabled={loading || (!content.trim() && !image)}
            size="small"
          >
            {loading ? 'Posting...' : 'Post'}
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
};

export default CreatePost;
