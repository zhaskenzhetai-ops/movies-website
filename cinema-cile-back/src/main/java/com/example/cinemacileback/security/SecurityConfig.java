package com.example.cinemacileback.security;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.BeanIds;
import org.springframework.security.config.annotation.authentication.builders.AuthenticationManagerBuilder;
import org.springframework.security.config.annotation.method.configuration.EnableGlobalMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configuration.WebSecurityConfigurerAdapter;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

import com.example.cinemacileback.service.CustomUserDetailService;

@Configuration
@EnableWebSecurity
@EnableGlobalMethodSecurity(prePostEnabled = true)
public class SecurityConfig extends WebSecurityConfigurerAdapter {

    @Autowired
    private JwtFilter jwtFilter;

    @Autowired
    private CustomUserDetailService customUserDetailService;

    @Override
    protected void configure(AuthenticationManagerBuilder auth) throws Exception {
        auth.userDetailsService(customUserDetailService)
                .passwordEncoder(passwordEncoder());
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean(name = BeanIds.AUTHENTICATION_MANAGER)
    @Override
    public AuthenticationManager authenticationManagerBean() throws Exception {
        return super.authenticationManagerBean();
    }

    @Override
    protected void configure(HttpSecurity http) throws Exception {

        http.cors().disable();
        http.csrf().disable();

        http.authorizeRequests()

                // ✅ публичные (без логина)
                .antMatchers("/api/login", "/api/user/registration", "/api/welcomeTestIgnore").permitAll()
                .antMatchers(HttpMethod.OPTIONS, "/**").permitAll()

                // ✅ MOVIES: читать могут USER и ADMIN (но только залогиненные)
                .antMatchers(HttpMethod.GET, "/api/movie/getAllMovies").authenticated()

                // ✅ MOVIES: менять может только ADMIN
                .antMatchers(HttpMethod.POST, "/api/movie/createMovie").hasAuthority("ADMIN")
                .antMatchers(HttpMethod.PUT, "/api/movie/updateMovie").hasAuthority("ADMIN")
                .antMatchers(HttpMethod.DELETE, "/api/movie/deleteMovie/**").hasAuthority("ADMIN")

                // ✅ USERS: список пользователей только ADMIN
                .antMatchers(HttpMethod.GET, "/api/user/getAllUsers").hasAuthority("ADMIN")

                // ✅ всё остальное — просто залогиниться
                .anyRequest().authenticated()

                .and()
                .sessionManagement().sessionCreationPolicy(SessionCreationPolicy.STATELESS);

        http.addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);
    }
}