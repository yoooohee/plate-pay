package com.pcarchu.platepay.account.infrastructure;

import com.pcarchu.platepay.account.domain.entity.Account;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AccountRepositoryJpa extends JpaRepository<Account, Long> {
    List<Account> findAllByMember_MemberUid(Long memberId);
    Optional<Account> findByAccountUidAndMember_MemberUid(Long accountId, Long memberId);
    Optional<Account> findByMember_MemberUidAndAccountNo(Long memberId, String accountNo);
    int countByMember_MemberUid(Long memberId);
    Optional<Account> findByMember_MemberUidAndIsMainTrue(Long memberId);
}
