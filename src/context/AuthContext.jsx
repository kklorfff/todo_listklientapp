// ============================================================
// AuthContext.jsx — ВХОД, РЕГИСТРАЦИЯ, ВЫХОД.
// Context — это "глобальное хранилище" React.
// Любая страница может достать отсюда данные через useContext(AuthContext).
//
// Токен хранится в трёх местах, и у каждого своя задача:
//   tokenState (React)  – чтобы интерфейс реагировал (PrivateRoute пускает/не пускает)
//   token в api.js      – чтобы fetch подставлял его в заголовок Authorization
//   localStorage        – чтобы вход не пропадал после обновления страницы (F5)
// ============================================================

import { createContext, useState, useEffect } from "react";
import { login, register, setToken } from "../api/api";
import { useNavigate } from "react-router-dom";

// Создаём само хранилище. Пока оно пустое — заполняется в Provider ниже.
const AuthContext = createContext();

// AuthProvider оборачивает всё приложение (см. main.jsx).
// children — всё, что внутри <AuthProvider>, т.е. <App />.
export function AuthProvider({ children }) {
  // Функция для перехода на другую страницу из кода: navigate("/todo")
  const navigate = useNavigate();

  // useState возвращает пару: [текущее значение, функция для изменения].
  // Начальные значения берём из localStorage (или null, если ещё не входили).
  const [user, setUser] = useState(localStorage.getItem("user"));
  const [tokenState, setTokenState] = useState(
    localStorage.getItem("token")
  );

  // useEffect выполняется после отрисовки.
  // [tokenState] — повторять каждый раз, когда tokenState изменился.
  // Синхронизирует токен в api.js (страховка: api.js и так берёт его из localStorage).
  useEffect(() => {
    if (tokenState) {
      setToken(tokenState);
    }
  }, [tokenState]);

  // ---------------- ВХОД ----------------
  async function loginUser(data) {
    // POST /users/get-token, ждём ответ.
    // Если пароль неверный — request() выбросит ошибку, код ниже НЕ выполнится,
    // и ошибка попадёт в try/catch в Login.jsx.
    const res = await login(data);

    setToken(res.access_token);       // токен → в api.js (для запросов)
    setTokenState(res.access_token);  // токен → в React (для PrivateRoute)

    localStorage.setItem("token", res.access_token); // токен → в браузер (переживёт F5)
    localStorage.setItem("user", data.username);     // имя   → в браузер

    setUser(data.username);           // имя → в React (показать в шапке списка)

    navigate("/todo");                // переходим к задачам
  }

  // ---------------- РЕГИСТРАЦИЯ ----------------
  async function registerUser(data) {
    // POST /users с { username, newPassword }.
    // Сервер сразу возвращает access_token нового пользователя.
    const res = await register(data);

    // Если токен пришёл — делаем то же, что при входе:
    // после регистрации пользователь сразу оказывается в системе.
    if (res.access_token) {
      setToken(res.access_token);
      setTokenState(res.access_token);

      localStorage.setItem("token", res.access_token);
      localStorage.setItem("user", data.username);

      setUser(data.username);

      navigate("/todo");
    }
  }

  // ---------------- ВЫХОД ----------------
  // async не нужен: к серверу не обращаемся, просто "забываем" токен везде.
  function logout() {
    setUser(null);       // стираем имя в React
    setToken(null);      // стираем токен в api.js
    setTokenState(null); // стираем токен в React → PrivateRoute больше не пустит на /todo

    localStorage.removeItem("token"); // стираем из браузера
    localStorage.removeItem("user");

    navigate("/");       // на страницу входа
  }

  // Всё, что лежит в value, любая страница достаёт через useContext(AuthContext).
  return (
    <AuthContext.Provider
      value={{
        user,              // имя пользователя
        token: tokenState, // токен (отдаём под именем token)
        loginUser,         // функции, которые можно вызвать с любой страницы
        registerUser,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export default AuthContext;