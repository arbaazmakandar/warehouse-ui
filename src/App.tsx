import {
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router";

import AppLayout from "./layouts/AppLayout";
import LoginPage from "./features/auth/LoginPage";

import DashboardPage from "./pages/DashboardPage";
import WarehousePage from "./pages/WarehousePage";
import PalletsPage from "./pages/PalletsPage";
import ShuttlePage from "./pages/ShuttlePage";
import UsersPage from "./pages/UsersPage";

import { ACCESS_TOKEN_KEY } from "./services/api";
import { useOutletContext } from "react-router";
import type { ReactNode } from "react";

import type { CurrentUser } from "./features/auth/authService";
import WarehouseHistoryPage from "./pages/WarehouseHistoryPage";

interface RoleRouteProps {
  children: ReactNode;
  allowedRoles: CurrentUser["role"][];
}

function RoleRoute({
  children,
  allowedRoles,
}: RoleRouteProps) {
  const { currentUser } = useOutletContext<{
    currentUser: CurrentUser;
  }>();

  if (!allowedRoles.includes(currentUser.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

function App() {
  useLocation();
  const isAuthenticated = Boolean(
    localStorage.getItem(ACCESS_TOKEN_KEY),
  );

  return (
    <Routes>
      <Route
        path="/login"
        element={
          isAuthenticated ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <LoginPage />
          )
        }
      />

      <Route
        element={
          isAuthenticated ? (
            <AppLayout />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      >
        <Route
          path="/"
          element={
            <Navigate to="/dashboard" replace />
          }
        />
        <Route
          path="/dashboard"
          element={<DashboardPage />}
        />
        <Route
          path="/locations"
          element={<WarehousePage />}
        />
        <Route
          path="/inventory"
          element={<PalletsPage />}
        />
        <Route
          path="/shuttles"
          element={<ShuttlePage />}
        />
        <Route
          path="/users"
          element={
            <RoleRoute allowedRoles={["ADMIN"]}>
              <UsersPage />
            </RoleRoute>
          }
        />
        <Route
          path="/history"
          element={
            <RoleRoute
              allowedRoles={["ADMIN", "AUDITOR"]}
            >
              <WarehouseHistoryPage />
            </RoleRoute>
          }
        />
      </Route>

      <Route
        path="*"
        element={
          <Navigate to="/dashboard" replace />
        }
      />
    </Routes>
  );
}

export default App;
