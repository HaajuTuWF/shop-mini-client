// src/pages/NotFoundPage.tsx
import { Link } from "react-router";

export default function NotFoundPage() {
  return (
    <div className="container status">
      <h2>404 – Không tìm thấy trang</h2>
      <Link to="/" className="back-link">
        ← Về trang chủ
      </Link>
    </div>
  );
}