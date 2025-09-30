"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { formatDistanceToNowStrict } from "date-fns";
import Avatar from "@/components/Avatar";
import { addComment, deleteComment, getVideoComments } from "@/lib/comments";
import { useAuth } from "@/context/AuthContext";

function CommentForm({ onSubmit, loading }) {
  const [value, setValue] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!value.trim()) return;
    try {
      await onSubmit(value.trim());
      setValue("");
      setError("");
    } catch (err) {
      setError(err?.message || "Unable to post comment");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <textarea
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Add a public comment"
        rows={3}
        className="w-full resize-none bg-neutral-900/60"
      />
      <div className="flex justify-end gap-2">
        <button
          type="submit"
          disabled={loading || !value.trim()}
          className="rounded-full bg-brand-500 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-400 disabled:opacity-50"
        >
          {loading ? "Posting..." : "Comment"}
        </button>
      </div>
      {error && <p className="text-xs text-brand-400">{error}</p>}
    </form>
  );
}

function CommentCard({ comment, currentUserId, onDelete }) {
  const owner = comment?.owner || {};
  const displayName = owner?.fullname || owner?.username || "Viewer";
  const ownerId = typeof comment?.owner === "string" ? comment.owner : comment?.owner?._id;
  const isOwner = currentUserId && ownerId === currentUserId;
  const createdLabel = comment?.createdAt
    ? formatDistanceToNowStrict(new Date(comment.createdAt), { addSuffix: true })
    : "Just now";

  const handleDelete = () => {
    if (!onDelete) return;
    if (confirm("Delete this comment?")) {
      onDelete(comment._id);
    }
  };

  return (
    <article className="flex gap-3">
      <Avatar src={owner?.avatar?.url || owner?.avatar} alt={owner?.username} size={36} />
      <div className="flex-1 space-y-1">
        <div className="flex flex-wrap items-center gap-2 text-sm text-neutral-400">
          <span className="font-medium text-neutral-100">{displayName}</span>
          <span>{createdLabel}</span>
        </div>
        <p className="text-sm text-neutral-100 whitespace-pre-line">{comment?.content}</p>
        {isOwner && (
          <button
            type="button"
            onClick={handleDelete}
            className="text-xs text-neutral-500 hover:text-brand-400"
          >
            Delete
          </button>
        )}
      </div>
    </article>
  );
}

export default function VideoComments({ videoId }) {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState("");
  const [hasMore, setHasMore] = useState(false);

  const currentUserId = useMemo(() => user?._id, [user]);

  const loadComments = useCallback(async (pageNumber = 1) => {
    setLoading(true);
    try {
      const result = await getVideoComments(videoId, { page: pageNumber, limit: 10 });
      const docs = result?.docs || result?.comments || [];
      if (pageNumber === 1) {
        setComments(docs);
      } else {
        setComments((prev) => [...prev, ...docs]);
      }
      setHasMore(result?.hasNextPage || pageNumber < (result?.totalPages || 1));
      setError("");
    } catch (err) {
      setError(err?.message || "Failed to load comments");
    } finally {
      setLoading(false);
    }
  }, [videoId]);

  useEffect(() => {
    if (!videoId) return;
    loadComments(1);
    setPage(1);
  }, [videoId, loadComments]);

  const handleAddComment = async (content) => {
    if (!user) {
      throw new Error("Please sign in to comment");
    }

    setPosting(true);
    try {
      const result = await addComment(videoId, { content });
      const created = result || result?.data;
      setComments((prev) => [created, ...prev]);
    } catch (err) {
      throw err;
    } finally {
      setPosting(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await deleteComment(commentId);
      setComments((prev) => prev.filter((comment) => comment._id !== commentId));
    } catch (err) {
      console.error(err);
    }
  };

  const handleLoadMore = async () => {
    const nextPage = page + 1;
    await loadComments(nextPage);
    setPage(nextPage);
  };

  return (
    <section className="space-y-6">
      <header className="space-y-1">
        <h2 className="text-lg font-semibold text-neutral-100">Comments</h2>
        <p className="text-sm text-neutral-500">Join the conversation</p>
      </header>

      {user ? (
        <CommentForm onSubmit={handleAddComment} loading={posting} />
      ) : (
        <p className="rounded-xl border border-neutral-900 bg-neutral-950/60 p-4 text-sm text-neutral-400">
          <button
            type="button"
            className="font-medium text-brand-400 underline"
            onClick={() => {
              if (typeof window !== "undefined") {
                window.location.href = `/login?redirect=/watch/${videoId}`;
              }
            }}
          >
            Sign in
          </button>{" "}
          to add a comment.
        </p>
      )}

      {error && <p className="text-sm text-brand-400">{error}</p>}

      <div className="space-y-4">
        {comments.map((comment) => (
          <CommentCard
            key={comment._id}
            comment={comment}
            currentUserId={currentUserId}
            onDelete={handleDeleteComment}
          />
        ))}
        {!loading && comments.length === 0 && (
          <p className="text-sm text-neutral-500">No comments yet. Be the first to share your thoughts!</p>
        )}
      </div>

      {hasMore && (
        <button
          type="button"
          onClick={handleLoadMore}
          disabled={loading}
          className="rounded-full border border-neutral-800 px-4 py-2 text-sm text-neutral-300 hover:border-brand-500 hover:text-brand-400 disabled:opacity-50"
        >
          {loading ? "Loading..." : "Load more"}
        </button>
      )}
    </section>
  );
}
