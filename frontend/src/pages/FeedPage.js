import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Box, Container, AppBar, Toolbar, Typography, IconButton,
  CircularProgress, Alert, Button, Tooltip, Skeleton, Divider,
} from '@mui/material';
import { Logout, DynamicFeed, Refresh } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import UserAvatar from '../components/UserAvatar';
import CreatePost from '../components/CreatePost';
import PostCard from '../components/PostCard';
import api from '../api/axios';

const PostSkeleton = () => (
  <Box
    sx={{
      bgcolor: '#fff',
      border: '1px solid rgba(0,0,0,0.08)',
      borderRadius: 3,
      p: 2,
      mb: 2,
    }}
  >
    <Box sx={{ display: 'flex', gap: 1.5, mb: 2 }}>
      <Skeleton variant="circular" width={44} height={44} />
      <Box sx={{ flex: 1 }}>
        <Skeleton width="30%" height={16} />
        <Skeleton width="20%" height={14} sx={{ mt: 0.5 }} />
      </Box>
    </Box>
    <Skeleton height={60} sx={{ borderRadius: 2 }} />
    <Skeleton height={200} sx={{ mt: 1, borderRadius: 2 }} />
  </Box>
);

const FeedPage = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const observerRef = useRef(null);
  const sentinelRef = useRef(null);

  // Fetch posts
  const fetchPosts = useCallback(async (pageNum = 1, append = false) => {
    try {
      if (pageNum === 1) setLoading(true);
      else setLoadingMore(true);

      const { data } = await api.get(`/posts?page=${pageNum}&limit=10`);

      setPosts((prev) => append ? [...prev, ...data.posts] : data.posts);
      setHasNextPage(data.hasNextPage);
      setPage(pageNum);
      setError('');
    } catch (err) {
      setError('Failed to load posts. Please try again.');
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    fetchPosts(1);
  }, [fetchPosts]);

  // Infinite scroll — IntersectionObserver on sentinel element
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage && !loadingMore) {
          fetchPosts(page + 1, true);
        }
      },
      { threshold: 0.1 }
    );

    const sentinel = sentinelRef.current;
    if (sentinel) observer.observe(sentinel);
    observerRef.current = observer;

    return () => { if (sentinel) observer.unobserve(sentinel); };
  }, [hasNextPage, loadingMore, page, fetchPosts]);

  // Add new post to top of feed
  const handlePostCreated = useCallback((newPost) => {
    setPosts((prev) => [newPost, ...prev]);
  }, []);

  // Delete post from feed
  const handlePostDeleted = useCallback((postId) => {
    setPosts((prev) => prev.filter((p) => p._id !== postId));
  }, []);

  // Update post in feed (likes, comments)
  const handlePostUpdated = useCallback((postId, updates) => {
    setPosts((prev) =>
      prev.map((p) => (p._id === postId ? { ...p, ...updates } : p))
    );
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      {/* Top AppBar */}
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          bgcolor: '#fff',
          borderBottom: '1px solid rgba(0,0,0,0.08)',
          color: 'text.primary',
        }}
      >
        <Toolbar sx={{ justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <DynamicFeed sx={{ color: 'primary.main', fontSize: 28 }} />
            <Typography variant="h6" fontWeight={700} color="primary">
              SocialFeed
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <UserAvatar user={user} size={36} />
            <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
              <Typography variant="body2" fontWeight={600}>
                {user?.username}
              </Typography>
            </Box>
            <Tooltip title="Logout">
              <IconButton onClick={handleLogout} size="small" color="inherit">
                <Logout fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        </Toolbar>
      </AppBar>

      <Container maxWidth="sm" sx={{ py: 3 }}>
        {/* Create post box */}
        <CreatePost onPostCreated={handlePostCreated} />

        {/* Error state */}
        {error && (
          <Alert
            severity="error"
            action={
              <Button color="inherit" size="small" onClick={() => fetchPosts(1)} startIcon={<Refresh />}>
                Retry
              </Button>
            }
            sx={{ mb: 2, borderRadius: 2 }}
          >
            {error}
          </Alert>
        )}

        {/* Loading skeleton */}
        {loading && (
          <>
            <PostSkeleton />
            <PostSkeleton />
            <PostSkeleton />
          </>
        )}

        {/* Empty state */}
        {!loading && posts.length === 0 && !error && (
          <Box sx={{ textAlign: 'center', py: 6 }}>
            <DynamicFeed sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
            <Typography variant="h6" color="text.secondary" gutterBottom>
              No posts yet!
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Be the first to share something with the community.
            </Typography>
          </Box>
        )}

        {/* Posts feed */}
        {posts.map((post) => (
          <PostCard
            key={post._id}
            post={post}
            onPostDeleted={handlePostDeleted}
            onPostUpdated={handlePostUpdated}
          />
        ))}

        {/* Infinite scroll sentinel */}
        <Box ref={sentinelRef} sx={{ height: 20 }} />

        {/* Loading more indicator */}
        {loadingMore && (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
            <CircularProgress size={28} />
          </Box>
        )}

        {/* End of feed */}
        {!hasNextPage && posts.length > 0 && !loading && (
          <Box sx={{ textAlign: 'center', py: 3 }}>
            <Divider sx={{ mb: 2 }} />
            <Typography variant="body2" color="text.secondary">
              You've seen all posts! 🎉
            </Typography>
          </Box>
        )}
      </Container>
    </Box>
  );
};

export default FeedPage;
