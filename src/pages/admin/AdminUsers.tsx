import React, { useEffect, useState } from "react";
import { getAllUsers, updateUser, deleteUser } from "../../services/userService";
import { User } from "../../types";
import {
  Trash2Icon,
  EditIcon,
  SaveIcon,
  XIcon,
  UserIcon,
} from "lucide-react";

const AdminUsers: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<User | null>(null);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const data = await getAllUsers();
        setUsers(data);
      } catch (err) {
        console.error("Failed to fetch users", err);
        setError("Failed to fetch users");
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  // Save updates
  const handleUpdate = async () => {
    if (!editing) return;
    try {
      const updated = await updateUser(editing.id, editing);
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
      setEditing(null);
    } catch (err) {
      console.error("Failed to update user", err);
      setError("Failed to update user");
    }
  };

  // Delete user
  const handleDelete = async (id: number) => {
    if (window.confirm("Delete this user?")) {
      try {
        await deleteUser(id);
        setUsers((prev) => prev.filter((u) => u.id !== id));
      } catch (err) {
        console.error("Failed to delete user", err);
        setError("Failed to delete user");
      }
    }
  };

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-6 min-h-screen bg-gradient-to-b from-blue-50/60 to-white">
      <h1 className="text-2xl md:text-3xl font-bold text-gray-800 mb-6">
        Manage Users
      </h1>

      {error && (
        <div className="mb-4 p-3 bg-red-100 border border-red-300 text-red-700 rounded">
          {error}
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        {loading ? (
          <p>Loading users...</p>
        ) : users.length === 0 ? (
          <p>No users found.</p>
        ) : (
          <table className="min-w-full border border-gray-200">
            <thead className="bg-gray-100">
              <tr>
                <th className="py-2 px-4 border">ID</th>
                <th className="py-2 px-4 border">Username</th>
                <th className="py-2 px-4 border">Email</th>
                <th className="py-2 px-4 border">Role</th>
                <th className="py-2 px-4 border">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="text-center">
                  <td className="py-2 px-4 border">{u.id}</td>
                  <td className="py-2 px-4 border">{u.username}</td>
                  <td className="py-2 px-4 border">{u.email}</td>
                  <td className="py-2 px-4 border">{u.role}</td>
                  <td className="py-2 px-4 border flex gap-2 justify-center">
                    <button
                      onClick={() => setEditing(u)}
                      className="text-blue-600 hover:text-blue-800 flex items-center gap-1"
                    >
                      <EditIcon size={16} /> Edit
                    </button>
                    <button
                      onClick={() => handleDelete(u.id)}
                      className="text-red-600 hover:text-red-800 flex items-center gap-1"
                    >
                      <Trash2Icon size={16} /> Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Edit Modal */}
      {editing && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white p-6 rounded-xl w-96 shadow-lg">
            <h2 className="text-xl font-bold mb-4">Edit User</h2>

            <input
              type="text"
              className="w-full border p-2 mb-3 rounded"
              value={editing.username}
              onChange={(e) =>
                setEditing({ ...editing, username: e.target.value })
              }
            />
            <input
              type="email"
              className="w-full border p-2 mb-3 rounded"
              value={editing.email}
              onChange={(e) =>
                setEditing({ ...editing, email: e.target.value })
              }
            />
            <select
              className="w-full border p-2 mb-3 rounded"
              value={editing.role}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  role: e.target.value as User["role"],
                })
              }
            >
              <option value="Student">Student</option>
              <option value="Professor">Professor</option>
              <option value="admin">Admin</option>
              <option value="Other">Other</option>
            </select>

            <div className="flex justify-between mt-4">
              <button
                onClick={() => setEditing(null)}
                className="flex items-center gap-1 px-4 py-2 bg-gray-300 hover:bg-gray-400 rounded"
              >
                <XIcon size={16} /> Cancel
              </button>
              <button
                onClick={handleUpdate}
                className="flex items-center gap-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded"
              >
                <SaveIcon size={16} /> Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="mt-6 text-center text-gray-500 text-sm">
        <p>&copy; {new Date().getFullYear()} Tech Innovators. Admin Users</p>
      </div>
    </div>
  );
};

export default AdminUsers;
