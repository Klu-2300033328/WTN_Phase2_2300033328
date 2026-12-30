package com.wipro.lab.day05.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.wipro.lab.day05.exception.StudentNotFoundException;
import com.wipro.lab.day05.model.Student;
import com.wipro.lab.day05.service.StudentService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(StudentController.class)
class StudentControllerIntegrationTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;
    @MockBean private StudentService studentService;

    @Test
    void getAllStudents_returns200JsonArray() throws Exception {
        when(studentService.getAllStudents()).thenReturn(List.of(
                new Student(1L, "Ananya", "CSE", "ananya@campus.edu", 91.5)
        ));

        mockMvc.perform(get("/students"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].studentName").value("Ananya"))
                .andExpect(jsonPath("$[0].department").value("CSE"));
    }

    @Test
    void getStudentById_notFound_returns404() throws Exception {
        when(studentService.getStudentById(99L)).thenThrow(new StudentNotFoundException("Student not found: 99"));

        mockMvc.perform(get("/students/99"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Student not found: 99"));
    }

    @Test
    void createStudent_returns201Created() throws Exception {
        Student input = new Student(null, "Meera", "ECE", "meera@campus.edu", 88.0);
        Student saved = new Student(2L, "Meera", "ECE", "meera@campus.edu", 88.0);
        when(studentService.createStudent(any(Student.class))).thenReturn(saved);

        mockMvc.perform(post("/students")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(input)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.studentId").value(2));
    }

    @Test
    void updateStudent_returns200() throws Exception {
        Student updated = new Student(1L, "Ananya R", "CSE", "ananya@campus.edu", 95.0);
        when(studentService.updateStudent(eq(1L), any(Student.class))).thenReturn(updated);

        mockMvc.perform(put("/students/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updated)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.marks").value(95.0));
    }

    @Test
    void deleteStudent_returns204() throws Exception {
        doNothing().when(studentService).deleteStudent(1L);

        mockMvc.perform(delete("/students/1"))
                .andExpect(status().isNoContent());
    }
}
