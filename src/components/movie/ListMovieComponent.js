import React, { useState, useEffect } from "react";
import MovieService from "../../services/MovieService";
import CreateMovieModalComponent from "./CreateMovieModalComponent";
import { Modal } from "react-bootstrap";
import "./ListMovieComponent.css";
import "./CreateMovieModalComponent.css";
import EditMovieModalComponent from "./EditMovieModalComponent";
import Swal from "sweetalert2";

const ListMovieComponent = () => {
  const [movies, setMovies] = useState([]);

  const [id, setId] = useState(0);
  const [name, setName] = useState("");
  const [director, setDirector] = useState("");
  const [actors, setActors] = useState("");
  const [distributor, setDistributor] = useState("");
  const [year, setYear] = useState(2000);
  const [duration, setDuration] = useState(90);
  const [genre, setGenre] = useState("Sci-fi");
  const [description, setDescription] = useState("");

  const [selectedFile, setSelectedFile] = useState(undefined);

  const file = { selectedFile, setSelectedFile };
  const genres = ["Sci-fi", "Action", "Thriller", "Drama", "Mystery", "Comedy", "Horror"];

  // ✅ ВАЖНО: читаем роль КАЖДЫЙ рендер (без useMemo)
  const role = localStorage.getItem("role"); // например "ADMIN"
  const isAdmin = role === "ADMIN" || role === "ROLE_ADMIN";

  const movie = {
    id,
    name,
    description,
    director,
    genre,
    actors,
    distributor,
    year,
    duration,
    setDescription,
    setName,
    setGenre,
    setDirector,
    setActors,
    setDistributor,
    setYear,
    setDuration,
  };

  useEffect(() => {
    getAllMovies();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [showModal, setShowModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  const handleShowCreateMovieModal = () => {
    if (!isAdmin) {
      alert("Только админ может добавлять фильмы.");
      return;
    }
    setShowModal(true);
  };

  const handleCloseCreateMovieModal = () => {
    setShowModal(false);
    setActors("");
    setDirector("");
    setDistributor("");
    setName("");
    setDuration(90);
    setDescription("");
    setYear(2000);
    setGenre("Sci-fi");
    setSelectedFile(undefined);
  };

  const handleShowEditMovieModal = (m) => {
    if (!isAdmin) {
      alert("Только админ может редактировать фильмы.");
      return;
    }
    setShowEditModal(true);
    setId(m.id);
    setActors(m.actors || "");
    setDirector(m.director || "");
    setDistributor(m.distributor || "");
    setName(m.name || "");
    setDuration(m.duration || 90);
    setDescription(m.description || "");
    setYear(m.year || 2000);
    setGenre(m.genre || "Sci-fi");
  };

  const handleCloseEditMovieModal = () => {
    setShowEditModal(false);
    setId(0);
    setActors("");
    setDirector("");
    setDistributor("");
    setName("");
    setDuration(90);
    setDescription("");
    setYear(2000);
    setGenre("Sci-fi");
  };

  const getAllMovies = () => {
    MovieService.getAllMovies()
      .then((response) => setMovies(response.data || []))
      .catch((err) => {
        console.error("getAllMovies error:", err);
        alert("Ошибка загрузки фильмов. Проверь, что backend запущен и ты залогинилась.");
      });
  };

  const handleSubmit = () => {
    if (!isAdmin) {
      alert("Только админ может добавлять фильмы.");
      return;
    }
    if (!localStorage.token) {
      alert("Ты не залогинена. Сначала зайди через /login.");
      return;
    }

    const formData = new FormData();

    if (selectedFile) {
      formData.append("image", selectedFile);
    } else {
      alert("Выбери картинку (Upload image). Без картинки сервер может не принять запрос.");
      return;
    }

    // ✅ не отправляем сеттеры
    const moviePayload = {
      id,
      name,
      description,
      director,
      genre,
      actors,
      distributor,
      year,
      duration,
    };

    formData.append("movie", JSON.stringify(moviePayload));

    MovieService.createMovie(formData)
      .then((response) => {
        const resp = String(response.data);
        if (resp === "valid") {
          alert("Фильм успешно добавлен!");
          handleCloseCreateMovieModal();
          getAllMovies();
        } else {
          alert("Backend вернул: " + resp);
        }
      })
      .catch((err) => {
        console.error("createMovie error:", err);
        const status = err?.response?.status;
        const data = err?.response?.data;
        alert(`Submit ошибка. Status: ${status}\nОтвет: ${JSON.stringify(data)}`);
      });
  };

  const handleSubmitEdit = () => {
    if (!isAdmin) {
      alert("Только админ может редактировать фильмы.");
      return;
    }
    if (!localStorage.token) {
      alert("Ты не залогинена. Сначала зайди через /login.");
      return;
    }

    const moviePayload = {
      id,
      name,
      description,
      director,
      genre,
      actors,
      distributor,
      year,
      duration,
    };

    MovieService.updateMovie(moviePayload)
      .then((response) => {
        const resp = String(response.data);
        if (resp === "success") {
          alert("Фильм обновлён!");
          handleCloseEditMovieModal();
          getAllMovies();
        } else {
          alert("Backend вернул: " + resp);
        }
      })
      .catch((err) => {
        console.error("updateMovie error:", err);
        alert("Ошибка обновления фильма.");
      });
  };

  const deleteMovie = (movieId) => {
    if (!isAdmin) {
      alert("Только админ может удалять фильмы.");
      return;
    }
    MovieService.deleteMovie(movieId)
      .then((response) => {
        const resp = String(response.data);
        if (resp === "success") {
          alert("Фильм удалён");
          getAllMovies();
        } else {
          alert("Backend вернул: " + resp);
        }
      })
      .catch((err) => {
        console.error("deleteMovie error:", err);
        alert("Ошибка удаления фильма.");
      });
  };

  const alertAreYouSureDelete = (movieId) => {
    if (!isAdmin) {
      alert("Только админ может удалять фильмы.");
      return;
    }
    Swal.fire({
      title: "Are you sure?",
      text: "If you click yes, movie will be deleted!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it!",
    }).then((result) => {
      if (result.isConfirmed) deleteMovie(movieId);
    });
  };

  return (
    <>
      <div className="container">
        {/* ✅ КНОПКА ТОЛЬКО ДЛЯ АДМИНА */}
        {isAdmin && (
          <button className="createMovieBtn" onClick={handleShowCreateMovieModal}>
            Create new movie
          </button>
        )}

        <h1 className="h1-movies">Movies</h1>

        <div className="movie-main-container">
          {movies.map((m) => (
            <div className="layer-container" key={m.id}>
              <div className="movie-item-container">
                <div className="movie-image-container">
                  {m.image ? (
                    <img className="movie-image" src={"data:image/png;base64," + m.image} alt="" />
                  ) : (
                    <div style={{ padding: 20 }}>No image</div>
                  )}
                </div>

                <div className="movie-info-container">
                  <div className="container-box-1">
                    <label>ID: {m.id}</label>
                    <label>Name: {m.name}</label>
                    <label>Actors: {m.actors}</label>
                    <label>Distributor: {m.distributor}</label>
                    <label>Duration: {m.duration} mins</label>
                  </div>
                  <div className="container-box-2">
                    <label>Year: {m.year}</label>
                    <label>Director: {m.director}</label>
                    <label>Genre: {m.genre}</label>
                    <label className="descriptionLabel">Description: {m.description}</label>
                  </div>
                </div>

                {/* ✅ ACTION ТОЛЬКО ДЛЯ АДМИНА */}
                {isAdmin && (
                  <div className="movie-action-container">
                    <label className="actionLabel">Action</label>
                    <div className="action-fa-container">
                      <i
                        id="fa-trash"
                        className="fa fa-trash"
                        onClick={() => alertAreYouSureDelete(m.id)}
                        aria-hidden="true"
                      />
                      <i
                        id="fa-pencil"
                        className="fa fa-pencil"
                        onClick={() => handleShowEditMovieModal(m)}
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* CREATE MOVIE MODAL */}
      <Modal size="lg" className="modal" show={showModal} onHide={handleCloseCreateMovieModal}>
        <Modal.Header closeButton>
          <Modal.Title className="modal-title">Create new movie</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <CreateMovieModalComponent movie={movie} file={file} genres={genres} />
        </Modal.Body>
        <Modal.Footer>
          <button id="closeModalBtn" onClick={handleCloseCreateMovieModal}>
            Close
          </button>
          <button id="submitModalBtn" onClick={handleSubmit}>
            Submit
          </button>
        </Modal.Footer>
      </Modal>

      {/* EDIT MOVIE MODAL */}
      <Modal size="lg" className="modal" show={showEditModal} onHide={handleCloseEditMovieModal}>
        <Modal.Header closeButton>
          <Modal.Title className="modal-title">Edit movie</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <EditMovieModalComponent movie={movie} genres={genres} />
        </Modal.Body>
        <Modal.Footer>
          <button id="closeModalBtn" onClick={handleCloseEditMovieModal}>
            Close
          </button>
          <button id="submitModalBtn" onClick={handleSubmitEdit}>
            Submit
          </button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default ListMovieComponent;