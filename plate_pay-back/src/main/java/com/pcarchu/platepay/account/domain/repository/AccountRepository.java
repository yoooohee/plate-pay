package com.pcarchu.platepay.account.domain.repository;

import com.pcarchu.platepay.account.domain.entity.Account;
import com.pcarchu.platepay.account.dto.AccountResponseDto;

import java.util.List;
import java.util.Optional;


public interface AccountRepository {
    List<Account> findAllByMember_MemberUid(Long memberId);
    Optional<Account> findByAccountUidAndMember_MemberUid(Long accountId, Long memberId);
    Optional<Account> findByMember_MemberUidAndAccountNo(Long memberId, String accountNo);
    int countByMember_MemberUid(Long memberId);
    void save(Account account);
    void delete(Account account);
    Optional<Account> findByMember_MemberUidAndIsMainTrue(Long memberId);
    List<AccountResponseDto.StoreTypeUsage> getTotalCostByStoreType(Long accountId);
    boolean existsById(Long id);

}
