import { useState, useEffect } from "react";
import axios from "axios";

function App() {
  const [token, setToken] = useState("");
  const [role, setRole] = useState("");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("IT");
  const [priority, setPriority] = useState("Medium");

  const [requests, setRequests] = useState([]);
  const [filterStatus, setFilterStatus] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [filterPriority, setFilterPriority] = useState("");

  // LOGIN
  const login = async () => {
    try {
      const res = await axios.post("http://localhost:5001/login", {
        email: "admin@mail.com",
        password: "123456"
      });

      setToken(res.data.token);
      const payload = JSON.parse(atob(res.data.token.split(".")[1]));
      setRole(payload.role);
      alert("Logged in as " + payload.role);
    } catch (err) {
      alert("Login failed");
      console.log(err.response?.data || err.message);
    }
  };

  // LOGOUT
  const logout = () => {
    setToken("");
    setRole("");
    setRequests([]);
  };

  // CREATE REQUEST
  const createRequest = async () => {
    await axios.post(
      "http://localhost:5002/requests",
      {
        title,
        category,
        description: "System issue",
        priority,
        requesterName: "Harsh",
        requesterEmail: "test@mail.com"
      },
      { headers: { Authorization: token } }
    );

    setTitle("");
    fetchRequests();
  };

  // FETCH REQUESTS
  const fetchRequests = async () => {
    let query = "";

    if (filterStatus) query += `status=${filterStatus}&`;
    if (filterCategory) query += `category=${filterCategory}&`;
    if (filterPriority) query += `priority=${filterPriority}&`;

    const res = await axios.get(
      `http://localhost:5002/requests?${query}`,
      { headers: { Authorization: token } }
    );

    setRequests(res.data);
  };

  // UPDATE STATUS
  const updateStatus = async (id, status) => {
    await axios.patch(
      `http://localhost:5002/requests/${id}`,
      { status },
      { headers: { Authorization: token } }
    );
    fetchRequests();
  };

  useEffect(() => {
    if (token) fetchRequests();
  }, [token, filterStatus, filterCategory, filterPriority]);

  const statusColor = (status) => {
    if (status === "Open") return "#ff4d4f";
    if (status === "In Progress") return "#faad14";
    if (status === "Resolved") return "#52c41a";
    return "#ccc";
  };

  const priorityColor = (priority) => {
    if (priority === "High") return "#ff4d4f";
    if (priority === "Medium") return "#faad14";
    return "#52c41a";
  };

  return (
    <div style={container}>
      <div style={{ width: "100%" }}>

        {/* HEADER */}
        
        <div style={header}>
          <h1 style={titleStyle}>Smart Service Portal</h1>
          <p style={{ color: "yellow" }}>Current Role: {role}</p>

          <div>
            {!token ? (
              <button style={primaryBtn} onClick={login}>
                Login
              </button>
            ) : (
              <>
              
                <span style={roleText}>Role: {role}</span>
                <button
                  style={{ ...primaryBtn, backgroundColor: "#dc2626" }}
                  onClick={logout}
                >
                  Logout
                </button>
              </>
            )}
          </div>
        </div>

        {/* CREATE REQUEST */}
        <div style={card}>
          <h3>Create Request</h3>

          <input
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            style={input}
          />

          <select style={input} onChange={(e) => setCategory(e.target.value)}>
            <option value="IT">IT</option>
            <option value="Admin">Admin</option>
            <option value="Facilities">Facilities</option>
          </select>

          <select style={input} onChange={(e) => setPriority(e.target.value)}>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>

          <button
            style={{
              ...primaryBtn,
              opacity: token ? 1 : 0.5,
              cursor: token ? "pointer" : "not-allowed"
            }}
            disabled={!token}
            onClick={createRequest}
          >
            Submit
          </button>
        </div>

        {/* FILTERS */}
        <div style={card}>
          <h3>Filters</h3>

          <select style={input} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="">All Status</option>
            <option value="Open">Open</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
          </select>

          <select style={input} onChange={(e) => setFilterCategory(e.target.value)}>
            <option value="">All Categories</option>
            <option value="IT">IT</option>
            <option value="Admin">Admin</option>
            <option value="Facilities">Facilities</option>
          </select>

          <select style={input} onChange={(e) => setFilterPriority(e.target.value)}>
            <option value="">All Priorities</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>
        </div>

        {/* REQUEST LIST */}
        <div style={card}>
          <h3>All Requests ({requests.length})</h3>

          {requests.map((req) => (
            <div key={req._id} style={requestCard}>
              <div style={{ flex: 1 }}>
                <strong>{req.title}</strong>
                <p>Category: {req.category}</p>
                <p style={{ color: priorityColor(req.priority) }}>
                  Priority: {req.priority}
                </p>

                <div style={{ display: "flex", alignItems: "center", gap: "15px" }}>
                  <span
                    style={{
                      color: statusColor(req.status),
                      fontWeight: "bold"
                    }}
                  >
                    {req.status}
                  </span>

                  {/* STATUS DROPDOWN */}
                  {role === "admin" && req.status !== "Resolved" && (
                    <select
                      style={input}
                      onChange={(e) =>
                        updateStatus(req._id, e.target.value)
                      }
                    >
                      <option value="">Update</option>

                      {req.status === "Open" && (
                        <option value="In Progress">
                          Move to In Progress
                        </option>
                      )}

                      {req.status === "In Progress" && (
                        <option value="Resolved">
                          Mark as Resolved
                        </option>
                      )}
                    </select>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}

/* ---------- STYLES ---------- */

const container = {
  minHeight: "100vh",
  backgroundColor: "#0f172a",
  color: "#f1f5f9",
  fontFamily: "Segoe UI, sans-serif",
  padding: "40px 60px"
};

const header = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: "30px"
};

const roleText = {
  marginRight: "15px",
  fontWeight: "bold",
  color: "#38bdf8"
};

const titleStyle = {
  color: "#38bdf8"
};

const card = {
  backgroundColor: "#1e293b",
  padding: "20px",
  borderRadius: "12px",
  marginBottom: "20px"
};

const input = {
  padding: "10px",
  marginRight: "10px",
  borderRadius: "8px",
  border: "1px solid #334155",
  backgroundColor: "#0f172a",
  color: "#f1f5f9"
};

const primaryBtn = {
  padding: "10px 18px",
  borderRadius: "8px",
  border: "none",
  backgroundColor: "#2563eb",
  color: "#fff",
  cursor: "pointer"
};

const requestCard = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  padding: "15px 0",
  borderBottom: "1px solid #334155"
};

export default App;