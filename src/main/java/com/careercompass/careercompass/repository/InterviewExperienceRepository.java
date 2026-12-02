package com.careercompass.careercompass.repository;

import java.util.List;
import com.careercompass.careercompass.entity.InterviewExperience;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InterviewExperienceRepository extends JpaRepository<InterviewExperience, Long> {
    @Override
    @EntityGraph(attributePaths = {"company", "user"})
    List<InterviewExperience> findAll();

    @EntityGraph(attributePaths = {"company", "user"})
    List<InterviewExperience> findByCompanyId(Long companyId);

    List<InterviewExperience> findByUserId(Long userId);
}
