package com.example.demo.service;

import com.example.demo.dto.CareerFitResponse;
import com.example.demo.dto.ProfileResponse;
import com.example.demo.dto.RoadmapProgressResponse;
import com.example.demo.dto.SummaryReportResponse;
import com.example.demo.entity.AppUser;
import com.example.demo.entity.CareerDomain;
import com.example.demo.entity.Exam;
import com.example.demo.entity.SideIncomeOption;
import com.example.demo.entity.UserProfile;
import com.example.demo.repository.CareerDomainRepository;
import com.example.demo.repository.UserBookmarkRepository;
import java.util.Comparator;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Aggregates profile, career fit, roadmap progress, eligible exams, bookmarks, and side-income options.
 */
@Service
@RequiredArgsConstructor
public class SummaryReportService {

    private final ProfileService profileService;
    private final CareerDomainRepository careerDomainRepository;
    private final CareerService careerService;
    private final RoadmapService roadmapService;
    private final ExamService examService;
    private final SideIncomeService sideIncomeService;
    private final UserBookmarkRepository userBookmarkRepository;

    @Transactional(readOnly = true)
    public SummaryReportResponse generateSummaryReport(String email) {
        AppUser user = profileService.findUserByEmail(email);
        UserProfile profile = profileService.findProfileByEmail(email);
        ProfileResponse profileResponse = profileService.toProfileResponse(user, profile);

        List<CareerDomain> allCareers = careerDomainRepository.findAll();
        List<CareerFitResponse> topMatches = allCareers.stream()
                .map(c -> careerService.buildCareerFit(c, profile.getSkills()))
                .sorted(Comparator.comparingInt(CareerFitResponse::getMatchPercentage).reversed())
                .limit(5)
                .toList();

        List<RoadmapProgressResponse> roadmapProgress = roadmapService.getAllUserProgress(user.getId());
        List<Exam> eligibleExams = examService.getEligibleExams(email);
        List<SideIncomeOption> sideIncomes = sideIncomeService.getRecommendedForProfile(profile);
        long bookmarkCount = userBookmarkRepository.countByUserId(user.getId());

        return SummaryReportResponse.builder()
                .profile(profileResponse)
                .topCareerMatches(topMatches)
                .roadmapProgress(roadmapProgress)
                .eligibleExams(eligibleExams)
                .recommendedSideIncomes(sideIncomes)
                .totalBookmarks(bookmarkCount)
                .build();
    }
}
