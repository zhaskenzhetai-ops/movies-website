package com.example.cinemacileback.controller;

import java.io.IOException;
import java.util.Base64;
import java.util.List;

import javax.servlet.http.HttpServletRequest;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestMethod;

import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import org.springframework.web.multipart.MultipartFile;

import com.example.cinemacileback.dto.MovieDTO;
import com.example.cinemacileback.model.Movie;
import com.example.cinemacileback.service.MovieService;
import com.google.gson.Gson;

@CrossOrigin("*")
@RestController
@RequestMapping(value = "api/movie")
public class MovieController {

    private static final Logger log = LoggerFactory.getLogger(MovieController.class);

    @Autowired
    MovieService movieService;

    @RequestMapping(
            value = "/createMovie",
            method = RequestMethod.POST,
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<String> createMovie(
            @RequestParam(value = "image", required = false) MultipartFile image,
            @RequestParam(value = "movie", required = false) String movieJson,
            HttpServletRequest request
    ) {
        try {
            // fallback если вдруг фронт не отправил movie как @RequestParam (но обычно отправляет)
            if (movieJson == null) {
                movieJson = request.getParameter("movie");
            }

            log.info("POST /api/movie/createMovie called. imagePresent={}, movieJsonPresent={}",
                    (image != null && !image.isEmpty()),
                    (movieJson != null && !movieJson.trim().isEmpty())
            );

            if (movieJson == null || movieJson.trim().isEmpty()) {
                log.warn("createMovie: missing 'movie' param in multipart form-data");
                return new ResponseEntity<>("invalid", HttpStatus.OK);
            }

            Gson g = new Gson();
            Movie movie = g.fromJson(movieJson, Movie.class);

            String validation = movieService.isValidInput(movie);
            if (!"valid".equals(validation)) {
                log.warn("createMovie: invalid input. name={}, year={}, duration={}",
                        movie.getName(), movie.getYear(), movie.getDuration()
                );
                return new ResponseEntity<>("invalid", HttpStatus.OK);
            }

            // картинка обязательна? в твоём UI обычно есть.
            // сделаем безопасно: если картинка пустая — сохраним без неё, чтобы не падало 500.
            if (image != null && !image.isEmpty()) {
                try {
                    movie.setImage(Base64.getEncoder().encodeToString(image.getBytes()));
                    movie.setImageName(image.getOriginalFilename());
                } catch (IOException e) {
                    log.error("createMovie: failed to read image bytes", e);
                    return new ResponseEntity<>("invalid", HttpStatus.OK);
                }
            } else {
                log.warn("createMovie: image not provided (image is null/empty). Saving without image.");
                movie.setImage(null);
                movie.setImageName(null);
            }

            movieService.save(movie);
            log.info("createMovie: saved movie successfully. name={}, year={}", movie.getName(), movie.getYear());

            return new ResponseEntity<>("valid", HttpStatus.OK);

        } catch (Exception e) {
            // чтобы не было 500 без объяснения в логах
            log.error("createMovie: unexpected error", e);
            return new ResponseEntity<>("invalid", HttpStatus.OK);
        }
    }

    @RequestMapping(
            value = "/updateMovie",
            method = RequestMethod.PUT,
            consumes = MediaType.APPLICATION_JSON_VALUE,
            produces = MediaType.APPLICATION_JSON_VALUE
    )
    public ResponseEntity<String> updateMovie(@RequestBody Movie movie) {
        log.info("PUT /api/movie/updateMovie called. id={}", movie.getId());
        String response = movieService.editMovie(movie);
        log.info("updateMovie result: id={}, response={}", movie.getId(), response);
        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    @RequestMapping(value = "/getAllMovies", method = RequestMethod.GET)
    public ResponseEntity<List<MovieDTO>> getAllMovies() {
        log.info("GET /api/movie/getAllMovies called");
        List<MovieDTO> moviesDTO = movieService.findAll();
        log.info("getAllMovies: returned {} movies", moviesDTO.size());
        return new ResponseEntity<>(moviesDTO, HttpStatus.OK);
    }

    @RequestMapping(value = "/deleteMovie/{id}", method = RequestMethod.DELETE)
    public ResponseEntity<String> deleteMovie(@PathVariable Long id) {
        log.info("DELETE /api/movie/deleteMovie/{} called", id);

        Movie movie = movieService.findOne(id);
        if (movie == null) {
            log.warn("deleteMovie: movie not found id={}", id);
            return new ResponseEntity<>("fail", HttpStatus.OK);
        }

        movieService.delete(movie);
        log.info("deleteMovie: deleted id={}", id);
        return new ResponseEntity<>("success", HttpStatus.OK);
    }
}