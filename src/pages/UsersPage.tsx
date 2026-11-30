import { useEffect, useState } from "react";
import axios from "axios";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import PageHeader from "@/components/common/PageHeader";

import UserTable from "@/features/users/UserTable";
import UserForm from "@/features/users/UserForm";
import UserDetails from "@/features/users/UserDetails";
import { userService } from "@/features/users/userService";

import type {
  WarehouseUser,
  CreateUserPayload,
  UpdateUserPayload,
} from "@/features/users/user.types";
import { authService } from "@/auth/authService";

function UsersPage() {
  const [users, setUsers] = useState<
    WarehouseUser[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] =
    useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] =
    useState("");
  const [dialogOpen, setDialogOpen] =
    useState(false);
  const [editingUser, setEditingUser] =
    useState<WarehouseUser | null>(null);

  const [selectedUser, setSelectedUser] =
    useState<WarehouseUser | null>(null);

  const [deleteDialogOpen, setDeleteDialogOpen] =
    useState(false);
  const [deletingUser, setDeletingUser] =
    useState<WarehouseUser | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [currentUser, setCurrentUser] =
    useState<WarehouseUser | null>(null);

  async function loadUsers() {
    try {
      setLoading(true);
      setError("");

      const [data, loggedInUser] =
        await Promise.all([
          userService.getUsers(),
          authService.getCurrentUser(),
        ]);

      setUsers(data);
      setCurrentUser(loggedInUser);

      if (selectedUser) {
        const updatedSelectedUser = data.find(
          (user) => user.id === selectedUser.id,
        );

        setSelectedUser(
          updatedSelectedUser ?? null,
        );
      }
    } catch (err) {
      if (axios.isAxiosError(err)) {
        if (!err.response) {
          setError(
            "Unable to connect to the server. Please try again.",
          );
        } else if (err.response.status === 403) {
          setError(
            "You do not have permission to manage users.",
          );
        } else {
          setError(
            "Unable to load users. Please try again.",
          );
        }
      } else {
        setFormError(
          "Something went wrong. Please try again.",
        );
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadUsers();
  }, []);

  function openCreateDialog() {
    setEditingUser(null);
    setFormError("");
    setDialogOpen(true);
  }

  function openEditDialog(user: WarehouseUser) {
    setEditingUser(user);
    setSelectedUser(user);
    setFormError("");
    setDialogOpen(true);
  }

  async function handleSubmit(
    payload:
      | CreateUserPayload
      | UpdateUserPayload,
  ) {
    try {
      setSubmitting(true);
      setFormError("");
      setSuccessMessage("");

      if (editingUser) {
        const updatedUser =
          await userService.updateUser(
            editingUser.id,
            payload as UpdateUserPayload,
          );

        setUsers((current) =>
          current.map((user) =>
            user.id === updatedUser.id
              ? updatedUser
              : user,
          ),
        );

        setSelectedUser(updatedUser);
        setSuccessMessage(
          "User updated successfully.",
        );
      } else {
        const newUser =
          await userService.createUser(
            payload as CreateUserPayload,
          );

        setUsers((current) => [
          ...current,
          newUser,
        ]);

        setSelectedUser(newUser);
        setSuccessMessage(
          "User created successfully.",
        );
      }

      setDialogOpen(false);
      setEditingUser(null);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        if (!err.response) {
          setFormError(
            "Unable to connect to the server. Please try again.",
          );
        } else if (err.response.status === 400) {
          const data = err.response.data;

          const messages =
            Object.values(data).flat();

          setFormError(
            messages.map(String).join(" "),
          );
        } else if (err.response.status === 403) {
          setFormError(
            "You do not have permission to perform this action.",
          );
        } else {
          setFormError(
            "Something went wrong. Please try again.",
          );
        }
      } else {
        setFormError(
          "Something went wrong. Please try again.",
        );
      }
    } finally {
      setSubmitting(false);
    }
  }

  function handleDelete(user: WarehouseUser) {
    setDeletingUser(user);
    setDeleteDialogOpen(true);
  }

  async function confirmDelete() {
    if (!deletingUser) return;

    try {
      setDeleting(true);
      setError("");
      setSuccessMessage("");

      await userService.deleteUser(
        deletingUser.id,
      );

      setUsers((current) =>
        current.filter(
          (user) => user.id !== deletingUser.id,
        ),
      );

      if (selectedUser?.id === deletingUser.id) {
        setSelectedUser(null);
      }

      setSuccessMessage(
        "User deleted successfully.",
      );
      setDeleteDialogOpen(false);
      setDeletingUser(null);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        if (!err.response) {
          setError(
            "Unable to connect to the server. Please try again.",
          );
        } else if (err.response.status === 400) {
          setError(
            err.response.data.detail ??
              "This user cannot be deleted.",
          );
        } else if (err.response.status === 403) {
          setError(
            "You do not have permission to delete this user.",
          );
        } else {
          setError(
            "Unable to delete user. Please try again.",
          );
        }
      } else {
        setFormError(
          "Something went wrong. Please try again.",
        );
      }
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <PageHeader
          title="User Management"
          description="Create, view, and manage warehouse users and their roles."
        />

        <Button onClick={openCreateDialog}>
          Add User
        </Button>
      </div>

      {error && (
        <div className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
          {error}
          <Button
            variant="link"
            size="sm"
            onClick={loadUsers}
            className="ml-2"
          >
            Retry
          </Button>
        </div>
      )}

      {successMessage && (
        <div className="rounded-md border border-green-500/30 bg-green-500/5 p-3 text-sm text-green-700">
          {successMessage}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-muted-foreground">
          Loading users...
        </p>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
          <UserTable
            users={users}
            currentUserId={
              currentUser?.id ?? null
            }
            onSelect={setSelectedUser}
            onEdit={openEditDialog}
            onDelete={handleDelete}
          />

          <UserDetails user={selectedUser} />
        </div>
      )}

      <Dialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingUser
                ? "Edit User"
                : "Create User"}
            </DialogTitle>
          </DialogHeader>

          <UserForm
            user={editingUser}
            submitting={submitting}
            isEditingSelf={
              editingUser?.id === currentUser?.id
            }
            error={formError}
            onSubmit={handleSubmit}
            onCancel={() => setDialogOpen(false)}
          />
        </DialogContent>
      </Dialog>

      <Dialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Delete User?
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-foreground">
                {deletingUser?.username}
              </span>
              ? This action cannot be undone.
            </p>

            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                disabled={deleting}
                onClick={() =>
                  setDeleteDialogOpen(false)
                }
              >
                Cancel
              </Button>

              <Button
                variant="destructive"
                disabled={deleting}
                onClick={confirmDelete}
              >
                {deleting
                  ? "Deleting..."
                  : "Delete User"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default UsersPage;
