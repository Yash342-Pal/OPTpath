package com.example.demo.repository;

import com.example.demo.entity.UserBookmark;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserBookmarkRepository extends JpaRepository<UserBookmark, Long> {

    List<UserBookmark> findByUserIdOrderByCreatedAtDesc(Long userId);

    List<UserBookmark> findByUserIdAndItemTypeOrderByCreatedAtDesc(Long userId, String itemType);

    Optional<UserBookmark> findByUserIdAndItemTypeAndItemId(Long userId, String itemType, Long itemId);

    long countByUserId(Long userId);
}
