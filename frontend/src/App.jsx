import { useEffect, useMemo, useState } from "react";
import { api } from "./api";

/** --------- Small UI helpers --------- */
function Card({ title, children }) {
  return (
    <div style={{ border: "1px solid #e5e5e5", borderRadius: 10, padding: 16, background: "#fff" }}>
      {title && <h3 style={{ margin: "0 0 12px 0" }}>{title}</h3>}
      {children}
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div style={{ marginBottom: 10 }}>
      <div style={{ fontSize: 12, color: "#555", marginBottom: 6 }}>{label}</div>
      {children}
    </div>
  );
}

/** --------- Login --------- */
function Login({ onLoggedIn }) {
  const [email, setEmail] = useState("admin@local.com");
  const [password, setPassword] = useState("Admin123");
  const [error, setError] = useState("");

  async function handleLogin(e) {
    e.preventDefault();
    setError("");
    try {
      const data = await api("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      localStorage.setItem("token", data.access_token);
      onLoggedIn();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
  <div
    style={{
      position: "fixed",
      top: 0,
      left: 0,
      width: "100vw",
      height: "100vh",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: "#f3f4f6",
      fontFamily: "Arial, sans-serif",
    }}
  >
    <div
      style={{
        width: 380,
        padding: 30,
        background: "#fff",
        borderRadius: 12,
        boxShadow: "0 8px 25px rgba(0,0,0,0.1)",
        textAlign: "center",
      }}
    >
      <h2
        style={{
          fontSize: 30,
          fontWeight: "bold",
          marginBottom: 20,
          background: "linear-gradient(90deg, #9a2fff, #248add)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "",
        }}
      >
        SUNUS
      </h2>

      <form onSubmit={handleLogin}>
        <input
          style={{
            width: "100%",
            padding: 12,
            marginBottom: 15,
            borderRadius: 6,
            border: "1px solid #71ca69",
          }}
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          style={{
            width: "100%",
            padding: 12,
            marginBottom: 20,
            borderRadius: 6,
            border: "1px solid #ccc",
          }}
          placeholder="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button
          style={{
            width: "100%",
            padding: 12,
            borderRadius: 6,
            border: "none",
            background: "#dd2476",
            color: "#fff",
            fontWeight: "bold",
            cursor: "pointer",
          }}
        >
          Login
        </button>
      </form>
    </div>
  </div>
);
}

/** --------- Pages --------- */
function OverviewPage() {
  return (
    <Card title="Overview">
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(400px, 1fr))", gap: 20 }}>
        Blank for now. Later we will show:
        <ul>
          <li>Project health summary</li>
          <li>Counts (projects, employees, leads)</li>
          <li>Recent activity</li>
        </ul>
      </div>
    </Card>
  );
}

function EmployeesPage({ users, reload }) {
  const [uEmail, setUEmail] = useState("");
  const [uPass, setUPass] = useState("");
  const [uRole, setURole] = useState("employee");
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  async function createUser(e) {
    e.preventDefault();
    setMsg("");
    setError("");
    try {
      await api("/users", {
        method: "POST",
        body: JSON.stringify({ email: uEmail, password: uPass, role: uRole }),
      });
      setUEmail("");
      setUPass("");
      setURole("employee");
      setMsg("Employee/User created ✅");
      await reload();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(400px, 1fr))", gap: 20 }}>
      <Card title="Add Employee / User">
        <form onSubmit={createUser} style={{ maxWidth: "100%" }}>
          <Field label="Email">
            <input
              style={{ width: "100%", padding: 10 }}
              placeholder="employee@company.com"
              value={uEmail}
              onChange={(e) => setUEmail(e.target.value)}
            />
          </Field>

          <Field label="Password">
            <input
              style={{ width: "100%", padding: 10 }}
              placeholder="Password"
              type="password"
              value={uPass}
              onChange={(e) => setUPass(e.target.value)}
            />
          </Field>

          <Field label="Role">
            <select
              style={{ width: "100%", padding: 10 }}
              value={uRole}
              onChange={(e) => setURole(e.target.value)}
            >
              <option value="employee">employee</option>
              <option value="lead">lead</option>
              <option value="dev">dev</option>
              <option value="qa">qa</option>
              <option value="devops">devops</option>
              <option value="admin">admin</option>
            </select>
          </Field>

          <button>Create Employee</button>

          {msg && <div style={{ marginTop: 10, background: "#e6ffe6", padding: 10, borderRadius: 8 }}>{msg}</div>}
          {error && <div style={{ marginTop: 10, background: "#ffe6e6", padding: 10, borderRadius: 8 }}>{error}</div>}
        </form>
      </Card>

      <Card title="Employees List">
        {!users.length ? (
          <div style={{ color: "#666" }}>No users yet. Add from the form above.</div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ textAlign: "left" }}>
                  <th style={{ padding: 8, borderBottom: "1px solid #eee" }}>ID</th>
                  <th style={{ padding: 8, borderBottom: "1px solid #eee" }}>Email</th>
                  <th style={{ padding: 8, borderBottom: "1px solid #eee" }}>Role</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td style={{ padding: 8, borderBottom: "1px solid #f2f2f2" }}>#{u.id}</td>
                    <td style={{ padding: 8, borderBottom: "1px solid #f2f2f2" }}>{u.email}</td>
                    <td style={{ padding: 8, borderBottom: "1px solid #f2f2f2" }}>{u.role}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

function ProjectsPage({ projects, users, reload }) {
  const [pName, setPName] = useState("");
  const [pDesc, setPDesc] = useState("");

  const [selectedProject, setSelectedProject] = useState("");
  const [selectedUser, setSelectedUser] = useState("");

  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  const employeesOnly = useMemo(() => {
    // you can change this filter any time. Right now: show everyone except admins (optional)
    return users.filter((u) => u.role !== "admin");
  }, [users]);

  async function createProject(e) {
    e.preventDefault();
    setMsg("");
    setError("");
    try {
      await api("/projects", {
        method: "POST",
        body: JSON.stringify({ name: pName, description: pDesc }),
      });
      setPName("");
      setPDesc("");
      setMsg("Project created ✅");
      await reload();
    } catch (err) {
      setError(err.message);
    }
  }

  async function addMember() {
    setMsg("");
    setError("");
    try {
      await api(`/projects/${selectedProject}/members/${selectedUser}`, { method: "POST" });
      setMsg("Member added ✅");
      await reload();
    } catch (err) {
      setError(err.message);
    }
  }

  async function makeLead() {
    setMsg("");
    setError("");
    try {
      await api(`/projects/${selectedProject}/lead/${selectedUser}`, { method: "POST" });
      setMsg("Lead assigned ✅");
      await reload();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(400px, 1fr))", gap: 20 }}>
        <Card title="Create Project">
          <form onSubmit={createProject}>
            <Field label="Project name">
              <input
                style={{ width: "100%", padding: 10 }}
                placeholder="Project name"
                value={pName}
                onChange={(e) => setPName(e.target.value)}
              />
            </Field>

            <Field label="Description">
              <input
                style={{ width: "100%", padding: 10 }}
                placeholder="Description"
                value={pDesc}
                onChange={(e) => setPDesc(e.target.value)}
              />
            </Field>

            <button>Create Project</button>
          </form>
        </Card>

        <Card title="Assign Members / Team Lead">
          <Field label="Select project">
            <select
              style={{ width: "100%", padding: 10 }}
              value={selectedProject}
              onChange={(e) => setSelectedProject(e.target.value)}
            >
              <option value="">-- Select project --</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  #{p.id} - {p.name}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Select employee">
            <select
              style={{ width: "100%", padding: 10 }}
              value={selectedUser}
              onChange={(e) => setSelectedUser(e.target.value)}
            >
              <option value="">-- Select employee --</option>
              {employeesOnly.map((u) => (
                <option key={u.id} value={u.id}>
                  #{u.id} - {u.email} ({u.role})
                </option>
              ))}
            </select>
          </Field>

          <div style={{ display: "flex", gap: 10 }}>
            <button disabled={!selectedProject || !selectedUser} onClick={addMember}>
              Add Member
            </button>
            <button disabled={!selectedProject || !selectedUser} onClick={makeLead}>
              Make Lead
            </button>
          </div>

          {msg && <div style={{ marginTop: 10, background: "#e6ffe6", padding: 10, borderRadius: 8 }}>{msg}</div>}
          {error && <div style={{ marginTop: 10, background: "#ffe6e6", padding: 10, borderRadius: 8 }}>{error}</div>}
        </Card>
      </div>

      <Card title="Projects List (with members)">
        {!projects.length ? (
          <div style={{ color: "#666" }}>No projects yet. Create one above.</div>
        ) : (
          <div style={{ display: "grid", gap: 10 }}>
            {projects.map((p) => (
              <div key={p.id} style={{ border: "1px solid #f0f0f0", borderRadius: 10, padding: 12 }}>
                <div style={{ fontWeight: 700 }}>
                  #{p.id} — {p.name}
                </div>
                <div style={{ color: "#555", marginTop: 4 }}>{p.description || "-"}</div>
                <div style={{ marginTop: 8 }}>
                  <b>Members:</b>{" "}
                  {p.members?.length
                    ? p.members.map((m) => `${m.email} (${m.role})`).join(", ")
                    : "None"}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

/** --------- Layout + Sidebar --------- */
function Dashboard({ onLogout }) {
  const [me, setMe] = useState(null);
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);

  const [active, setActive] = useState("overview"); // overview | projects | employees
  const [error, setError] = useState("");

  async function reload() {
    setError("");
    try {
      const meData = await api("/auth/me");
      setMe(meData);

      const p = await api("/projects");
      setProjects(p);

      // only admin can view/manage users list (your backend uses require_admin)
      const u = await api("/users");
      setUsers(u);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    reload();
  }, []);

  const pageTitle =
    active === "overview" ? "Overview" : active === "projects" ? "Projects" : "Employees";

  const MenuItem = ({ id, label }) => {
    const isActive = active === id;
    return (
      <button
        onClick={() => setActive(id)}
        style={{
          width: "100%",
          textAlign: "left",
          padding: "10px 12px",
          borderRadius: 10,
          border: "1px solid " + (isActive ? "#cfe2ff" : "transparent"),
          background: isActive ? "#eaf2ff" : "transparent",
          cursor: "pointer",
          fontWeight: isActive ? 700 : 500,
        }}
      >
        {label}
      </button>
    );
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f6f7fb", fontFamily: "Arial" }}>
      <div style={{ display: "grid", gridTemplateColumns: "260px 1fr" }}>
        {/* Sidebar */}
        <div style={{ padding: 16, borderRight: "1px solid #e9e9e9", background: "#fff" }}>
          <div style={{ fontSize: 18, fontWeight: 800, marginBottom: 14 }}>
            SUNUS
          </div>

          <div style={{ display: "grid", gap: 8 }}>
            <MenuItem id="overview" label="Overview" />
            <MenuItem id="projects" label="Projects" />
            <MenuItem id="employees" label="Employees" />
          </div>

          <div style={{ marginTop: 18, paddingTop: 12, borderTop: "1px solid #eee" }}>
            {me && (
              <div style={{ fontSize: 12, color: "#444", marginBottom: 10 }}>
                Signed in as <b>{me.email}</b> <br />
                Role: <b>{me.role}</b>
              </div>
            )}
            <button
              onClick={() => {
                localStorage.removeItem("token");
                onLogout();
              }}
              style={{ width: "100%" }}
            >
              Logout
            </button>
          </div>
        </div>

        {/* Main content */}
        <div style={{ padding: 22, width: "100%" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <h2 style={{ margin: 0 }}>{pageTitle}</h2>
            <button onClick={reload}>Refresh</button>
          </div>

          {error && (
            <div style={{ background: "#ffe6e6", padding: 12, borderRadius: 10, marginBottom: 12 }}>
              {error}
            </div>
          )}

          {active === "overview" && <OverviewPage />}
          {active === "projects" && <ProjectsPage projects={projects} users={users} reload={reload} />}
          {active === "employees" && <EmployeesPage users={users} reload={reload} />}
        </div>
      </div>
    </div>
  );
}

/** --------- App Root --------- */
export default function App() {
  const [loggedIn, setLoggedIn] = useState(!!localStorage.getItem("token"));

  return loggedIn ? (
    <Dashboard onLogout={() => setLoggedIn(false)} />
  ) : (
    <Login onLoggedIn={() => setLoggedIn(true)} />
  );
}