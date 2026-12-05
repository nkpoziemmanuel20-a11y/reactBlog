import { Link } from "react-router-dom";

function BlogCard({ post }) {
  const postId = post._id || post.id;
  const displayDate = post.date || (post.createdAt ? new Date(post.createdAt).toLocaleDateString() : "");

  return (
    <div className="blog-card">
      <div>
        {post.image && (
          <img src={post.image} alt={post.title} className="blog-card-img" />
        )}
        <h3>{post.title}</h3>
        <p className="blog-card-date">{displayDate}</p>
        <p>{post.content ? `${post.content.substring(0, 80)}...` : ""}</p>
      </div>
      <Link to={`/blog/${postId}`} className="read-more-link">
        Read More
      </Link>
    </div>
  );
}

export default BlogCard;