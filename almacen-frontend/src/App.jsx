import { useState } from "react";
import Categorias from "./pages/Categorias";
import Productos from "./pages/Productos";
import Proveedores from "./pages/Proveedores";
import Inventario from "./pages/Inventario";
import Pedidos from "./pages/Pedidos";
import "./App.css";

const NAV = [
  { key: "productos",   label: "Productos",   icon: "📦" },
  { key: "categorias",  label: "Categorías",  icon: "🏷️" },
  { key: "proveedores", label: "Proveedores", icon: "🏭" },
  { key: "inventario",  label: "Inventario",  icon: "📊" },
  { key: "pedidos",     label: "Pedidos",     icon: "🛒" },
];

const PAGES = {
  productos:   <Productos />,
  categorias:  <Categorias />,
  proveedores: <Proveedores />,
  inventario:  <Inventario />,
  pedidos:     <Pedidos />,
};

export default function App() {
  const [active, setActive] = useState("productos");
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className={`app-layout ${sidebarOpen ? "sidebar-open" : "sidebar-closed"}`}>
      <aside className="sidebar">
        <div className="sidebar-header">
          <span className="brand-icon">🏬</span>
          {sidebarOpen && <span className="brand-name">Almacén</span>}
        </div>
        <nav className="sidebar-nav">
          {NAV.map((item) => (
            <button
              key={item.key}
              className={`nav-item ${active === item.key ? "active" : ""}`}
              onClick={() => setActive(item.key)}
              title={item.label}
            >
              <span className="nav-icon">{item.icon}</span>
              {sidebarOpen && <span className="nav-label">{item.label}</span>}
            </button>
          ))}
        </nav>
        <button className="sidebar-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
          {sidebarOpen ? "◀" : "▶"}
        </button>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <h1 className="page-title">{NAV.find((n) => n.key === active)?.label}</h1>
        </header>
        <div className="page-body">{PAGES[active]}</div>
      </main>
    </div>
  );
}
