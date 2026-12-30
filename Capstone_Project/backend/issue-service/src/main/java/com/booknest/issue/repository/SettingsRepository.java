package com.booknest.issue.repository;

import com.booknest.issue.entity.Settings;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SettingsRepository extends JpaRepository<Settings, Long> {}
