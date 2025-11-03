// src/App.js
import React, { useState, useEffect } from "react";
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import confetti from "canvas-confetti";
import AddTask from "./components/AddTask";
import TaskCard from "./components/TaskCard";

function App() {
  const saved = localStorage.getItem("kanbanTasks");
  const initial = saved
    ? JSON.parse(saved)
    : {
        todo: [
          { id: "1", title: "React Project", description: "Build the task tracker UI" },
          { id: "2", title: "Study Algorithms", description: "Solve 3 problems on LeetCode" },
        ],
        completed: [],
      };

  const [tasks, setTasks] = useState(initial);

  useEffect(() => {
    localStorage.setItem("kanbanTasks", JSON.stringify(tasks));
  }, [tasks]);

  const sensors = useSensors(
    useSensor(PointerSensor),
  useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const addTask = (newTask) => {
    const id = Date.now().toString();
    setTasks((prev) => ({
      ...prev,
      todo: [...prev.todo, { id, ...newTask }],
    }));
  };

  const deleteTask = (column, id) => {
    setTasks((prev) => ({
      ...prev,
      [column]: prev[column].filter((t) => t.id !== id),
    }));
  };

  const editTask = (column, id, updated) => {
    setTasks((prev) => ({
      ...prev,
      [column]: prev[column].map((t) => (t.id === id ? { ...t, ...updated } : t)),
    }));
  };

  const moveTask = (id, source, destination) => {
    const task = tasks[source].find((t) => t.id === id);
    if (!task) return;

    setTasks((prev) => {
      const newSource = prev[source].filter((t) => t.id !== id);
      const newDest = [...prev[destination], task];

      // إذا كان الانتقال للـ Completed → Confetti!
      if (destination === "completed" && source === "todo") {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
        });
      }

      return { ...prev, [source]: newSource, [destination]: newDest };
    });
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    const activeColumn = active.data.current?.sortable?.containerId || (tasks.todo.some(t => t.id === activeId) ? "todo" : "completed");
    const overColumn = over.data.current?.sortable?.containerId || (tasks.todo.some(t => t.id === overId) ? "todo" : "completed");

    if (activeColumn !== overColumn) {
      moveTask(activeId, activeColumn, overColumn);
    } else if (activeId !== overId) {
      setTasks((prev) => ({
        ...prev,
        [activeColumn]: arrayMove(
          prev[activeColumn],
          prev[activeColumn].findIndex((t) => t.id === activeId),
          prev[activeColumn].findIndex((t) => t.id === overId)
        ),
      }));
    }
  };

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
        <header className="bg-white/80 backdrop-blur-md shadow-sm sticky top-0 z-40 border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
            <h1 className="text-3xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">
              Task Tracker Pro
            </h1>
            <AddTask onAddTask={addTask} />
          </div>
        </header>

        <main className="max-w-7xl mx-auto p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <SortableColumn
              id="todo"
              title="To Do"
              tasks={tasks.todo}
              column="todo"
              onDelete={deleteTask}
              onEdit={editTask}
              onMove={(id) => moveTask(id, "todo", "completed")}
              bgColor="bg-gradient-to-b from-blue-50 to-white"
              borderColor="border-blue-200"
              dotColor="bg-blue-500"
            />

            <SortableColumn
              id="completed"
              title="Completed"
              tasks={tasks.completed}
              column="completed"
              onDelete={deleteTask}
              onEdit={editTask}
              onMove={(id) => moveTask(id, "completed", "todo")}
              isCompleted
              bgColor="bg-gradient-to-b from-green-50 to-white"
              borderColor="border-green-200"
              dotColor="bg-green-500"
            />
          </div>
        </main>
      </div>
    </DndContext>
  );
}

function SortableColumn({ id, title, tasks, column, onDelete, onEdit, onMove, isCompleted, bgColor, borderColor, dotColor }) {
  const { setNodeRef } = useSortable({ id });

  return (
    <div ref={setNodeRef} className={`rounded-2xl p-6 shadow-lg border ${borderColor} ${bgColor} transition-all hover:shadow-xl hover:-translate-y-1 duration-300`}>
      <h2 className="font-bold text-2xl mb-4 flex items-center gap-3 text-gray-800">
        <span className={`w-4 h-4 ${dotColor} rounded-full shadow-sm animate-pulse`}></span>
        {title}
        <span className="ml-auto text-sm font-medium text-gray-500">({tasks.length})</span>
      </h2>

      <SortableContext id={id} items={tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
        <div className="space-y-5">
          {tasks.map((task) => (
            <SortableTaskCard
              key={task.id}
              id={task.id}
              title={task.title}
              description={task.description}
              column={column}
              onDelete={onDelete}
              onEdit={onEdit}
              onMove={onMove}
              isCompleted={isCompleted}
            />
          ))}
          {tasks.length === 0 && (
            <div className="text-center py-12 text-gray-400">
              <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                {title === "To Do" ? "📋" : "🎉"}
              </div>
              <p className="italic">No tasks here yet...</p>
            </div>
          )}
        </div>
      </SortableContext>
    </div>
  );
}

function SortableTaskCard(props) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: props.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes}>
      {}
      <TaskCard {...props} dragHandleProps={listeners} />
    </div>
  );
}

export default App;

