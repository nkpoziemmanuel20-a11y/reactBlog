import { useEffect, useState } from "react";
import { apiRequest } from "../services/api";

async function uploadImageToCloudinary(file) {
  const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

  if (!cloudName || !uploadPreset) {
    throw new Error(
      "Cloudinary is not configured. Set VITE_CLOUDINARY_CLOUD_NAME and VITE_CLOUDINARY_UPLOAD_PRESET in blog/.env."
    );
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", uploadPreset);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    {
      method: "POST",
      body: formData,
    }
  );

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error?.message || "Image upload failed");
  }

  return data.secure_url;
}

function AdminDashboard() {
  const [posts, setPosts] = useState([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [image, setImage] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchAdminPosts = async () => {
    const data = await apiRequest("/api/posts");
    setPosts(Array.isArray(data) ? data : data.posts || []);
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await apiRequest("/api/posts");
        if (!cancelled) setPosts(Array.isArray(data) ? data : data.posts || []);
      } catch (err) {
        if (!cancelled) setError(err.message);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const resetForm = () => {
    setTitle("");
    setContent("");
    setImage("");
    setImageFile(null);
    setImagePreview("");
    setEditingId(null);
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      setImageFile(null);
      setImagePreview("");
      return;
    }

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    try {
      let imageUrl = image.trim();
      if (imageFile) {
        imageUrl = await uploadImageToCloudinary(imageFile);
      }

      const payload = {
        title: title.trim(),
        content: content.trim(),
        image: imageUrl,
      };

      if (editingId) {
        await apiRequest(`/api/posts/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        setMessage("Post updated successfully.");
      } else {
        await apiRequest("/api/posts", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setMessage("Post published to database.");
      }

      resetForm();
      await fetchAdminPosts();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (post) => {
    setEditingId(post._id || post.id);
    setTitle(post.title || "");
    setContent(post.content || "");
    setImage(post.image || "");
    setImageFile(null);
    setImagePreview(post.image || "");
    setError("");
    setMessage("");
  };

  const handleDelete = async (id) => {
    setError("");
    setMessage("");

    try {
      await apiRequest(`/api/posts/${id}`, {
        method: "DELETE",
      });
      setMessage("Post deleted.");
      if (editingId === id) {
        resetForm();
      }
      await fetchAdminPosts();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="admin-container">
      <h1>Admin Dashboard</h1>

      {message && <p className="success-msg">{message}</p>}
      {error && <p className="error-msg">{error}</p>}

      <form onSubmit={handleSubmit} className="admin-form">
        <h3>{editingId ? "Edit Post" : "Create New Post"}</h3>
        <input
          type="text"
          placeholder="Post Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          className="form-input"
        />
        <label className="file-label">
          Post Image
          <input
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="form-input"
          />
        </label>
        {imagePreview && (
          <img
            src={imagePreview}
            alt="Post preview"
            className="image-preview"
          />
        )}
        <textarea
          placeholder="Post Content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          required
          rows="5"
          className="form-input"
        />
        <button
          type="submit"
          disabled={loading}
          className={editingId ? "btn-warning" : "btn-success"}
        >
          {loading
            ? "Saving..."
            : editingId
            ? "Update Post"
            : "Publish Post"}
        </button>
      </form>

      <h3>Existing Posts</h3>
      {posts.length === 0 ? (
        <p>No posts yet.</p>
      ) : (
        posts.map((p) => {
          const postId = p._id || p.id;
          return (
            <div key={postId} className="post-item">
              <span><strong>{p.title}</strong></span>
              <div className="action-buttons">
                <button onClick={() => handleEdit(p)} className="btn-edit">
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(postId)}
                  className="btn-delete"
                >
                  Delete
                </button>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}

export default AdminDashboard;
