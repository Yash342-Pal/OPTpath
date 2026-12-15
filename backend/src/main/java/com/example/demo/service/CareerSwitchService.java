package com.example.demo.service;

import com.example.demo.dto.CareerSwitchOptionResponse;
import com.example.demo.entity.CareerDomain;
import com.example.demo.entity.CareerSwitch;
import com.example.demo.entity.Roadmap;
import com.example.demo.repository.CareerDomainRepository;
import com.example.demo.repository.CareerSwitchRepository;
import com.example.demo.repository.RoadmapRepository;
import java.util.List;
import java.util.Locale;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class CareerSwitchService {

    private final CareerSwitchRepository careerSwitchRepository;
    private final CareerDomainRepository careerDomainRepository;
    private final RoadmapRepository roadmapRepository;

    @Transactional(readOnly = true)
    public List<CareerSwitchOptionResponse> getSwitchOptions(String fromProfession) {
        List<CareerSwitch> switches = careerSwitchRepository.findAll();
        if (fromProfession != null && !fromProfession.isBlank()) {
            String query = fromProfession.trim().toLowerCase(Locale.ROOT);
            switches = switches.stream()
                    .filter(s -> containsIgnoreCase(s.getFromProfession(), query)
                            || containsIgnoreCase(s.getFromBackground(), query))
                    .toList();
        }

        return switches.stream()
                .map(this::toResponse)
                .toList();
    }

    private CareerSwitchOptionResponse toResponse(CareerSwitch cs) {
        CareerDomain targetCareer = careerDomainRepository.findById(cs.getToCareerId()).orElse(null);
        Long roadmapId = roadmapRepository.findByCareerId(cs.getToCareerId())
                .map(Roadmap::getId)
                .orElse(null);

        return CareerSwitchOptionResponse.builder()
                .id(cs.getId())
                .fromProfession(cs.getFromProfession())
                .fromBackground(cs.getFromBackground())
                .toCareerId(cs.getToCareerId())
                .toCareerTitle(cs.getToCareerTitle())
                .transferableSkills(cs.getTransferableSkills())
                .skillsToAcquire(cs.getSkillsToAcquire())
                .transitionStrategy(cs.getTransitionStrategy())
                .estimatedDuration(cs.getEstimatedDuration())
                .roadmapId(roadmapId)
                .targetCareer(targetCareer)
                .build();
    }

    private boolean containsIgnoreCase(String value, String lowerQuery) {
        return value != null && value.toLowerCase(Locale.ROOT).contains(lowerQuery);
    }
}
