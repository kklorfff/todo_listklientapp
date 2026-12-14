import { useState, useContext } from "react";
import AuthContext from "../context/AuthContext";

export default function Login() {
  const { loginUser, registerUser } = useContext(AuthContext);

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function handleLogin(e) {
    e.preventDefault();
    setError("");
    if (!username || !password) return setError("Enter username and password");
    try {
      await loginUser({ username, password });
    } catch {
      setError("Wrong username or password");
    }
  }

  async function handleRegister() {
    setError("");
    if (!username || !password) return setError("Enter username and password");
    try {
      await registerUser({ username, newPassword: password });
    } catch {
      setError("Registration failed (username may be taken)");
    }
  }

  return (
    <form onSubmit={handleLogin} style={{ padding: 20 }}>
      <h2>Login / Register</h2>

      <input
        placeholder="username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
      />
      <br /><br />
      <input
        placeholder="password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <br /><br />

      <button type="submit">Login</button>
      <button type="button" onClick={handleRegister} style={{ marginLeft: 10 }}>
        Register
      </button>

      {error && <p style={{ color: "red", marginTop: 10 }}>{error}</p>}
    </form>
  );
}