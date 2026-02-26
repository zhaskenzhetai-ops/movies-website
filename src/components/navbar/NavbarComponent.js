import React from "react";
import { Link, useNavigate } from "react-router-dom";
import "./NavbarComponent.css";
import LoginService from "../../services/LoginService";
import AlertService from "../../alert/AlertService";

const NavbarComponent = () => {
  const navigate = useNavigate();

  const hideMenu = () => {
    const navLinks = document.getElementById("navLinks");
    if (!navLinks) return;
    navLinks.style.right = "-200px";
    navLinks.style.boxShadow = "0 0 0 0 rgba(0,0,0,0)";
  };

  const showMenu = () => {
    const navLinks = document.getElementById("navLinks");
    if (!navLinks) return;
    navLinks.style.right = "0";
    navLinks.style.boxShadow = "0 0 0 10000px rgba(0,0,0,.50)";
  };

  const logout = () => {
    LoginService.logout().then((response) => {
      const responseFromServer = response.data;

      if (responseFromServer === "valid") {
        localStorage.clear();
        AlertService.alertSuccessSignOut();
        setTimeout(() => {
          navigate("/login");
        }, 800);
      } else {
        alert("Something went wrong!");
      }
    });
  };

  const isLoggedIn = localStorage.token != null;
  const role = localStorage.role;

  return (
    <>
      <div className="navbar">
        {/* LOGO */}
        <Link to="/movies" className="nav-logo" onClick={hideMenu}>
          <img
            className="img-logo"
            src={require("../../images/cinema-logo.png")}
            alt=""
          />
        </Link>

        <div className="nav-links" id="navLinks">
          <i id="x-menu" className="fa fa-times" onClick={hideMenu}></i>

          <ul className="nav-ul">
            {/* Movies (доступно всем) */}
            <li className="nav-list-item">
              <Link to="/movies" className="nav-link" onClick={hideMenu}>
                Movies
              </Link>
            </li>

            {/* ADMIN: Users */}
            {role === "ADMIN" && (
              <li className="nav-list-item">
                <Link to="/users" className="nav-link" onClick={hideMenu}>
                  Users
                </Link>
              </li>
            )}

            {/* SIGN IN / SIGN OUT */}
            <li className="nav-list-item" id="li-loginBtn">
              {!isLoggedIn && (
                <div className="signInContainer">
                  <i className="fa fa-sign-in" aria-hidden="true"></i>
                  <Link
                    to="/login"
                    className="login-btn"
                    onClick={hideMenu}
                  >
                    Sign in
                  </Link>
                </div>
              )}

              {isLoggedIn && (
                <div className="signInContainer">
                  <i className="fa fa-sign-out" aria-hidden="true"></i>
                  <button className="logout-btn" onClick={logout}>
                    Sign out
                  </button>
                </div>
              )}
            </li>
          </ul>
        </div>

        <i id="menu" className="fa fa-bars" onClick={showMenu}></i>
      </div>

      <div className="nav-bottom-line"></div>
    </>
  );
};

export default NavbarComponent;