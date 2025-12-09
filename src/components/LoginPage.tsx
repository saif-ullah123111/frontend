import React, { useContext, useState } from "react";
import axiosInstance from "../config/axios";
import { useCookies } from "react-cookie";
import { useNavigate } from "react-router-dom";
import "./login.css";
import { IShopContext, ShopContext } from "../../src/context/shop-context";
import { UserErrors } from "../../src/models/errors";

export const LoginPage = () => {
    const [_, setCookies] = useCookies(["access_token"]);
    const { setIsAuthenticated } = useContext<IShopContext>(ShopContext);
  
    const [username, setUsername] = useState<string>("");
    const [password, setPassword] = useState<string>("");
  
    const navigate = useNavigate();
  
    const handleSubmit = async (event) => {
      event.preventDefault();
  
      try {
        const result = await axiosInstance.post("/auth/login", {
          username,
          password,
        });
  
        setCookies("access_token", result.data.token);
        window.localStorage.setItem("userID", result.data.userID);
        setIsAuthenticated(true);
        navigate("/");
      } catch (err) {
        let errorMessage: string = "";
        if (err.response?.data?.type) {
          switch (err.response.data.type) {
            case UserErrors.USERNAME_ALREADY_EXISTS:
              errorMessage = "User already exists";
              break;
            case UserErrors.WRONG_CREDENTIALS:
              errorMessage = "Wrong username/password combination";
              break;
            default:
              errorMessage = "Something went wrong";
          }
        } else {
          errorMessage = err.message || "Unable to connect to server. Please ensure the backend is running.";
        }
  
        alert("ERROR: " + errorMessage);
      }
    };
  
    return (
      <div className="auth-container">
        <form onSubmit={handleSubmit}>
          <h2>Login</h2>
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
          <button type="submit">Login</button>
        </form>
        <div style={{ marginTop: "20px" }}>
        <button onClick={() => navigate("/auth")}>Go to Signup</button>
      </div>
      </div>
    );
  };