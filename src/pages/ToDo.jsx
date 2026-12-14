// ============================================================
// ToDo.jsx — СПИСОК ЗАДАЧ (CRUD).
//   Create – addTask    → POST   /tasks
//   Read   – loadTasks  → GET    /tasks
//   Update – toggleDone, saveEdit → PUT /tasks/{id}
//   Delete – removeTask → DELETE /tasks/{id}
//
// После каждого изменения вызывается loadTasks(), чтобы на экране
// было ровно то, что реально лежит на сервере.
// ============================================================

import { useEffect, useState, useContext } from "react";
import AuthContext from "../context/AuthContext";
import {
  getTasks,
  createTask,
  updateTask,
  deleteTask
} from "../api/api";

export default function Todo() {
  // Имя пользователя для шапки и функция выхода из общего хранилища
  const { user, logout } = useContext(AuthContext);

  const [tasks, setTasks] = useState([]); // массив задач с сервера, сначала пустой
  const [title, setTitle] = useState(""); // текст в поле "New task"

  const [editId, setEditId] = useState(null);   // id задачи, которую редактируем (null = никакую)
  const [editText, setEditText] = useState(""); // новый текст редактируемой задачи

  // ---------------- READ: загрузка задач ----------------
  async function loadTasks() {
    const data = await getTasks(); // GET /tasks
    setTasks(data);                // кладём в state → React перерисует список
  }

  // useEffect с пустым массивом [] выполняется ОДИН раз — когда страница открылась.
  // Без [] запрос уходил бы после каждой перерисовки → бесконечный цикл.
  useEffect(() => {
    loadTasks();
  }, []);

  // ---------------- CREATE: добавление ----------------
  async function addTask() {
    // trim() убирает пробелы по краям. Пустую задачу не создаём.
    if (!title.trim()) return;

    // POST /tasks. title обязателен по API, desc (описание) пустое
    await createTask({
      title,
      desc: ""
    });

    setTitle("");  // очищаем поле ввода
    loadTasks();   // берём свежий список — новая задача придёт уже с id от сервера
  }

  // ---------------- UPDATE: отметка "выполнено" ----------------
  async function toggleDone(task) {
    // PUT /tasks/{id}, отправляем только поле, которое меняется.
    // ! — логическое НЕ: true → false, false → true
    await updateTask(task.id, {
      marked_as_done: !task.marked_as_done
    });

    loadTasks();
  }

  // ---------------- DELETE: удаление ----------------
  async function removeTask(id) {
    await deleteTask(id); // DELETE /tasks/{id}
    loadTasks();
  }

  // ---------------- UPDATE: редактирование названия ----------------
  // startEdit к серверу не обращается — только переключает строку в режим редактирования
  function startEdit(task) {
    setEditId(task.id);      // запоминаем, какую задачу редактируем
    setEditText(task.title); // в поле сразу подставляем старый текст
  }

  async function saveEdit(id) {
    if (!editText.trim()) return; // пустое название не сохраняем

    // PUT /tasks/{id} с новым названием
    await updateTask(id, {
      title: editText
    });

    setEditId(null);  // выходим из режима редактирования
    setEditText("");
    loadTasks();
  }

  // ---------------- РАЗМЕТКА (JSX) ----------------
  // В JSX пишем className вместо class, а {} — вставка JS-значения.
  return (
    <div className="todo-page">
      <div className="todo-container">

        {/* Шапка: заголовок, имя пользователя и кнопка выхода */}
        <div className="todo-header">
          <h2>Todo List</h2>
          <div>
            <span>{user}</span>
            <button onClick={logout}>Logout</button>
          </div>
        </div>

        {/* Поле и кнопка для новой задачи */}
        <div className="todo-add">
          <input
            placeholder="New task"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <button onClick={addTask}>Add</button>
        </div>

        <ul className="todo-list">
          {/* map проходит по массиву задач и для каждой задачи t возвращает <li> */}
          {tasks.map((t) => (
            // key — уникальный ключ. По нему React понимает, какая строка
            // изменилась или удалилась, и не перерисовывает весь список.
            <li key={t.id} className="todo-item">

              {/* Галочка стоит, если задача выполнена. Клик → переключить на сервере */}
              <input
                type="checkbox"
                checked={t.marked_as_done}
                onChange={() => toggleDone(t)}
              />

              {/* Если ЭТА задача сейчас редактируется — показываем поле ввода,
                  иначе — обычный текст с кнопками */}
              {editId === t.id ? (
                // <> </> — Fragment: группирует элементы без лишнего div
                <>
                  <input
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                  />
                  {/* () => saveEdit(t.id) — стрелка нужна, чтобы функция вызвалась
                      ПРИ КЛИКЕ, а не сразу при отрисовке */}
                  <button onClick={() => saveEdit(t.id)}>Save</button>
                  {/* Отмена: просто выходим из режима, на сервер ничего не уходит */}
                  <button onClick={() => setEditId(null)}>Cancel</button>
                </>
              ) : (
                <>
                  {/* У выполненной задачи класс "done" → в CSS она зачёркнута */}
                  <span className={t.marked_as_done ? "done" : ""}>
                    {t.title}
                  </span>

                  <button onClick={() => startEdit(t)}>Edit</button>
                  <button onClick={() => removeTask(t.id)}>Delete</button>
                </>
              )}

            </li>
          ))}
        </ul>

      </div>
    </div>
  );
}