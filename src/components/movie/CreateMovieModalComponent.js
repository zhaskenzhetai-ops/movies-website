import React from "react";
import { Form } from "react-bootstrap";
import "./CreateMovieModalComponent.css";

const CreateMovieModalComponent = (props) => {
  const { movie, file, genres } = props;

  const onChooseFile = (e) => {
    const selected = e.target.files[0];
    file.setSelectedFile(selected);
  };

  return (
    <div>
      <div className="container-add-movie">
        <form className="movie-form" onSubmit={(e) => e.preventDefault()}>

          <div className="box-1">
            <div className="form-group mb-2">
              <label className="form-label">Name:</label>
              <input
                type="text"
                placeholder="Insert name"
                className="form-control"
                value={movie.name || ""}
                onChange={(e) => movie.setName(e.target.value)}
              />
            </div>

            <div className="form-group mb-2">
              <label className="form-label">Director:</label>
              <input
                type="text"
                placeholder="Insert director"
                className="form-control"
                value={movie.director || ""}
                onChange={(e) => movie.setDirector(e.target.value)}
              />
            </div>

            <div className="form-group mb-2">
              <label className="form-label">Actors:</label>
              <input
                type="text"
                placeholder="Insert actors"
                className="form-control"
                value={movie.actors || ""}
                onChange={(e) => movie.setActors(e.target.value)}
              />
            </div>

            <div className="form-group mb-2">
              <label className="form-label">Description:</label>
              <textarea
                rows="5"
                placeholder="Insert description"
                className="form-control"
                value={movie.description || ""}
                onChange={(e) => movie.setDescription(e.target.value)}
              />
            </div>
          </div>

          <div className="box-2">
            <div className="form-group mb-2">
              <label className="form-label">Distributor:</label>
              <input
                type="text"
                placeholder="Insert distributor"
                className="form-control"
                value={movie.distributor || ""}
                onChange={(e) => movie.setDistributor(e.target.value)}
              />
            </div>

            <div className="form-group mb-2">
              <label className="form-label">Year:</label>
              <input
                type="number"
                placeholder="Insert year"
                className="form-control"
                value={movie.year || ""}
                onChange={(e) => movie.setYear(Number(e.target.value))}
              />
            </div>

            <div className="form-group mb-2">
              <label className="form-label">Duration (minutes):</label>
              <input
                type="number"
                placeholder="Insert duration"
                className="form-control"
                value={movie.duration || ""}
                onChange={(e) => movie.setDuration(Number(e.target.value))}
              />
            </div>

            <div className="form-group mb-2">
              <label className="form-label">Genre:</label>
              <Form.Select
                className="form-control"
                value={movie.genre}
                onChange={(e) => movie.setGenre(e.target.value)}
              >
                {genres.map((genre) => (
                  <option key={genre} value={genre}>
                    {genre}
                  </option>
                ))}
              </Form.Select>
            </div>

            <div className="form-group mb-2">
              <label className="form-label">Upload image:</label>
              <input
                type="file"
                className="form-control"
                onChange={onChooseFile}
              />
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateMovieModalComponent;