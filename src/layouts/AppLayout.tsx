import { useEffect, useState } from "react";
import { Outlet } from "react-router";
import axios from "axios";

import Sidebar from "../components/common/Sidebar";
import Header from "../components/common/Header";

import { authService } from "@/features/auth/authService";
import type { CurrentUser } from "@/features/auth/authService";

import { Button } from "@/components/ui/button";

function AppLayout() {
  const [currentUser, setCurrentUser] =
    useState<CurrentUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const [
    mobileSidebarOpen,
    setMobileSidebarOpen,
  ] = useState(false);

  useEffect(() => {
    async function loadCurrentUser() {
      setLoading(true);
      setError("");

      try {
        const user =
          await authService.getCurrentUser();
        setCurrentUser(user);
      } catch (err) {
        if (axios.isAxiosError(err)) {
          if (!err.response) {
            setError(
              "Unable to connect to the backend server.",
            );
          } else if (err.response.status >= 500) {
            setError(
              "The server encountered an error. Please try again.",
            );
          } else if (
            err.response.status === 401
          ) {
            setError(
              "Your session has expired. Please log in again.",
            );
          } else {
            setError(
              "Unable to load your account. Please try again.",
            );
          }
        } else {
          setError(
            "An unexpected error occurred.",
          );
        }
      } finally {
        setLoading(false);
      }
    }

    void loadCurrentUser();
  }, [retryCount]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Loading account...
      </div>
    );
  }

  if (error || !currentUser) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4">
        <p className="text-sm text-destructive">
          {error ||
            "Unable to load your account."}
        </p>

        <Button
          onClick={() =>
            setRetryCount((count) => count + 1)
          }
        >
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-muted/40">
      <Sidebar
        role={currentUser.role}
        mobileOpen={mobileSidebarOpen}
        onClose={() =>
          setMobileSidebarOpen(false)
        }
      />

      <div className="min-w-0 flex-1">
        <Header
          currentUser={currentUser}
          onMenuClick={() =>
            setMobileSidebarOpen(true)
          }
        />

        <main className="p-6 lg:p-8">
          <Outlet context={{ currentUser }} />
        </main>
      </div>
    </div>
  );
}

export default AppLayout;
