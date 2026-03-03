import { useState, useEffect } from "react";

const OfflineIndicator = () => {
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  useEffect(() => {
    const handleOffline = () => setIsOffline(true);
    const handleOnline = () => setIsOffline(false);

    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);

    return () => {
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
    };
  }, []);

  if (!isOffline) return null;

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        background: "#b05060",
        color: "#fff",
        textAlign: "center",
        padding: "8px",
        fontSize: "0.85rem",
        fontWeight: 600,
        zIndex: 10000,
      }}
    >
      You are currently offline. Some features may not be available.
    </div>
  );
};

export default OfflineIndicator;
