package com.pcarchu.platepay.account.repository;

import com.pcarchu.platepay.account.domain.Account;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;


public interface AccountRepository extends JpaRepository<Account, Long> {
    List<Account> findAllByMember_MemberUid(Long memberId);
    Optional<Account> findByAccountUidAndMember_MemberUid(Long accountId, Long memberUid);
    Optional<Account> findByMember_MemberUidAndAccountNo(Long memberId, String accountNo);
    int countByMember_MemberUid(Long memberUid);
}
