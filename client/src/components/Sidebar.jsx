const Sidebar = ({ pages, activePage, onChange, franchise }) => (
  <aside className="sidebar">
    <div className="sidebar-brand">
      <div className="brand-mark">L</div>
      <div>
        <strong>Lohum Flow</strong>
        <p>{franchise?.name || "Franchise Workspace"}</p>
      </div>
    </div>

    <nav className="nav-list">
      {pages.map((page) => (
        <button
          key={page.id}
          type="button"
          className={page.id === activePage ? "nav-item active" : "nav-item"}
          onClick={() => onChange(page.id)}
        >
          {page.label}
        </button>
      ))}
    </nav>
  </aside>
);

export default Sidebar;
