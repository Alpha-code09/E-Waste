const Navbar = ({ title, subtitle, user, onLogout }) => (
  <header className="topbar">
    <div>
      <p className="eyebrow">Lohum E-Waste Command Center</p>
      <h1>{title}</h1>
      <p className="topbar-copy">{subtitle}</p>
    </div>

    <div className="topbar-actions">
      <div className="user-chip">
        <span>{user?.name}</span>
        <small>
          {user?.role === "admin"
            ? "Lohum Admin"
            : user?.role === "franchise_manager"
              ? `${user?.franchise?.name || "Franchise"} Manager`
              : `${user?.franchise?.name || "Franchise"} Staff`}
        </small>
      </div>
      <button className="secondary-button" type="button" onClick={onLogout}>
        Logout
      </button>
    </div>
  </header>
);

export default Navbar;
