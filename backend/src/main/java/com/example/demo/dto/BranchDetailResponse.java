package com.example.demo.dto;

import com.example.demo.entity.CareerDomain;
import com.example.demo.entity.Exam;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BranchDetailResponse {

    private Long id;
    private String code;
    private String name;
    private String degreeName;
    private String overview;
    private String coreSubjects;
    private String higherStudyOptions;
    private String relevantExamCodes;
    private List<CareerDomain> careers;
    private List<Exam> relevantExams;
}
