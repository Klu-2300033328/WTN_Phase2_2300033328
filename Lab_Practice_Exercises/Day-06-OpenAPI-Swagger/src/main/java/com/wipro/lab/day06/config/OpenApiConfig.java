package com.wipro.lab.day06.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {
    @Bean
    public OpenAPI studentManagementOpenAPI() {
        return new OpenAPI().info(new Info()
                .title("Student Management REST API")
                .description("OpenAPI 3.0 documentation for Student CRUD operations (GET, POST, PUT, DELETE).")
                .version("1.0.0")
                .contact(new Contact().name("Wipro TalentNext Lab").email("admin@campus.edu")));
    }
}
