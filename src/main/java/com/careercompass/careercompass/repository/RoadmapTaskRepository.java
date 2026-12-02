package com.careercompass.careercompass.repository;

import java.util.List;
import com.careercompass.careercompass.entity.RoadmapTask;
import com.careercompass.careercompass.entity.RoadmapTaskStatus;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RoadmapTaskRepository extends JpaRepository<RoadmapTask, Long> {
    @EntityGraph(attributePaths = {"skill", "skill.parentSkill"})
    List<RoadmapTask> findByRoadmapId(Long roadmapId);
    List<RoadmapTask> findByRoadmapIdAndStatus(Long roadmapId, RoadmapTaskStatus status);
}
