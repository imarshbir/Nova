import { useState } from "react";
import Landing from "C:/Users/Admin/Downloads/nova_complete/nova/frontend/src/pages/Landing.jsx";;
import Chat from "./pages/Chat";
import Navbar from "./components/Navbar";

// Lazy import pages to keep bundle reasonable
import { lazy, Suspense } from "react";
const Report = lazy(() => import("./pages/Report"));
const Admin  = lazy(() => import("./pages/Admin"));

export default function App() {
  const [page, setPage]           = useState("landing");
  const [sessionId, setSessionId] = useState(null);

  const navigate = (p, sid = null) => {
    setPage(p);
    if (sid) setSessionId(sid);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f5fced" }}>
      {page !== "landing" && <Navbar page={page} navigate={navigate} />}
      {page === "landing" && <Landing navigate={navigate} />}
      {page === "chat"    && <Chat    navigate={navigate} sessionId={sessionId} setSessionId={setSessionId} />}
      <Suspense fallback={<div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "60vh", color: "#206223", fontFamily: "Manrope, sans-serif" }}>Loading...</div>}>
        {page === "report" && <Report navigate={navigate} sessionId={sessionId} />}
        {page === "admin"  && <Admin  navigate={navigate} />}
      </Suspense>
    </div>
  );
}
