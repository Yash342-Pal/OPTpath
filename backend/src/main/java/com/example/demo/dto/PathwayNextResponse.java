package com.example.demo.dto;

import com.example.demo.entity.Branch;
import com.example.demo.entity.CareerDomain;
import com.example.demo.entity.Exam;
import com.example.demo.entity.PathwayEdge;
import com.example.demo.entity.PathwayNode;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PathwayNextResponse {

    private PathwayNode currentNode;
    private List<PathwayEdge> edges;
    private List<PathwayNode> nextNodes;
    private Branch linkedBranch;
    private CareerDomain linkedCareer;
    private Exam linkedExam;
}
