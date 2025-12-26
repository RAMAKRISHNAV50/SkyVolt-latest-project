// import { useState } from "react";
// import { useNavigate, Link } from "react-router-dom";
// import { useAuth } from "../auth/AuthContext";


// const Login = () => {
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [error, setError] = useState("");
//   const { login } = useAuth();
//   const navigate = useNavigate();

//   const handleLogin = () => {
//   const user = login(email, password);

//   if (!user) {
//     setError("User not found. Please signup first.");
//     return;
//   }

//   if (user.role === "admin") {
//     navigate("/admin-dashboard");
//   } else {
//     navigate("/client-dashboard");
//   }
// };

//   return (
//     <div className="auth-bg min-vh-100 d-flex justify-content-center align-items-center">
//       <div className="auth-card p-4 shadow-lg" style={{ width: 380 }}>
//         <h3 className="text-center mb-4 auth-title">
//           Welcome Back
//         </h3>

//         <input
//           className="form-control mb-3 auth-input"
//           placeholder="Email"
//           value={email}
//           onChange={(e) => setEmail(e.target.value)}
//         />

//         <input
//           className="form-control mb-3 auth-input"
//           type="password"
//           placeholder="Password"
//           value={password}
//           onChange={(e) => setPassword(e.target.value)}
//         />

//         <button
//           className="btn btn-primary w-100 auth-btn"
//           onClick={handleLogin}
//         >
//           Login
//         </button>

//         {error && (
//           <p className="text-danger text-center mt-3">
//             {error}
//           </p>
//         )}

//         <p className="text-center mt-4">
//           New user?{" "}
//           <Link to="/signup" className="signup-link">
//             Signup
//           </Link>
//         </p>
//       </div>
//     </div>
//   );
// };

// export default Login;

import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = () => {
    const user = login(email, password);

    if (!user) {
      setError("User not found. Please signup first.");
      return;
    }

    if (user.role === "admin") {
      navigate("/admin-dashboard");
    } else {
      navigate("/client-dashboard");
    }
  };

  return (
    <div className="auth-bg min-vh-100 d-flex justify-content-center align-items-center">
      <div className="auth-card p-4 shadow-lg" style={{ width: 380 }}>
        <h3 className="text-center mb-4 auth-title">Welcome Back</h3>

        <input
          className="form-control mb-3 auth-input"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          className="form-control mb-2 auth-input"
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {/* ✅ FORGOT PASSWORD */}
        <p className="text-end mt-2">
          <Link to="/forgot-password" className="text-primary">
            Forgot Password?
          </Link>
        </p>

        <button
          className="btn btn-primary w-100 auth-btn"
          onClick={handleLogin}
        >
          Login
        </button>

        {error && (
          <p className="text-danger text-center mt-3">{error}</p>
        )}

        <p className="text-center mt-4">
          New user?{" "}
          <Link to="/signup" className="signup-link">
            Signup
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
