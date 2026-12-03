import { Routes, Route } from "react-router";
import Home from "./Home.jsx";
import NeighborDoAuth from "./NeighborDoAuth.jsx";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route
        path="/login"
        element={<NeighborDoAuth key="login" initialMode="login" />}
      />
      <Route
        path="/register"
        element={<NeighborDoAuth key="register" initialMode="register" />}
      />
    </Routes>
  );
}
