package com.wipro.capstone.course.controller;

import com.wipro.capstone.course.model.Course;
import com.wipro.capstone.course.repository.CourseRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CourseControllerTest {
    @Mock CourseRepository repo;
    @InjectMocks CourseController controller;

    @Test
    void list_returnsAllCourses() {
        when(repo.findAll()).thenReturn(List.of(new Course("CS101", "Spring Boot", "CSE", 4, "Dr. Rao")));
        List<Course> res = controller.list(null);
        assertEquals(1, res.size());
        verify(repo).findAll();
    }
}
