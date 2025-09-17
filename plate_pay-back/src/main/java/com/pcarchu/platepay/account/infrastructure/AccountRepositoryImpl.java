package com.pcarchu.platepay.account.infrastructure;

import com.pcarchu.platepay.account.domain.entity.Account;
import com.pcarchu.platepay.account.domain.repository.AccountRepository;
import com.pcarchu.platepay.account.dto.AccountResponseDto;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
@RequiredArgsConstructor
public class AccountRepositoryImpl implements AccountRepository {

    private final AccountRepositoryJpa accountRepositoryJpa;
    private final AccountRepositoryQuerydsl accountRepositoryQuerydsl;

    @Override
    public List<Account> findAllByMember_MemberUid(Long memberId) {
        return accountRepositoryJpa.findAllByMember_MemberUid(memberId);
    }

    @Override
    public Optional<Account> findByAccountUidAndMember_MemberUid(Long accountId, Long memberId) {
        return accountRepositoryJpa.findByAccountUidAndMember_MemberUid(accountId, memberId);
    }

    public Optional<Account> findByMember_MemberUidAndAccountNo(Long memberId, String accountNo) {
        return accountRepositoryJpa.findByMember_MemberUidAndAccountNo(memberId, accountNo);
    }

    public int countByMember_MemberUid(Long memberId) {
        return accountRepositoryJpa.countByMember_MemberUid(memberId);
    }

    public void save(Account account) {
        accountRepositoryJpa.save(account);
    }

    public void delete(Account account) {
        accountRepositoryJpa.delete(account);
    }


    public Optional<Account> findByMember_MemberUidAndIsMainTrue(Long memberId) {
        return accountRepositoryJpa.findByMember_MemberUidAndIsMainTrue(memberId);
    }

    @Override
    public List<AccountResponseDto.StoreTypeUsage> getTotalCostByStoreType(Long accountId) {
        return accountRepositoryQuerydsl.getTotalCostByStoreType(accountId);
    }

    @Override
    public boolean existsById(Long id) {
        return accountRepositoryJpa.existsById(id);
    }

}
