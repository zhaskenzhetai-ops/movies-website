import "./App.css";
import { BrowserRouter as Router, Route, Routes, Navigate } from "react-router-dom";

import LoginComponent from "./components/login/LoginComponent";
import RegistrationComponent from "./components/registration/RegistrationComponent";
import ListUserComponent from "./components/user/ListUserComponent";
import ListMovieComponent from "./components/movie/ListMovieComponent";
import NavbarComponent from "./components/navbar/NavbarComponent";

function App() {
  return (
    <Router>
      <div className="main-container">
        <NavbarComponent />

        <div className="router-components">
          <Routes>
            {/* по умолчанию открываем каталог */}
            <Route path="/" element={<Navigate to="/movies" replace />} />

            {/* auth */}
            <Route path="/login" element={<LoginComponent />} />
            <Route path="/registration" element={<RegistrationComponent />} />

            {/* pages */}
            <Route path="/movies" element={<ListMovieComponent />} />

            {/* aliases (чтобы меню работало) */}
            <Route path="/home" element={<Navigate to="/movies" replace />} />
            <Route path="/projections" element={<Navigate to="/movies" replace />} />

            {/* admin/users */}
            <Route path="/users" element={<ListUserComponent />} />

            {/* если введут неизвестный адрес */}
            <Route path="*" element={<Navigate to="/movies" replace />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;