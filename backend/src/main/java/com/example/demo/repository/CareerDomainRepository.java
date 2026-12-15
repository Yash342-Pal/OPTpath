package com.example.demo.repository;

import com.example.demo.entity.CareerDomain;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CareerDomainRepository extends JpaRepository<CareerDomain, Long> {

    Optional<CareerDomain> findByCode(String code);

    Optional<CareerDomain> findByCodeIgnoreCase(String code);

    List<CareerDomain> findByBranchCode(String branchCode);

    List<CareerDomain> findByBranchCodeIgnoreCase(String branchCode);

    List<CareerDomain> findByCategory(String category);

    List<CareerDomain> findByCategoryIgnoreCase(String category);

    List<CareerDomain> findByEligibleLevelTagsContainingIgnoreCase(String levelTag);

    List<CareerDomain> findByIdIn(List<Long> ids);
}
