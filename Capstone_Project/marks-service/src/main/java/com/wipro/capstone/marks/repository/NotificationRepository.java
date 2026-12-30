package com.wipro.capstone.marks.repository;
import com.wipro.capstone.marks.model.StudentEventNotification;
import org.springframework.data.jpa.repository.JpaRepository;
public interface NotificationRepository extends JpaRepository<StudentEventNotification, Long> {}
