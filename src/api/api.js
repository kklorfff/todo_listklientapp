// ============================================================
// api.js — ОБЩЕНИЕ С СЕРВЕРОМ (REST API).
// Это единственный файл, который делает HTTP-запросы.
// Все страницы вызывают функции отсюда, а не fetch напрямую.
//
// REST коротко:
//   URL говорит ЧТО:      /tasks — все задачи, /tasks/5 — задача №5
//   Метод говорит ДЕЙСТВИЕ: GET — получить, POST — создать,
//                           PUT — изменить, DELETE — удалить
// ============================================================

// Адрес готового сервера (back-end). Ко всем запросам добавляется путь,
// например BASE_URL + "/tasks"
const BASE_URL = "http://demo2.z-bit.ee";

// Токен текущего пользователя.
// Сразу берём его из localStorage, чтобы после обновления страницы (F5)
// запросы уходили уже с токеном и задачи загружались.
// let, а не const — потому что значение меняется при входе/выходе.
let token = localStorage.getItem("token");

// Через эту функцию AuthContext сообщает новый токен (или null при выходе)
export function setToken(t) {
  token = t;
}

// ------------------------------------------------------------
// request — ОБЩАЯ функция для всех запросов.
// Чтобы не писать fetch с заголовками и токеном 6 раз.
//   url    – путь, например "/tasks/5"
//   method – HTTP-метод, по умолчанию "GET"
//   body   – данные для отправки (может не быть)
// async — функция асинхронная: внутри можно ждать ответ через await.
// ------------------------------------------------------------
async function request(url, method = "GET", body) {
  // fetch — встроенная функция браузера для HTTP-запросов.
  // await — ждём ответ сервера, и только потом идём дальше.
  const res = await fetch(BASE_URL + url, {
    method, // то же самое, что method: method
    headers: {
      // Говорим серверу: "в теле запроса JSON"
      "Content-Type": "application/json",

      // ... — spread-оператор, "раскладывает" объект внутрь headers.
      // Есть токен  → добавляется заголовок  Authorization: Bearer <токен>
      //              (по нему сервер понимает, чьи это задачи).
      // Нет токена  → добавляется пустой объект, т.е. ничего
      //              (так при входе и регистрации).
      ...(token ? { Authorization: "Bearer " + token } : {})
    },
    // JSON.stringify превращает JS-объект {title: "Хлеб"} в строку '{"title":"Хлеб"}',
    // потому что по сети передаётся только текст. У GET и DELETE тела нет → undefined.
    body: body ? JSON.stringify(body) : undefined
  });

  // res.json() превращает ответ из JSON-текста обратно в JS-объект.
  // .catch(() => null) — если ответ пустой (например, после DELETE), не падаем, а берём null.
  const data = await res.json().catch(() => null);

  // res.ok = true, если статус 200–299 (успех).
  // 400 (плохой запрос), 401 (нет/неверный токен), 404 (не найдено) — ошибки.
  if (!res.ok) {
    console.error("API ERROR:", data); // пишем в консоль браузера (F12)
    throw new Error("API error");      // выбрасываем ошибку → её ловит try/catch в Login.jsx
  }

  return data; // возвращаем данные тому, кто вызвал функцию
}

// ------------------------------------------------------------
// Функции под каждый эндпоинт API.
// (data) => request(...) — стрелочная функция,
// короткая запись для function (data) { return request(...) }
// ------------------------------------------------------------

// Регистрация: POST /users, data = { username, newPassword }.
// Сервер сразу возвращает access_token нового пользователя.
export const register = (data) =>
  request("/users", "POST", data);

// Вход: POST /users/get-token, data = { username, password }.
// Ответ: { access_token: "..." }
export const login = (data) =>
  request("/users/get-token", "POST", data);

// Получить все задачи текущего пользователя: GET /tasks (GET — метод по умолчанию).
// Ответ: массив [{ id, title, desc, marked_as_done, created_at }, ...]
export const getTasks = () =>
  request("/tasks");

// Создать задачу: POST /tasks, data = { title, desc }
export const createTask = (data) =>
  request("/tasks", "POST", data);

// Изменить задачу: PUT /tasks/{id}.
// `/tasks/${id}` — шаблонная строка, id подставляется в URL.
// data — только то, что меняем: { title } или { marked_as_done }
export const updateTask = (id, data) =>
  request(`/tasks/${id}`, "PUT", data);

// Удалить задачу: DELETE /tasks/{id}
export const deleteTask = (id) =>
  request(`/tasks/${id}`, "DELETE");