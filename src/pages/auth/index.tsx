import React, { useContext, useState } from "react";
import axiosInstance from "../../config/axios";
import { useCookies } from "react-cookie";
import { useNavigate } from "react-router-dom";
import "./styles.css";
import { UserErrors } from "../../models/errors";
import { IShopContext, ShopContext } from "../../context/shop-context";

export const AuthPage = () => {
 const navigate =  useNavigate()
  return (
    <div className="auth">
      <Register />
    </div>
  );
};

// const Login = () => {
//   const [_, setCookies] = useCookies(["access_token"]);
//   const { setIsAuthenticated } = useContext<IShopContext>(ShopContext);

//   const [username, setUsername] = useState<string>("");
//   const [password, setPassword] = useState<string>("");

//   const navigate = useNavigate();

//   const handleSubmit = async (event) => {
//     event.preventDefault();

//     try {
//       const result = await axios.post("http://localhost:3001/auth/login", {
//         username,
//         password,
//       });

//       setCookies("access_token", result.data.token);
//       window.localStorage.setItem("userID", result.data.userID);
//       setIsAuthenticated(true);
//       navigate("/");
//     } catch (err) {
//       let errorMessage: string = "";
//       switch (err.response.data.type) {
//         case UserErrors.USERNAME_ALREADY_EXISTS:
//           errorMessage = "User already exists";
//           break;
//         case UserErrors.WRONG_CREDENTIALS:
//           errorMessage = "Wrong username/password combination";
//           break;
//         default:
//           errorMessage = "Something went wrong";
//       }

//       alert("ERROR: " + errorMessage);
//     }
//   };

//   return (
//     <div className="auth-container">
//       <form onSubmit={handleSubmit}>
//         <h2>Login</h2>
//         <div className="form-group">
//           <label htmlFor="username">Username:</label>
//           <input
//             type="text"
//             id="username"
//             value={username}
//             onChange={(event) => setUsername(event.target.value)}
//           />
//         </div>
//         <div className="form-group">
//           <label htmlFor="password">Password:</label>
//           <input
//             type="password"
//             id="password"
//             value={password}
//             onChange={(event) => setPassword(event.target.value)}
//           />
//         </div>
//         <button type="submit">Login</button>
//       </form>
//     </div>
//   );
// };

// const Register = () => {
//   const [username, setUsername] = useState("");
//   const [password, setPassword] = useState("");

//   const navigate =  useNavigate()

//   const handleSubmit = async (event) => {
//     event.preventDefault();
//     try {
//       await axios.post("http://localhost:3001/auth/register", {
//         username,
//         password,
//       });
//       alert("Registration Completed! Now login.");
//       navigate('/login')
//     } catch (err) {
//       if (err.response.data.type === UserErrors.NO_USER_FOUND) {
//         alert("ERROR: No user found");
//       } else {
//         alert("ERROR: Something went wrong");
//       }
//     }
//   };

//   return (
//     <div className="auth-container">
//       <form onSubmit={handleSubmit}>
//         <h2>Register</h2>
//         <div className="form-group">
//           <label htmlFor="username">Username:</label>
//           <input
//             type="text"
//             id="username"
//             value={username}
//             onChange={(event) => setUsername(event.target.value)}
//           />
//         </div>
//         <div className="form-group">
//           <label htmlFor="password">Password:</label>
//           <input
//             type="password"
//             id="password"
//             value={password}
//             onChange={(event) => setPassword(event.target.value)}
//           />
//         </div>
//         <button type="submit">Register</button>
//       </form>
//     </div>
//   );
// };


const Register = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      await axiosInstance.post("/auth/register", {
        username,
        password,
      });
      alert("Registration Completed! Now login.");
      navigate("/login");
    } catch (err) {
      if (err.response?.data?.type === UserErrors.NO_USER_FOUND) {
        alert("ERROR: No user found");
      } else {
        alert("ERROR: " + (err.message || "Something went wrong"));
      }
    }
  };

  return (
    <div className="auth-container">
      <form onSubmit={handleSubmit}>
        <h2>Register</h2>
        <div className="form-group">
          <label htmlFor="username">Username:</label>
          <input
            type="text"
            id="username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
          />
        </div>
        <div className="form-group">
          <label htmlFor="password">Password:</label>
          <input
            type="password"
            id="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </div>
        <button type="submit">Register</button>
      </form>

      {/* Added Login Button */}
      <div style={{ marginTop: "20px" }}>
        <button onClick={() => navigate("/login")}>Go to Login</button>
      </div>
    </div>
  );
};

export default Register;