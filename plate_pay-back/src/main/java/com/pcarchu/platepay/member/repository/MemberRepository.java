package com.pcarchu.platepay.member.infrastructure;

import com.pcarchu.platepay.member.domain.Member;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface MemberRepositoryJpa extends JpaRepository<Member, Long> {
    Optional<Member> findByEmail(String email);
}
