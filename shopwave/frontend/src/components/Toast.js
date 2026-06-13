// ── Toast Notification ────────────────────────
import React, { useEffect } from "react";

const Toast = ({ message, type = "success", onClose }) => {
  // Auto-dismiss after 3 seconds
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const colors = {
    success: "bg-green-500",
    error: "bg-red-500",
    info: "bg-blue-500",
  };

  return (
    <div
      className={`fixed bottom-6 right-6 z-50 ${colors[type]} text-white px-5 py-3 rounded-xl shadow-xl flex items-center gap-3 text-sm font-medium animate-bounce`}
    >
      <span>{type === "success" ? "✅" : type === "error" ? "❌" : "ℹ️"}</span>
      {message}
      <button onClick={onClose} className="ml-2 text-white/80 hover:text-white font-bold">
        ×
      </button>
    </div>
  );
};

export default Toast;
