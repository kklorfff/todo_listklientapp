// ============================================================
// App.jsx — МАРШРУТЫ (роутинг).
// Здесь решается, какая страница показывается по какому адресу.
//   "/"     → страница входа/регистрации (Login)
//   "/todo" → список задач (Todo), но только для вошедших
// ============================================================

import { Routes, Route, Navigate } from "react-router-dom";
// Routes   – контейнер для всех маршрутов
// Route    – один маршрут: "по такому адресу показать такой компонент"
// Navigate – компонент, который сразу перекидывает на другой адрес

import Login from "./pages/Login";
import Todo from "./pages/ToDo"; // ToDo с большой D — точно как называется файл (важно на Linux/Mac)
import { useContext } from "react"; // хук для чтения данных из Context
import AuthContext from "./context/AuthContext";

// PrivateRoute — "охранник" страницы.
// children — то, что положили внутрь <PrivateRoute>...</PrivateRoute> (у нас это <Todo />).
function PrivateRoute({ children }) {
  const { token } = useContext(AuthContext); // достаём токен из общего хранилища

  // Тернарный оператор: условие ? если_да : если_нет
  // Есть токен  → показываем страницу задач.
  // Нет токена  → перекидываем на страницу входа.
  return token ? children : <Navigate to="/" />;
}

// export default — этот компонент можно импортировать из файла (так делает main.jsx)
export default function App() {
  return (
    <Routes>
      {/* Главная страница = вход / регистрация */}
      <Route path="/" element={<Login />} />

      {/* Страница задач: сначала проверка токена, потом сам список */}
      <Route
        path="/todo"
        element={
          <PrivateRoute>
            <Todo />
          </PrivateRoute>
        }
      />
    </Routes>
  );
}