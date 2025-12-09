import React, { useContext, useState } from "react";
import axiosInstance from "../config/axios";
import { useCookies } from "react-cookie";
import { useNavigate } from "react-router-dom";
import "./login.css";
import { IShopContext, ShopContext } from "../../src/context/shop-context";
import { UserErrors } from "../../src/models/errors";

export const RegisterPage = () => {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
  
    const handleSubmit = async (event) => {
      event.preventDefault();
      try {
        await axiosInstance.post("/auth/register", {
          username,
          password,
        });
        alert("Registration Completed! Now login.");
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
      </div>
    );
  };