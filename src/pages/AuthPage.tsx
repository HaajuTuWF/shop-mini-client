import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useAuth } from "../context/useAuth";

interface AuthPageProps {
  mode: "login" | "register";
}

export default function AuthPage({ mode }: AuthPageProps) {
  const isRegister = mode === "register";
  const { user, loading, restoreError, login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const returnPath =
    typeof location.state?.from === "string" &&
    location.state.from.startsWith("/") &&
    !location.state.from.startsWith("//")
      ? location.state.from
      : null;
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      navigate(returnPath || (user.role === "admin" ? "/admin" : "/"), {
        replace: true,
      });
    }
  }, [navigate, returnPath, user]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      const authenticatedUser = isRegister
        ? await register(email, password, fullName)
        : await login(email, password);
      if (!authenticatedUser) {
        setPassword("");
        setSuccess(
          "Đăng ký thành công. Vui lòng xác nhận email trước khi đăng nhập."
        );
        return;
      }
      navigate(returnPath || (authenticatedUser.role === "admin" ? "/admin" : "/"), {
        replace: true,
      });
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Không thể xác thực tài khoản"
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <p className="container status">Đang kiểm tra phiên đăng nhập...</p>;
  }

  return (
    <section className="auth-page container">
      <div className="auth-card">
        <p className="auth-eyebrow">HaajuShop</p>
        <h1>{isRegister ? "Tạo tài khoản" : "Đăng nhập"}</h1>
        <p className="auth-description">
          {isRegister
            ? "Đăng ký để thuận tiện theo dõi hoạt động mua sắm."
            : "Đăng nhập để tiếp tục mua sắm."}
        </p>

        {restoreError && (
          <p className="form-error" role="alert">
            {restoreError}
          </p>
        )}

        <form className="auth-form" onSubmit={handleSubmit}>
          {isRegister && (
            <label>
              Họ và tên
              <input
                autoComplete="name"
                maxLength={100}
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
              />
            </label>
          )}
          <label>
            Email
            <input
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </label>
          <label>
            Mật khẩu
            <input
              type="password"
              autoComplete={isRegister ? "new-password" : "current-password"}
              minLength={8}
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>

          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          {success && (
            <p className="auth-success" role="status">
              {success}
            </p>
          )}

          <button className="btn auth-submit" type="submit" disabled={submitting}>
            {submitting
              ? "Đang xử lý..."
              : isRegister
                ? "Đăng ký"
                : "Đăng nhập"}
          </button>
        </form>

        <p className="auth-switch">
          {isRegister ? "Đã có tài khoản?" : "Chưa có tài khoản?"}{" "}
          <Link to={isRegister ? "/login" : "/register"}>
            {isRegister ? "Đăng nhập" : "Đăng ký"}
          </Link>
        </p>
      </div>
    </section>
  );
}
