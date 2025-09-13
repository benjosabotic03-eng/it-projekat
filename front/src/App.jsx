import React, { useState, useEffect } from "react";

const API_BASE = "http://localhost:3000/api";

// Auth Context
const AuthContext = React.createContext();

// Auth Provider Component
const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      fetch(`${API_BASE}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => res.json())
        .then((data) => {
          if (!data.error) {
            setUser(data);
          } else {
            localStorage.removeItem("token");
          }
        })
        .catch(() => {
          localStorage.removeItem("token");
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (username, password) => {
    const response = await fetch(`${API_BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    const data = await response.json();

    if (data.token) {
      localStorage.setItem("token", data.token);
      setUser(data.user);
      return { success: true };
    }
    return { success: false, error: data.error };
  };

  const register = async (username, email, password) => {
    const response = await fetch(`${API_BASE}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, email, password }),
    });
    const data = await response.json();

    if (data.token) {
      localStorage.setItem("token", data.token);
      setUser(data.user);
      return { success: true };
    }
    return { success: false, error: data.error };
  };

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

// Login/Register Component
const LoginRegister = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login, register } = React.useContext(AuthContext);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const result = isLogin
      ? await login(formData.username, formData.password)
      : await register(formData.username, formData.email, formData.password);

    if (!result.success) {
      setError(result.error);
    }
    setLoading(false);
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#f0f4f8",
        width: "100vw",
      }}
    >
      <div
        style={{
          backgroundColor: "white",
          padding: "2rem",
          borderRadius: "8px",
          boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
          width: "100%",
          maxWidth: "400px",
        }}
      >
        <h2
          style={{
            textAlign: "center",
            marginBottom: "1.5rem",
            color: "#4a5568",
          }}
        >
          {isLogin ? "Login" : "Register"}
        </h2>

        <div>
          <div style={{ marginBottom: "1rem" }}>
            <input
              type="text"
              placeholder="Username"
              value={formData.username}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, username: e.target.value }))
              }
              style={{
                width: "100%",
                padding: "0.75rem",
                border: "1px solid #e2e8f0",
                borderRadius: "4px",
                fontSize: "1rem",
                boxSizing: "border-box",
              }}
            />
          </div>

          {!isLogin && (
            <div style={{ marginBottom: "1rem" }}>
              <input
                type="email"
                placeholder="Email"
                value={formData.email}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, email: e.target.value }))
                }
                style={{
                  width: "100%",
                  padding: "0.75rem",
                  border: "1px solid #e2e8f0",
                  borderRadius: "4px",
                  fontSize: "1rem",
                  boxSizing: "border-box",
                }}
              />
            </div>
          )}

          <div style={{ marginBottom: "1.5rem" }}>
            <input
              type="password"
              placeholder="Password"
              value={formData.password}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, password: e.target.value }))
              }
              style={{
                width: "100%",
                padding: "0.75rem",
                border: "1px solid #e2e8f0",
                borderRadius: "4px",
                fontSize: "1rem",
                boxSizing: "border-box",
              }}
            />
          </div>

          {error && (
            <div
              style={{
                color: "#e53e3e",
                marginBottom: "1rem",
                fontSize: "0.875rem",
                textAlign: "center",
              }}
            >
              {error}
            </div>
          )}

          <button
            onClick={handleSubmit}
            disabled={loading}
            style={{
              width: "100%",
              padding: "0.75rem",
              backgroundColor: "#4299e1",
              color: "white",
              border: "none",
              borderRadius: "4px",
              fontSize: "1rem",
              cursor: loading ? "not-allowed" : "pointer",
              opacity: loading ? 0.6 : 1,
            }}
          >
            {loading ? "Processing..." : isLogin ? "Login" : "Register"}
          </button>
        </div>

        <p style={{ textAlign: "center", marginTop: "1rem", color: "#718096" }}>
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <button
            onClick={() => {
              setIsLogin(!isLogin);
              setError("");
              setFormData({ username: "", email: "", password: "" });
            }}
            style={{
              background: "none",
              border: "none",
              color: "#4299e1",
              cursor: "pointer",
              textDecoration: "underline",
            }}
          >
            {isLogin ? "Register" : "Login"}
          </button>
        </p>
      </div>
    </div>
  );
};

// Admin Dashboard Component
const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState("users");
  const [users, setUsers] = useState([]);
  const [posts, setPosts] = useState([]);
  const [newPost, setNewPost] = useState({ title: "", content: "" });
  const [loading, setLoading] = useState(false);
  const { logout } = React.useContext(AuthContext);

  const fetchUsers = async () => {
    const token = localStorage.getItem("token");
    const response = await fetch(`${API_BASE}/admin/users`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await response.json();
    if (!data.error) setUsers(data);
  };

  const fetchPosts = async () => {
    const response = await fetch(`${API_BASE}/posts`);
    const data = await response.json();
    if (!data.error) setPosts(data);
  };

  useEffect(() => {
    if (activeTab === "users") fetchUsers();
    if (activeTab === "posts") fetchPosts();
  }, [activeTab]);

  const deleteUser = async (userId) => {
    if (!confirm("Are you sure you want to delete this user?")) return;

    const token = localStorage.getItem("token");
    const response = await fetch(`${API_BASE}/admin/users/${userId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });

    if (response.ok) {
      fetchUsers();
    }
  };

  const createPost = async () => {
    if (!newPost.title || !newPost.content) return;

    setLoading(true);
    const token = localStorage.getItem("token");
    const response = await fetch(`${API_BASE}/admin/posts`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(newPost),
    });

    if (response.ok) {
      setNewPost({ title: "", content: "" });
      fetchPosts();
    }
    setLoading(false);
  };

  const deletePost = async (postId) => {
    if (!confirm("Are you sure you want to delete this post?")) return;

    const token = localStorage.getItem("token");
    const response = await fetch(`${API_BASE}/admin/posts/${postId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });

    if (response.ok) {
      fetchPosts();
    }
  };

  return (
    <div
      style={{ backgroundColor: "#f7fafc", minHeight: "100vh", width: "100vw" }}
    >
      <div
        style={{
          backgroundColor: "white",
          padding: "1rem 2rem",
          borderBottom: "1px solid #e2e8f0",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <h1 style={{ color: "#2d3748", margin: 0 }}>Admin Dashboard</h1>
        <button
          onClick={logout}
          style={{
            padding: "0.5rem 1rem",
            backgroundColor: "#e53e3e",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
          }}
        >
          Logout
        </button>
      </div>

      <div style={{ padding: "2rem" }}>
        <div style={{ marginBottom: "2rem" }}>
          <button
            onClick={() => setActiveTab("users")}
            style={{
              padding: "0.75rem 1.5rem",
              marginRight: "1rem",
              backgroundColor: activeTab === "users" ? "#4299e1" : "#e2e8f0",
              color: activeTab === "users" ? "white" : "#4a5568",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer",
            }}
          >
            Users
          </button>
          <button
            onClick={() => setActiveTab("posts")}
            style={{
              padding: "0.75rem 1.5rem",
              backgroundColor: activeTab === "posts" ? "#4299e1" : "#e2e8f0",
              color: activeTab === "posts" ? "white" : "#4a5568",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer",
            }}
          >
            Posts
          </button>
        </div>

        {activeTab === "users" && (
          <div
            style={{
              backgroundColor: "white",
              borderRadius: "8px",
              padding: "2rem",
            }}
          >
            <h2 style={{ marginBottom: "1.5rem", color: "#2d3748" }}>Users</h2>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ backgroundColor: "#f7fafc", color: "#2d3748" }}>
                    <th
                      style={{
                        padding: "0.75rem",
                        textAlign: "left",
                        borderBottom: "1px solid #e2e8f0",
                      }}
                    >
                      Username
                    </th>
                    <th
                      style={{
                        padding: "0.75rem",
                        textAlign: "left",
                        borderBottom: "1px solid #e2e8f0",
                      }}
                    >
                      Email
                    </th>
                    <th
                      style={{
                        padding: "0.75rem",
                        textAlign: "left",
                        borderBottom: "1px solid #e2e8f0",
                      }}
                    >
                      Admin
                    </th>
                    <th
                      style={{
                        padding: "0.75rem",
                        textAlign: "left",
                        borderBottom: "1px solid #e2e8f0",
                      }}
                    >
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id}>
                      <td
                        style={{
                          padding: "0.75rem",
                          borderBottom: "1px solid #e2e8f0",
                          color: "#2d3748",
                        }}
                      >
                        {user.username}
                      </td>
                      <td
                        style={{
                          padding: "0.75rem",
                          borderBottom: "1px solid #e2e8f0",
                        }}
                      >
                        {user.email}
                      </td>
                      <td
                        style={{
                          padding: "0.75rem",
                          borderBottom: "1px solid #e2e8f0",
                        }}
                      >
                        {user.is_admin ? "Yes" : "No"}
                      </td>
                      <td
                        style={{
                          padding: "0.75rem",
                          borderBottom: "1px solid #e2e8f0",
                        }}
                      >
                        <button
                          onClick={() => deleteUser(user.id)}
                          style={{
                            padding: "0.25rem 0.75rem",
                            backgroundColor: "#fed7d7",
                            color: "#c53030",
                            border: "none",
                            borderRadius: "4px",
                            cursor: "pointer",
                            fontSize: "0.875rem",
                          }}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === "posts" && (
          <div>
            <div
              style={{
                backgroundColor: "white",
                borderRadius: "8px",
                padding: "2rem",
                marginBottom: "2rem",
              }}
            >
              <h2 style={{ marginBottom: "1.5rem", color: "#2d3748" }}>
                Create New Post
              </h2>
              <div>
                <div style={{ marginBottom: "1rem" }}>
                  <input
                    type="text"
                    placeholder="Post title"
                    value={newPost.title}
                    onChange={(e) =>
                      setNewPost((prev) => ({ ...prev, title: e.target.value }))
                    }
                    style={{
                      width: "100%",
                      padding: "0.75rem",
                      border: "1px solid #e2e8f0",
                      borderRadius: "4px",
                      fontSize: "1rem",
                      boxSizing: "border-box",
                    }}
                  />
                </div>
                <div style={{ marginBottom: "1.5rem" }}>
                  <textarea
                    placeholder="Post content"
                    value={newPost.content}
                    onChange={(e) =>
                      setNewPost((prev) => ({
                        ...prev,
                        content: e.target.value,
                      }))
                    }
                    rows="6"
                    style={{
                      width: "100%",
                      padding: "0.75rem",
                      border: "1px solid #e2e8f0",
                      borderRadius: "4px",
                      fontSize: "1rem",
                      resize: "vertical",
                      boxSizing: "border-box",
                    }}
                  />
                </div>
                <button
                  onClick={createPost}
                  disabled={loading}
                  style={{
                    padding: "0.75rem 1.5rem",
                    backgroundColor: "#48bb78",
                    color: "white",
                    border: "none",
                    borderRadius: "4px",
                    cursor: loading ? "not-allowed" : "pointer",
                    opacity: loading ? 0.6 : 1,
                  }}
                >
                  {loading ? "Creating..." : "Create Post"}
                </button>
              </div>
            </div>

            <div
              style={{
                backgroundColor: "white",
                borderRadius: "8px",
                padding: "2rem",
              }}
            >
              <h2 style={{ marginBottom: "1.5rem", color: "#2d3748" }}>
                All Posts
              </h2>
              {posts.map((post) => (
                <div
                  key={post.id}
                  style={{
                    border: "1px solid #e2e8f0",
                    borderRadius: "4px",
                    padding: "1rem",
                    marginBottom: "1rem",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                    }}
                  >
                    <div style={{ flex: 1 }}>
                      <h3 style={{ margin: "0 0 0.5rem 0", color: "#2d3748" }}>
                        {post.title}
                      </h3>
                      <p
                        style={{
                          margin: "0 0 0.5rem 0",
                          color: "#718096",
                          fontSize: "0.875rem",
                        }}
                      >
                        By {post.author} •{" "}
                        {new Date(post.created_at).toLocaleDateString()}
                      </p>
                      <p style={{ color: "#4a5568" }}>
                        {post.content.substring(0, 200)}...
                      </p>
                    </div>
                    <button
                      onClick={() => deletePost(post.id)}
                      style={{
                        padding: "0.25rem 0.75rem",
                        backgroundColor: "#fed7d7",
                        color: "#c53030",
                        border: "none",
                        borderRadius: "4px",
                        cursor: "pointer",
                        fontSize: "0.875rem",
                        marginLeft: "1rem",
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// User Dashboard Component
const UserDashboard = () => {
  const [posts, setPosts] = useState([]);
  const [selectedPost, setSelectedPost] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(false);
  const { logout } = React.useContext(AuthContext);

  const fetchPosts = async (search = "") => {
    const url = search
      ? `${API_BASE}/posts?search=${encodeURIComponent(search)}`
      : `${API_BASE}/posts`;
    const response = await fetch(url);
    const data = await response.json();
    if (!data.error) setPosts(data);
  };

  const fetchPost = async (postId) => {
    const response = await fetch(`${API_BASE}/posts/${postId}`);
    const data = await response.json();
    if (!data.error) setSelectedPost(data);
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const handleSearch = () => {
    fetchPosts(searchTerm);
  };

  const addComment = async () => {
    if (!newComment.trim()) return;

    setLoading(true);
    const token = localStorage.getItem("token");
    const response = await fetch(
      `${API_BASE}/posts/${selectedPost.id}/comments`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ content: newComment }),
      }
    );

    if (response.ok) {
      setNewComment("");
      fetchPost(selectedPost.id);
    }
    setLoading(false);
  };

  if (selectedPost) {
    return (
      <div
        style={{
          backgroundColor: "#f7fafc",
          minHeight: "100vh",
          width: "100vw",
        }}
      >
        <div
          style={{
            backgroundColor: "white",
            padding: "1rem 2rem",
            borderBottom: "1px solid #e2e8f0",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div style={{ display: "flex", alignItems: "center" }}>
            <button
              onClick={() => setSelectedPost(null)}
              style={{
                padding: "0.5rem 1rem",
                backgroundColor: "#e2e8f0",
                color: "#4a5568",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
                marginRight: "1rem",
              }}
            >
              ← Back
            </button>
            <h1 style={{ color: "#2d3748", margin: 0 }}>News Platform</h1>
          </div>
          <button
            onClick={logout}
            style={{
              padding: "0.5rem 1rem",
              backgroundColor: "#e53e3e",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer",
            }}
          >
            Logout
          </button>
        </div>

        <div style={{ padding: "2rem", maxWidth: "800px", margin: "0 auto" }}>
          <div
            style={{
              backgroundColor: "white",
              borderRadius: "8px",
              padding: "2rem",
              marginBottom: "2rem",
            }}
          >
            <h1 style={{ color: "#2d3748", marginBottom: "1rem" }}>
              {selectedPost.title}
            </h1>
            <p
              style={{
                color: "#718096",
                fontSize: "0.875rem",
                marginBottom: "1.5rem",
              }}
            >
              By {selectedPost.author} •{" "}
              {new Date(selectedPost.created_at).toLocaleDateString()}
            </p>
            <div
              style={{
                color: "#4a5568",
                lineHeight: "1.6",
                whiteSpace: "pre-wrap",
              }}
            >
              {selectedPost.content}
            </div>
          </div>

          <div
            style={{
              backgroundColor: "white",
              borderRadius: "8px",
              padding: "2rem",
            }}
          >
            <h2 style={{ color: "#2d3748", marginBottom: "1.5rem" }}>
              Comments ({selectedPost.comments?.length || 0})
            </h2>

            <div style={{ marginBottom: "2rem" }}>
              <textarea
                placeholder="Add a comment..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                rows="3"
                style={{
                  width: "100%",
                  padding: "0.75rem",
                  border: "1px solid #e2e8f0",
                  borderRadius: "4px",
                  fontSize: "1rem",
                  marginBottom: "1rem",
                  resize: "vertical",
                  boxSizing: "border-box",
                }}
              />
              <button
                onClick={addComment}
                disabled={loading || !newComment.trim()}
                style={{
                  padding: "0.75rem 1.5rem",
                  backgroundColor: "#4299e1",
                  color: "white",
                  border: "none",
                  borderRadius: "4px",
                  cursor:
                    loading || !newComment.trim() ? "not-allowed" : "pointer",
                  opacity: loading || !newComment.trim() ? 0.6 : 1,
                }}
              >
                {loading ? "Adding..." : "Add Comment"}
              </button>
            </div>

            <div>
              {selectedPost.comments?.map((comment) => (
                <div
                  key={comment.id}
                  style={{
                    borderBottom: "1px solid #e2e8f0",
                    paddingBottom: "1rem",
                    marginBottom: "1rem",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: "0.5rem",
                    }}
                  >
                    <span style={{ fontWeight: "bold", color: "#2d3748" }}>
                      {comment.author}
                    </span>
                    <span style={{ fontSize: "0.875rem", color: "#718096" }}>
                      {new Date(comment.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <p style={{ color: "#4a5568", margin: 0 }}>
                    {comment.content}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{ backgroundColor: "#f7fafc", minHeight: "100vh", width: "100vw" }}
    >
      <div
        style={{
          backgroundColor: "white",
          padding: "1rem 2rem",
          borderBottom: "1px solid #e2e8f0",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <h1 style={{ color: "#2d3748", margin: 0 }}>News Platform</h1>
        <button
          onClick={logout}
          style={{
            padding: "0.5rem 1rem",
            backgroundColor: "#e53e3e",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
          }}
        >
          Logout
        </button>
      </div>

      <div style={{ padding: "2rem", maxWidth: "800px", margin: "0 auto" }}>
        <div
          style={{
            backgroundColor: "white",
            borderRadius: "8px",
            padding: "2rem",
            marginBottom: "2rem",
          }}
        >
          <div style={{ display: "flex", gap: "1rem" }}>
            <input
              type="text"
              placeholder="Search posts..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                flex: 1,
                padding: "0.75rem",
                border: "1px solid #e2e8f0",
                borderRadius: "4px",
                fontSize: "1rem",
                boxSizing: "border-box",
              }}
            />
            <button
              onClick={handleSearch}
              style={{
                padding: "0.75rem 1.5rem",
                backgroundColor: "#4299e1",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
              }}
            >
              Search
            </button>
            {searchTerm && (
              <button
                onClick={() => {
                  setSearchTerm("");
                  fetchPosts();
                }}
                style={{
                  padding: "0.75rem 1rem",
                  backgroundColor: "#e2e8f0",
                  color: "#4a5568",
                  border: "none",
                  borderRadius: "4px",
                  cursor: "pointer",
                }}
              >
                Clear
              </button>
            )}
          </div>
        </div>

        <div>
          {posts.map((post) => (
            <div
              key={post.id}
              onClick={() => fetchPost(post.id)}
              style={{
                backgroundColor: "white",
                borderRadius: "8px",
                padding: "2rem",
                marginBottom: "1.5rem",
                cursor: "pointer",
                transition: "transform 0.2s",
                border: "1px solid #e2e8f0",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.transform = "translateY(-2px)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.transform = "translateY(0)")
              }
            >
              <h2 style={{ color: "#2d3748", marginBottom: "0.5rem" }}>
                {post.title}
              </h2>
              <p
                style={{
                  color: "#718096",
                  fontSize: "0.875rem",
                  marginBottom: "1rem",
                }}
              >
                By {post.author} •{" "}
                {new Date(post.created_at).toLocaleDateString()}
              </p>
              <p style={{ color: "#4a5568" }}>
                {post.content.substring(0, 300)}...
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Main App Component
const App = () => {
  const { user, loading } = React.useContext(AuthContext);

  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "100vh",
          backgroundColor: "#f0f4f8",
        }}
      >
        <div style={{ color: "#4a5568", fontSize: "1.25rem" }}>Loading...</div>
      </div>
    );
  }

  if (!user) {
    return <LoginRegister />;
  }

  return user.is_admin ? <AdminDashboard /> : <UserDashboard />;
};

// Root Component
const Root = () => {
  return (
    <AuthProvider>
      <App />
    </AuthProvider>
  );
};

export default Root;
