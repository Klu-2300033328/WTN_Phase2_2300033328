package com.wipro.lab.day05.service;

import com.wipro.lab.day05.exception.StudentNotFoundException;
import com.wipro.lab.day05.model.Student;
import com.wipro.lab.day05.repository.StudentRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class StudentServiceTest {

    @Mock
    private StudentRepository studentRepository;

    @InjectMocks
    private StudentService studentService;

    @Test
    void createStudent_savesAndReturnsStudent() {
        Student s = new Student(1L, "Ananya Reddy", "CSE", "ananya@campus.edu", 91.5);
        when(studentRepository.existsByEmailIgnoreCase("ananya@campus.edu")).thenReturn(false);
        when(studentRepository.save(s)).thenReturn(s);

        Student created = studentService.createStudent(s);

        assertNotNull(created);
        assertEquals("Ananya Reddy", created.getStudentName());
        assertEquals(91.5, created.getMarks());
        verify(studentRepository, times(1)).save(s);
    }

    @Test
    void getStudentById_returnsExistingStudent() {
        Student s = new Student(1L, "Rohan Sharma", "ECE", "rohan@campus.edu", 82.0);
        when(studentRepository.findById(1L)).thenReturn(Optional.of(s));

        Student found = studentService.getStudentById(1L);

        assertEquals("Rohan Sharma", found.getStudentName());
        verify(studentRepository).findById(1L);
    }

    @Test
    void getAllStudents_returnsList() {
        when(studentRepository.findAll()).thenReturn(List.of(
                new Student(1L, "Ananya", "CSE", "a@campus.edu", 90.0),
                new Student(2L, "Rohan", "ECE", "r@campus.edu", 80.0)
        ));

        List<Student> list = studentService.getAllStudents();

        assertEquals(2, list.size());
        verify(studentRepository).findAll();
    }

    @Test
    void getStudentById_whenMissing_throwsStudentNotFoundException() {
        when(studentRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(StudentNotFoundException.class, () -> studentService.getStudentById(99L));
        verify(studentRepository).findById(99L);
    }

    @Test
    void deleteStudent_whenExists_callsDeleteById() {
        when(studentRepository.existsById(1L)).thenReturn(true);

        studentService.deleteStudent(1L);

        verify(studentRepository, times(1)).deleteById(1L);
    }

    @Test
    void deleteStudent_whenMissing_throwsStudentNotFoundException() {
        when(studentRepository.existsById(77L)).thenReturn(false);

        assertThrows(StudentNotFoundException.class, () -> studentService.deleteStudent(77L));
        verify(studentRepository, never()).deleteById(anyLong());
    }
}
