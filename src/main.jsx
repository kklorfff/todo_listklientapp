import ReactDOM from "react-dom/client";           // рисует React-компоненты в настоящем HTML
import { BrowserRouter } from "react-router-dom";  // роутер: разные страницы по разным URL (/ и /todo)
import App from "./App.jsx";                       // главный компонент с маршрутами
import "./index.css";                              // стили для всего сайта
import { AuthProvider } from "./context/AuthContext"; // общее хранилище: пользователь, токен, вход/выход

// Находим <div id="root"> из index.html и рисуем внутри него приложение
ReactDOM.createRoot(document.getElementById("root")).render(
  // 1-й слой: BrowserRouter включает маршруты.
  // Он должен быть СНАРУЖИ, потому что AuthProvider использует useNavigate(),
  // а useNavigate работает только внутри роутера.
  <BrowserRouter>
    {/* 2-й слой: AuthProvider "раздаёт" всем компонентам внутри
        user, token, loginUser, registerUser, logout.
        Без него пришлось бы передавать токен через props вручную. */}
    <AuthProvider>
      <App />
    </AuthProvider>
  </BrowserRouter>
);