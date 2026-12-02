package com.careercompass.careercompass.repository;

import java.util.Optional;
import com.careercompass.careercompass.entity.StudentProfile;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StudentProfileRepository extends JpaRepository<StudentProfile, Long> {
    @EntityGraph(attributePaths = {"targetRole"})
    Optional<StudentProfile> findByUserId(Long userId);
}
