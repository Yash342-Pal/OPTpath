package com.example.demo.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import java.time.LocalDateTime;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Tracks individual roadmap steps completed by an authenticated user.
 */
@Entity
@Table(
    name = "roadmap_step_progress",
    uniqueConstraints = @UniqueConstraint(columnNames = {"user_id", "roadmap_id", "step_id"})
)
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RoadmapStepProgress {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "roadmap_id", nullable = false)
    private Long roadmapId;

    @Column(name = "career_id", nullable = false)
    private Long careerId;

    @Column(name = "step_id", nullable = false)
    private Long stepId;

    private LocalDateTime completedAt;

    @PrePersist
    protected void onCreate() {
        if (this.completedAt == null) {
            this.completedAt = LocalDateTime.now();
        }
    }
}
