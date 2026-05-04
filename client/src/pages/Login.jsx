import { useState } from "react";

const initialLogin = { email: "", password: "" };
const initialEmployeeSignup = {
  name: "",
  email: "",
  password: "",
  franchiseCode: "",
  employeeId: "",
};

const Login = ({ hasAdmin, onLogin, onRegister, loading }) => {
  const [activeTab, setActiveTab] = useState("admin");
  const [adminLoginForm, setAdminLoginForm] = useState(initialLogin);
  const [franchiseLoginForm, setFranchiseLoginForm] = useState(initialLogin);
  const [employeeSignupForm, setEmployeeSignupForm] = useState(initialEmployeeSignup);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const handleAdminLogin = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");

    try {
      await onLogin({ ...adminLoginForm, portal: "admin" });
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setBusy(false);
    }
  };

  const handleFranchiseLogin = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");

    try {
      await onLogin({ ...franchiseLoginForm, portal: "franchise" });
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setBusy(false);
    }
  };

  const handleEmployeeSignup = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");

    try {
      await onRegister({ ...employeeSignupForm, role: "franchise_staff" });
      setMessage("Employee account created. You are now signed in to the franchise workspace.");
      setEmployeeSignupForm(initialEmployeeSignup);
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="auth-screen">
      <section className="auth-hero">
        <p className="eyebrow">Lohum x MERN</p>
        <h1>Digitize the e-waste supply chain from collection to resale.</h1>
        <p>
          Franchise teams log collections, test device quality, sell reusable stock, and keep Lohum’s recycling
          pipeline visible in one place.
        </p>
        <div className="hero-points">
          <span>Collection Tracking</span>
          <span>Testing Workflow</span>
          <span>Inventory Control</span>
          <span>Resale Analytics</span>
        </div>
      </section>

      <section className="auth-panel">
        <div className="panel-header">
          <p className="eyebrow">Access Portals</p>
          <h2>Sign in by role, or let franchise employees create their own access.</h2>
        </div>

        {error ? <div className="alert error">{error}</div> : null}
        {message ? <div className="alert success">{message}</div> : null}
        {loading ? <div className="loading-panel">Checking system setup...</div> : null}
        {!loading && !hasAdmin ? (
          <div className="alert error">No Lohum admin account is configured yet. Create one directly in the backend or database, then sign in here.</div>
        ) : null}

        {!loading ? (
          <>
            <div className="tab-strip auth-tabs">
              <button
                type="button"
                className={activeTab === "admin" ? "tab-button active" : "tab-button"}
                onClick={() => setActiveTab("admin")}
              >
                Admin Sign In
              </button>
              <button
                type="button"
                className={activeTab === "franchise" ? "tab-button active" : "tab-button"}
                onClick={() => setActiveTab("franchise")}
              >
                Franchise Login
              </button>
              <button
                type="button"
                className={activeTab === "employee-signup" ? "tab-button active" : "tab-button"}
                onClick={() => setActiveTab("employee-signup")}
              >
                Employee Sign Up
              </button>
            </div>

            {activeTab === "admin" ? (
              <form className="stack-form" onSubmit={handleAdminLogin}>
                <label>
                  Admin email
                  <input
                    type="email"
                    value={adminLoginForm.email}
                    onChange={(event) => setAdminLoginForm({ ...adminLoginForm, email: event.target.value })}
                    placeholder="admin@lohum.com"
                    required
                  />
                </label>
                <label>
                  Password
                  <input
                    type="password"
                    value={adminLoginForm.password}
                    onChange={(event) => setAdminLoginForm({ ...adminLoginForm, password: event.target.value })}
                    placeholder="Enter password"
                    required
                  />
                </label>
                <button className="primary-button" type="submit" disabled={busy || !hasAdmin}>
                  {busy ? "Signing in..." : "Admin Login"}
                </button>
                <p className="form-note">Only Lohum admin accounts can enter this portal.</p>
              </form>
            ) : null}

            {activeTab === "franchise" ? (
              <form className="stack-form" onSubmit={handleFranchiseLogin}>
                <label>
                  Work email
                  <input
                    type="email"
                    value={franchiseLoginForm.email}
                    onChange={(event) => setFranchiseLoginForm({ ...franchiseLoginForm, email: event.target.value })}
                    placeholder="manager@franchise.com"
                    required
                  />
                </label>
                <label>
                  Password
                  <input
                    type="password"
                    value={franchiseLoginForm.password}
                    onChange={(event) => setFranchiseLoginForm({ ...franchiseLoginForm, password: event.target.value })}
                    placeholder="Enter password"
                    required
                  />
                </label>
                <button className="primary-button" type="submit" disabled={busy}>
                  {busy ? "Signing in..." : "Franchise Login"}
                </button>
                <p className="form-note">Managers and staff both land in the separate franchise workspace.</p>
              </form>
            ) : null}

            {activeTab === "employee-signup" ? (
              <form className="stack-form" onSubmit={handleEmployeeSignup}>
                <label>
                  Full name
                  <input
                    value={employeeSignupForm.name}
                    onChange={(event) => setEmployeeSignupForm({ ...employeeSignupForm, name: event.target.value })}
                    placeholder="Employee name"
                    required
                  />
                </label>
                <label>
                  Work email
                  <input
                    type="email"
                    value={employeeSignupForm.email}
                    onChange={(event) => setEmployeeSignupForm({ ...employeeSignupForm, email: event.target.value })}
                    placeholder="employee@franchise.com"
                    required
                  />
                </label>
                <label>
                  Password
                  <input
                    type="password"
                    value={employeeSignupForm.password}
                    onChange={(event) => setEmployeeSignupForm({ ...employeeSignupForm, password: event.target.value })}
                    placeholder="Create password"
                    required
                  />
                </label>
                <label>
                  Franchise code
                  <input
                    value={employeeSignupForm.franchiseCode}
                    onChange={(event) =>
                      setEmployeeSignupForm({
                        ...employeeSignupForm,
                        franchiseCode: event.target.value.toUpperCase(),
                      })
                    }
                    placeholder="Example: DELHI-NORTH"
                    required
                  />
                </label>
                <label>
                  Employee ID
                  <input
                    value={employeeSignupForm.employeeId}
                    onChange={(event) => setEmployeeSignupForm({ ...employeeSignupForm, employeeId: event.target.value })}
                    placeholder="Optional internal ID"
                  />
                </label>
                <button className="primary-button" type="submit" disabled={busy}>
                  {busy ? "Creating account..." : "Create Employee Account"}
                </button>
                <p className="form-note">Authorized employees can sign up using the franchise code shared by their franchise manager.</p>
              </form>
            ) : null}
          </>
        ) : null}
      </section>
    </main>
  );
};

export default Login;
