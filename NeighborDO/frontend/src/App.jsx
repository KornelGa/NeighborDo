import { Routes, Route } from "react-router";
import Home from "./Home.jsx";
import NeighborDoAuth from "./NeighborDoAuth.jsx";
import RequireRole from "./components/RequireRole.jsx";
import TaskDetail from "./pages/TaskDetail.jsx";
import NewTask from "./pages/NewTask.jsx";
import MyTasks from "./pages/MyTasks.jsx";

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
      <Route path="/tasks/:id" element={<TaskDetail />} />
      <Route
        path="/tasks/new"
        element={
          <RequireRole role="seeker">
            <NewTask />
          </RequireRole>
        }
      />
      <Route
        path="/my-tasks"
        element={
          <RequireRole role="seeker">
            <MyTasks />
          </RequireRole>
        }
      />
    </Routes>
  );
}
