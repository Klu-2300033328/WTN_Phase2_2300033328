package com.wipro.capstone.student.controller;

import com.wipro.capstone.student.kafka.StudentEventProducer;
import com.wipro.capstone.student.model.Student;
import com.wipro.capstone.student.repository.StudentRepository;
import com.wipro.capstone.student.service.CourseIntegrationService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class StudentControllerTest {
    @Mock StudentRepository repo;
    @Mock StudentEventProducer producer;
    @Mock CourseIntegrationService courseIntegration;
    @InjectMocks StudentController controller;

    @Test
    void create_savesStudentAndPublishesKafkaEvent() {
        Student s = new Student("Ananya", "CSE", "ananya@campus.edu", 91.5);
        when(repo.existsByEmailIgnoreCase("ananya@campus.edu")).thenReturn(false);
        when(repo.save(s)).thenReturn(s);

        var resp = controller.create(s);

        assertEquals(201, resp.getStatusCode().value());
        verify(producer, times(1)).publishStudentRegistered(s);
    }
}
