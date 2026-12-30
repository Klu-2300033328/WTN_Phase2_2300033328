package com.wipro.capstone.marks.repository;
import com.wipro.capstone.marks.model.MarkRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface MarkRepository extends JpaRepository<MarkRecord, Long> {
    List<MarkRecord> findByStudentId(Long studentId);
    List<MarkRecord> findByCourseCodeIgnoreCase(String courseCode);
}
