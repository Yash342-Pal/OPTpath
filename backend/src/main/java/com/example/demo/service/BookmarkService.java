package com.example.demo.service;

import com.example.demo.dto.BookmarkRequest;
import com.example.demo.dto.BookmarkResponse;
import com.example.demo.entity.AppUser;
import com.example.demo.entity.CareerDomain;
import com.example.demo.entity.College;
import com.example.demo.entity.Exam;
import com.example.demo.entity.SideIncomeOption;
import com.example.demo.entity.UserBookmark;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.CareerDomainRepository;
import com.example.demo.repository.CollegeRepository;
import com.example.demo.repository.ExamRepository;
import com.example.demo.repository.SideIncomeOptionRepository;
import com.example.demo.repository.UserBookmarkRepository;
import java.util.List;
import java.util.Locale;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Manages user bookmarks across careers, exams, colleges, and side-income options.
 */
@Service
@RequiredArgsConstructor
public class BookmarkService {

    private final UserBookmarkRepository userBookmarkRepository;
    private final ProfileService profileService;
    private final CareerDomainRepository careerDomainRepository;
    private final ExamRepository examRepository;
    private final CollegeRepository collegeRepository;
    private final SideIncomeOptionRepository sideIncomeOptionRepository;

    @Transactional(readOnly = true)
    public List<BookmarkResponse> getBookmarks(String email, String itemType) {
        AppUser user = profileService.findUserByEmail(email);
        List<UserBookmark> bookmarks = (itemType != null && !itemType.isBlank())
                ? userBookmarkRepository.findByUserIdAndItemTypeOrderByCreatedAtDesc(user.getId(), normalizeType(itemType))
                : userBookmarkRepository.findByUserIdOrderByCreatedAtDesc(user.getId());

        return bookmarks.stream().map(this::toResponse).toList();
    }

    @Transactional
    public BookmarkResponse addBookmark(String email, BookmarkRequest request) {
        AppUser user = profileService.findUserByEmail(email);
        String type = normalizeType(request.getItemType());
        Long itemId = request.getItemId();
        verifyTargetExists(type, itemId);

        UserBookmark bookmark = userBookmarkRepository
                .findByUserIdAndItemTypeAndItemId(user.getId(), type, itemId)
                .orElseGet(() -> userBookmarkRepository.save(UserBookmark.builder()
                        .userId(user.getId())
                        .itemType(type)
                        .itemId(itemId)
                        .build()));

        return toResponse(bookmark);
    }

    @Transactional
    public void removeBookmark(String email, String itemType, Long itemId) {
        AppUser user = profileService.findUserByEmail(email);
        String type = normalizeType(itemType);
        UserBookmark bookmark = userBookmarkRepository
                .findByUserIdAndItemTypeAndItemId(user.getId(), type, itemId)
                .orElseThrow(() -> new ResourceNotFoundException("Bookmark not found for " + type + " id " + itemId));
        userBookmarkRepository.delete(bookmark);
    }

    private String normalizeType(String rawType) {
        if (rawType == null || rawType.isBlank()) {
            throw new IllegalArgumentException("itemType is required");
        }
        String normalized = rawType.trim().toUpperCase(Locale.ROOT);
        if (!List.of("CAREER", "EXAM", "COLLEGE", "SIDE_INCOME").contains(normalized)) {
            throw new IllegalArgumentException("Unsupported bookmark itemType: " + rawType
                    + ". Allowed: CAREER, EXAM, COLLEGE, SIDE_INCOME");
        }
        return normalized;
    }

    private void verifyTargetExists(String type, Long itemId) {
        boolean exists = switch (type) {
            case "CAREER" -> careerDomainRepository.existsById(itemId);
            case "EXAM" -> examRepository.existsById(itemId);
            case "COLLEGE" -> collegeRepository.existsById(itemId);
            case "SIDE_INCOME" -> sideIncomeOptionRepository.existsById(itemId);
            default -> false;
        };
        if (!exists) {
            throw new ResourceNotFoundException(type + " not found with id: " + itemId);
        }
    }

    private BookmarkResponse toResponse(UserBookmark bookmark) {
        String title = bookmark.getItemType() + " #" + bookmark.getItemId();
        String subtitle = null;

        switch (bookmark.getItemType()) {
            case "CAREER" -> {
                CareerDomain c = careerDomainRepository.findById(bookmark.getItemId()).orElse(null);
                if (c != null) {
                    title = c.getTitle();
                    subtitle = c.getBranchCode() + " - " + c.getAverageSalaryRange();
                }
            }
            case "EXAM" -> {
                Exam e = examRepository.findById(bookmark.getItemId()).orElse(null);
                if (e != null) {
                    title = e.getName();
                    subtitle = e.getCategory();
                }
            }
            case "COLLEGE" -> {
                College col = collegeRepository.findById(bookmark.getItemId()).orElse(null);
                if (col != null) {
                    title = col.getName();
                    subtitle = col.getLocation();
                }
            }
            case "SIDE_INCOME" -> {
                SideIncomeOption s = sideIncomeOptionRepository.findById(bookmark.getItemId()).orElse(null);
                if (s != null) {
                    title = s.getTitle();
                    subtitle = s.getEstimatedMonthlyIncome();
                }
            }
            default -> {
            }
        }

        return BookmarkResponse.builder()
                .id(bookmark.getId())
                .itemType(bookmark.getItemType())
                .itemId(bookmark.getItemId())
                .title(title)
                .subtitle(subtitle)
                .createdAt(bookmark.getCreatedAt())
                .build();
    }
}
