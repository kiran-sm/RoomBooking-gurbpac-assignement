const Alert = ({ message, type = "error", onClose }) => {
  if (!message) return null;

  const types = {
    error: "bg-red-50 text-red-700 border-red-300",
    success: "bg-green-50 text-green-700 border-green-300",
    warning: "bg-yellow-50 text-yellow-700 border-yellow-300",
    info: "bg-blue-50 text-blue-700 border-blue-300",
  };

  return (
    <div
      className={`border rounded-lg px-4 py-3 text-sm flex justify-between items-center ${types[type]}`}
    >
      <span>{message}</span>
      {onClose && (
        <button
          onClick={onClose}
          className="ml-4 font-bold text-lg leading-none cursor-pointer"
        >
          ×
        </button>
      )}
    </div>
  );
};

export default Alert;
