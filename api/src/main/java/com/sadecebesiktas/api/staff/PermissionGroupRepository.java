package com.sadecebesiktas.api.staff;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface PermissionGroupRepository extends JpaRepository<PermissionGroup, Long> {

    List<PermissionGroup> findAllByOrderByNameAsc();

    boolean existsByNameIgnoreCase(String name);
}
