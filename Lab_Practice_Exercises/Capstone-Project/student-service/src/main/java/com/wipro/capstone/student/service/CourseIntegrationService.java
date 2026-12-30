package com.wipro.capstone.student.service;

import com.wipro.capstone.student.client.CourseClient;
import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Service
public class CourseIntegrationService {
    private static final Logger log = LoggerFactory.getLogger(CourseIntegrationService.class);
    private final CourseClient courseClient;

    public CourseIntegrationService(CourseClient courseClient) { this.courseClient = courseClient; }

    @CircuitBreaker(name = "courseService", fallbackMethod = "fallbackCourses")
    public List<Map<String, Object>> fetchCourses() {
        return courseClient.getAllCourses();
    }

    public List<Map<String, Object>> fallbackCourses(Throwable ex) {
        log.warn("[Resilience4J Fallback] Course Service unavailable: {}", ex.getMessage());
        return List.of(Map.of(
                "code", "FALLBACK",
                "title", "Course Service temporarily unavailable (Circuit Breaker Fallback)",
                "department", "SYSTEM",
                "credits", 0
        ));
    }
}
