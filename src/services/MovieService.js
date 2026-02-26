import axios from "axios";

const API_URL = "http://localhost:8080";

const api = axios.create({
  baseURL: API_URL,
});

// автоматически добавляем токен ко всем запросам
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

class MovieService {

  createMovie(formData){
    return api.post("/api/movie/createMovie", formData);
  }

  getAllMovies(){
    return api.get("/api/movie/getAllMovies");
  }

  updateMovie(movie){
    return api.put("/api/movie/updateMovie", movie);
  }

  deleteMovie(movieId){
    return api.delete("/api/movie/deleteMovie/" + movieId);
  }
}

export default new MovieService();