import { useEffect, useState } from "react";
import { apiRequest } from "../services/api";
import BlogCard from "../components/BlogCard";

function Home() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchPosts() {
      try {
        // Change '/api/posts' if your server.js mounts postROutes on a different path
        const data = await apiRequest("/api/posts");
        setPosts(Array.isArray(data) ? data : data.posts || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchPosts();
  }, []);

  if (loading) return <p>Loading posts...</p>;
  if (error) return <p>{error}</p>;

  return (
    <section>
      <h2>Latest Blog Posts</h2>
      {posts.length === 0 ? (
        <p>No posts found yet.</p>
      ) : (
        <div className="posts-grid">
          {posts.map((post) => (
            <BlogCard key={post._id || post.id} post={post} />
          ))}
        </div>
      )}
    </section>
  );
}

export default Home;