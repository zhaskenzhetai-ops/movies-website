package com.example.cinemacileback.serviceImpl;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.cinemacileback.dto.MovieDTO;
import com.example.cinemacileback.model.Movie;
import com.example.cinemacileback.repository.MovieRepository;
import com.example.cinemacileback.service.MovieService;

@Service
public class MovieServiceImpl implements MovieService {

    private static final Logger log = LoggerFactory.getLogger(MovieServiceImpl.class);

    @Autowired
    MovieRepository movieRepository;

    @Override
    public Movie save(Movie movie) {
        log.info("Saving movie. name={}, year={}, hasImage={}", movie.getName(), movie.getYear(), movie.getImage() != null);
        return movieRepository.save(movie);
    }

    @Override
    public List<MovieDTO> findAll() {
        List<Movie> allMovieList = movieRepository.findAll();
        List<MovieDTO> allMovieDTOList = new ArrayList<>();

        for (Movie movie : allMovieList) {
            allMovieDTOList.add(new MovieDTO(movie));
        }

        log.info("findAll movies: {}", allMovieDTOList.size());
        return allMovieDTOList;
    }

    @Override
    public String isValidInput(Movie movie) {
        if (movie.getYear() < 1
                || movie.getDuration() < 0
                || movie.getName() == null || movie.getName().trim().isEmpty()
                || movie.getActors() == null || movie.getActors().trim().isEmpty()
                || movie.getDescription() == null || movie.getDescription().trim().isEmpty()
                || movie.getGenre() == null || movie.getGenre().trim().isEmpty()
                || movie.getDirector() == null || movie.getDirector().trim().isEmpty()
                || movie.getDistributor() == null || movie.getDistributor().trim().isEmpty()) {
            return "invalid";
        }
        return "valid";
    }

    @Override
    public String editMovie(Movie movie) {
        if (movie.getId() == null) {
            log.warn("editMovie: id is null");
            return "invalid";
        }

        Optional<Movie> opt = movieRepository.findById(movie.getId());
        if (!opt.isPresent()) {
            log.warn("editMovie: movie not found id={}", movie.getId());
            return "invalid";
        }

        if ("invalid".equals(isValidInput(movie))) {
            log.warn("editMovie: invalid input id={}, name={}", movie.getId(), movie.getName());
            return "invalid";
        }

        Movie m = opt.get();
        m.setActors(movie.getActors());
        m.setDescription(movie.getDescription());
        m.setName(movie.getName());
        m.setDirector(movie.getDirector());
        m.setDistributor(movie.getDistributor());
        m.setDuration(movie.getDuration());
        m.setYear(movie.getYear());
        m.setGenre(movie.getGenre());

        // картинки здесь не трогаем — как у тебя и было
        movieRepository.save(m);

        log.info("editMovie: updated successfully id={}", movie.getId());
        return "success";
    }

    @Override
    public Movie delete(Movie movie) {
        if (movie == null) {
            throw new IllegalArgumentException("Attempt to delete non-existing movie.");
        }
        log.info("delete movie id={}, name={}", movie.getId(), movie.getName());
        movieRepository.delete(movie);
        return movie;
    }

    @Override
    public Movie findOne(Long id) {
        if (id == null) return null;
        Optional<Movie> opt = movieRepository.findById(id);
        return opt.orElse(null);
    }
}
