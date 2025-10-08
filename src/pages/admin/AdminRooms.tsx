import React, { useEffect, useState } from "react";
import { getRoomAssignments, assignRoom, updateRoomAssignment, deleteRoomAssignment } from "../../services/lockerService";
import { getAllUsers } from "../../services/userService";
import { User, RoomAssignment } from "../../types";
import { PlusCircleIcon, Trash2Icon, EditIcon, XIcon, SaveIcon } from "lucide-react";

const AdminRooms: React.FC = () => {
  const [professors, setProfessors] = useState<User[]>([]);
  const [assignments, setAssignments] = useState<RoomAssignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // form state for new assignment
  const [selectedProfessor, setSelectedProfessor] = useState<number | "">("");
  const [department, setDepartment] = useState("");
  const [roomNumber, setRoomNumber] = useState("");

  // state for editing
  const [editing, setEditing] = useState<RoomAssignment | null>(null);

  // Load professors + assignments
  useEffect(() => {
    const fetchData = async () => {
      try {
        const profs = await getAllUsers("Professor");
        const assigns = await getRoomAssignments();
        setProfessors(profs);
        setAssignments(assigns);
      } catch (err) {
        console.error("Failed to load data", err);
        setError("Failed to load data");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Assign new room
  const handleAssign = async () => {
    if (!selectedProfessor || !department || !roomNumber) {
      setError("All fields are required");
      return;
    }
    try {
      const newAssign = await assignRoom(
        selectedProfessor as number,
        department,
        roomNumber
      );
      setAssignments((prev) => [...prev, newAssign]);
      setDepartment("");
      setRoomNumber("");
      setSelectedProfessor("");
      setError("");
    } catch (err) {
      console.error("Failed to assign room", err);
      setError("Failed to assign room");
    }
  };

  // Update existing assignment
  const handleUpdate = async () => {
    if (!editing) return;
    try {
      const updated = await updateRoomAssignment(editing.id, editing);
      setAssignments((prev) =>
        prev.map((a) => (a.id === updated.id ? updated : a))
      );
      setEditing(null);
    } catch (err) {
      console.error("Failed to update assignment", err);
      setError("Failed to update assignment");
    }
  };

  // Delete assignment
  const handleDelete = async (id: number) => {
    if (window.confirm("Delete this assignment?")) {
      try {
        await deleteRoomAssignment(id);
        setAssignments((prev) => prev.filter((a) => a.id !== id));
      } catch (err) {
        console.error("Failed to delete assignment", err);
        setError("Failed to delete assignment");
      }
    }
  };

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-6 min-h-screen bg-gradient-to-b from-blue-50/60 to-white">
      <h1 className="text-2xl md:text-3xl font-bold text-gray-800 mb-6">
        Manage Room Assignments
      </h1>

      {error && (
        <div className="mb-4 p-3 bg-red-100 border border-red-300 text-red-700 rounded">
          {error}
        </div>
      )}

      {/* Assign Form */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-6">
        <h2 className="text-lg font-semibold mb-4">Assign a Room</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <select
            value={selectedProfessor}
            onChange={(e) => setSelectedProfessor(Number(e.target.value))}
            className="border p-2 rounded"
          >
            <option value="">Select Professor</option>
            {professors.map((prof) => (
              <option key={prof.id} value={prof.id}>
                {prof.username} ({prof.email})
              </option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Department"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            className="border p-2 rounded"
          />
          <input
            type="text"
            placeholder="Room Number"
            value={roomNumber}
            onChange={(e) => setRoomNumber(e.target.value)}
            className="border p-2 rounded"
          />
        </div>
        <button
          onClick={handleAssign}
          className="mt-4 flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded"
        >
          <PlusCircleIcon size={18} /> Assign Room
        </button>
      </div>

      {/* Assignments List */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold mb-4">Current Assignments</h2>
        {loading ? (
          <p>Loading...</p>
        ) : assignments.length === 0 ? (
          <p>No assignments found.</p>
        ) : (
          <table className="min-w-full border border-gray-200">
            <thead className="bg-gray-100">
              <tr>
                <th className="py-2 px-4 border">ID</th>
                <th className="py-2 px-4 border">Professor</th>
                <th className="py-2 px-4 border">Department</th>
                <th className="py-2 px-4 border">Room</th>
                <th className="py-2 px-4 border">Actions</th>
              </tr>
            </thead>
            <tbody>
              {assignments.map((a) => (
                <tr key={a.id} className="text-center">
                  <td className="py-2 px-4 border">{a.id}</td>
                  <td className="py-2 px-4 border">
                    {professors.find((p) => p.id === a.coordinatorId)?.username ||
                      `User ID ${a.coordinatorId}`}
                  </td>
                  <td className="py-2 px-4 border">{a.department}</td>
                  <td className="py-2 px-4 border">{a.roomNumber}</td>
                  <td className="py-2 px-4 border flex gap-2 justify-center">
                    <button
                      onClick={() => setEditing(a)}
                      className="text-blue-600 hover:text-blue-800 flex items-center gap-1"
                    >
                      <EditIcon size={16} /> Edit
                    </button>
                    <button
                      onClick={() => handleDelete(a.id)}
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
            <h2 className="text-xl font-bold mb-4">Edit Assignment</h2>

            <select
              value={editing.coordinatorId}
              onChange={(e) =>
                setEditing({ ...editing, coordinatorId: Number(e.target.value) })
              }
              className="w-full border p-2 mb-3 rounded"
            >
              <option value="">Select Professor</option>
              {professors.map((prof) => (
                <option key={prof.id} value={prof.id}>
                  {prof.username} ({prof.email})
                </option>
              ))}
            </select>

            <input
              type="text"
              className="w-full border p-2 mb-3 rounded"
              value={editing.department}
              onChange={(e) =>
                setEditing({ ...editing, department: e.target.value })
              }
            />
            <input
              type="text"
              className="w-full border p-2 mb-3 rounded"
              value={editing.roomNumber}
              onChange={(e) =>
                setEditing({ ...editing, roomNumber: e.target.value })
              }
            />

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
    </div>
  );
};

export default AdminRooms;
