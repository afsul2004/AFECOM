import React from "react";
import { CheckCircle2 } from "lucide-react";
import { useCart } from "../../context/CartContext";

const Toast = () => {
  const { toastMessage } = useCart();

  if (!toastMessage) return null;

  return (
    <div
      style={{
        position: "fixed",
        bottom: "24px",
        right: "24px",
        backgroundColor: "#0f172a",
        color: "#ffffff",
        padding: "12px 20px",
        borderRadius: "10px",
        boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.3)",
        display: "flex",
        alignItems: "center",
        gap: "10px",
        fontSize: "0.9rem",
        fontWeight: "600",
        zIndex: 9999,
        animation: "fadeIn 200ms ease-out",
      }}
    >
      <CheckCircle2 size={18} color="#10b981" />
      <span>{toastMessage}</span>
    </div>
  );
};

export default Toast;
