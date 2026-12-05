import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { apiRequest } from "../services/api";

function BlogPost() {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchPost() {
      try {
        const data = await apiRequest(`/api/posts/${id}`);
        setPost(data);
      } catch (err) {
        setError(err.message || "Failed to load post");
      } finally {
        setLoading(false);
      }
    }

    fetchPost();
  }, [id]);

  if (loading) return <p>Loading post...</p>;

  if (error || !post) {
    return (
      <div className="post-details">
        <h2>{error || "Post Not Found"}</h2>
        <Link to="/" className="back-link">Back to Home</Link>
      </div>
    );
  }

  const displayDate =
    post.date || (post.createdAt ? new Date(post.createdAt).toLocaleDateString() : "");

  return (
    <div className="post-details">
      <h1>{post.title}</h1>
      {displayDate && <p className="blog-card-date">{displayDate}</p>}
      {post.image && <img src={post.image} alt={post.title} className="post-details-img" />}
      <p className="post-details-content">{post.content}</p>
      <Link to="/" className="back-link">&larr; Back to All Posts</Link>
    </div>
  );
}

export default BlogPost;
