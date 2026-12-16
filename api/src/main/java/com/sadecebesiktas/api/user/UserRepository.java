package com.sadecebesiktas.api.user;

import java.util.Collection;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCase(String email);

    boolean existsBySuperUserTrue();

    boolean existsByGroupsId(Long groupId);

    // text has to be folded by SearchText first, an empty one matches everybody
    @Query("""
            select u from User u
            where u.role in :roles and u.searchText like concat('%', :text, '%')
            order by u.createdAt desc, u.id desc
            """)
    Page<User> search(@Param("roles") Collection<Role> roles, @Param("text") String text, Pageable pageable);
}
