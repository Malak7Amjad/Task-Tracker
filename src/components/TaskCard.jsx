import React, { useState, useEffect } from "react";
import {
  PlayIcon,
  PauseIcon,
  ArrowPathIcon,
  PencilIcon,
  TrashIcon,
  CheckCircleIcon,
  ArrowLeftIcon,
} from "@heroicons/react/24/solid";

const ICON_SIZE = "w-5 h-5";

const TaskCard = ({ id, title, description, column, onDelete, onEdit, onMove, isCompleted, dragHandleProps }) => {
  const [time, setTime] = useState(0);
  const [running, setRunning] = useState(false);
  const [editing, setEditing] = useState(false);
  const [newTitle, setNewTitle] = useState(title);
  const [newDesc, setNewDesc] = useState(description);

  useEffect(() => {
    let interval;
    if (running) interval = setInterval(() => setTime((t) => t + 1), 1000);
    return () => clearInterval(interval);
  }, [running]);

  const fmt = (s) => {
    const h = String(Math.floor(s / 3600)).padStart(2, "0");
    const m = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
    const sec = String(s % 60).padStart(2, "0");
    return `${h}:${m}:${sec}`;
  };

  const save = () => {
    if (newTitle.trim() && newDesc.trim()) {
      onEdit(column, id, { title: newTitle, description: newDesc });
      setEditing(false);
    }
  };

  return (
    <div className={`bg-white rounded-2xl shadow-md border border-gray-200 p-5 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 ${isCompleted ? 'opacity-75' : ''}`}>
      {editing ? (
        // ... نفس الكود السابق للـ edit
        <div className="space-y-3">
          <input className="w-full p-2 border rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="Title" />
          <textarea className="w-full p-2 border rounded-lg text-sm resize-none focus:ring-2 focus:ring-indigo-500 outline-none" rows={2} value={newDesc} onChange={(e) => setNewDesc(e.target.value)} placeholder="Description" />
          <div className="flex gap-2">
            <button onClick={() => setEditing(false)} className="flex-1 py-2 text-xs bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition">Cancel</button>
            <button onClick={save} className="flex-1 py-2 text-xs bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:shadow-md transition">Save</button>
          </div>
        </div>
      ) : (
        <>
         <div className="flex justify-between items-start mb-3">
  {}
  <div {...dragHandleProps} className="cursor-grab active:cursor-grabbing">
    <div className={isCompleted ? "line-through" : ""}>
      <h3 className="font-bold text-lg text-gray-800 mb-1">{title}</h3>
      <p className="text-gray-600 text-sm mb-2 line-clamp-2">{description}</p>
    </div>
  </div>
</div>


          <div className="relative w-full bg-gradient-to-r from-gray-100 to-gray-200 h-10 rounded-xl overflow-hidden mb-4 shadow-inner">
            <div
              className="absolute top-0 left-0 h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-1000 ease-linear"
              style={{ width: `${(time % 60) * (100 / 60)}%` }}
            ></div>
            <div className="absolute inset-0 flex items-center justify-center text-indigo-900 font-mono font-bold text-lg">
              {fmt(time)}
            </div>
          </div>

          <div className="flex gap-3 mb-4">
            <button
              onClick={() => setRunning(!running)}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-medium rounded-lg transition-all duration-300 shadow-sm ${
                running ? "bg-yellow-500 hover:bg-yellow-600 text-white" : "bg-green-500 hover:bg-green-600 text-white"
              }`}
            >
              {running ? <PauseIcon className={ICON_SIZE} /> : <PlayIcon className={ICON_SIZE} />}
              <span>{running ? "Pause" : "Start"}</span>
            </button>

            <button
              onClick={() => { setTime(0); setRunning(false); }}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 text-xs bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
            >
              <ArrowPathIcon className={ICON_SIZE} />
              <span>Reset</span>
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <button onClick={() => setEditing(true)} className="flex flex-col items-center justify-center gap-1 py-2 text-xs bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition font-medium">
              <PencilIcon className={ICON_SIZE} /> Edit
            </button>

            <button onClick={() => onDelete(column, id)} className="flex flex-col items-center justify-center gap-1 py-2 text-xs bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition font-medium">
              <TrashIcon className={ICON_SIZE} /> Delete
            </button>

            {!isCompleted ? (
              <button onClick={() => onMove(id)} className="flex flex-col items-center justify-center gap-1 py-2 text-xs bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition font-medium">
                <CheckCircleIcon className={ICON_SIZE} /> Done
              </button>
            ) : (
              <button onClick={() => onMove(id)} className="flex flex-col items-center justify-center gap-1 py-2 text-xs bg-orange-50 text-orange-700 rounded-lg hover:bg-orange-100 transition font-medium">
                <ArrowLeftIcon className={ICON_SIZE} /> Back
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default TaskCard;
