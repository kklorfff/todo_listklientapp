// ============================================================
// Login.jsx — СТРАНИЦА ВХОДА И РЕГИСТРАЦИИ.
// Два поля (логин, пароль) и две кнопки.
// Сама логика входа/регистрации лежит в AuthContext,
// здесь только форма, проверка полей и показ ошибок.
// ============================================================

import { useState, useContext } from "react";
import AuthContext from "../context/AuthContext";

export default function Login() {
  // Деструктуризация: из общего хранилища достаём только две нужные функции
  const { loginUser, registerUser } = useContext(AuthContext);

  const [username, setUsername] = useState(""); // что введено в поле логина
  const [password, setPassword] = useState(""); // что введено в поле пароля
  const [error, setError] = useState("");       // текст ошибки ("" = ошибки нет)

  // ---------------- ВХОД ----------------
  async function handleLogin(e) {
    // У <form> по умолчанию при отправке перезагружается страница.
    // preventDefault отменяет это — всё делаем сами через fetch.
    e.preventDefault();

    setError(""); // убираем старую ошибку

    // Проверка: если поле пустое — показываем ошибку и выходим из функции
    if (!username || !password) return setError("Enter username and password");

    try {
      // { username, password } — короткая запись { username: username, password: password }
      await loginUser({ username, password });
    } catch {
      // Сервер ответил ошибкой (например 401) — показываем пользователю
      setError("Wrong username or password");
    }
  }

  // ---------------- РЕГИСТРАЦИЯ ----------------
  async function handleRegister() {
    setError("");
    if (!username || !password) return setError("Enter username and password");

    try {
      // ВАЖНО: API при создании пользователя ждёт пароль в поле newPassword,
      // а не password — так написано в документации demo2.z-bit.ee
      await registerUser({ username, newPassword: password });
    } catch {
      setError("Registration failed (username may be taken)");
    }
  }

  return (
    // onSubmit срабатывает при нажатии Enter или кнопки type="submit".
    // style={{ }} — внешние скобки: "тут JS", внутренние: объект со стилями.
    <form onSubmit={handleLogin} style={{ padding: 20 }}>
      <h2>Login / Register</h2>

      {/* "Управляемый компонент": значение поля всегда берётся из state,
          а при каждом введённом символе state обновляется через onChange */}
      <input
        placeholder="username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
      />

      <br /><br />

      <input
        placeholder="password"
        type="password" // символы скрываются точками
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />

      <br /><br />

      {/* type="submit" → запускает onSubmit формы → handleLogin */}
      <button type="submit">Login</button>

      {/* type="button" — чтобы эта кнопка НЕ отправляла форму, а вызывала свою функцию */}
      <button type="button" onClick={handleRegister} style={{ marginLeft: 10 }}>
        Register
      </button>

      {/* Условный рендер: если error не пустой → показать красный текст,
          если пустой ("") → ничего не рисуется */}
      {error && <p style={{ color: "red", marginTop: 10 }}>{error}</p>}
    </form>
  );
}