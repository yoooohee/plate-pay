package com.pcarchu.platepay.account.service;

import com.pcarchu.platepay.account.domain.Account;
import com.pcarchu.platepay.account.dto.AccountResponseDto;
import com.pcarchu.platepay.account.repository.AccountRepository;
import com.pcarchu.platepay.member.domain.entity.Member;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;


@Slf4j
@Service
@RequiredArgsConstructor
public class AccountServiceImpl implements AccountService {

    private final AccountRepository accountRepository;

    /**
     * 로그인한 사용자의 계좌 목록 조회
     */
    public List<AccountResponseDto.AccountInfo> getAccounts(Member loginMember) {
        // memberUid 기준으로 계좌 목록 조회
        // 여러 계좌일 수 있으니 findByMember_MemberUid → findAllByMember_MemberUid로 바꾸는 게 더 맞음
        List<Account> accounts = accountRepository.findAllByMember_MemberUid(loginMember.getMemberUid());

        return accounts.stream()
                .map(account -> AccountResponseDto.AccountInfo.builder()
                        .accountId(account.getAccountUid())
                        .bankName(account.getBank().getBankName())
                        .accountName(account.getAccountName())
                        .accountNo(account.getAccountNo())
                        .isMain(account.getIsMain())
                        .build())
                .collect(Collectors.toList());
    }

    /**
     * 주 계좌 변경
     */
    @Transactional
    public void setMainAccount(Member loginMember, Long accountId) {
        Long memberUid = loginMember.getMemberUid();

        List<Account> accounts = accountRepository.findAllByMember_MemberUid(memberUid);

        accounts.forEach(acc -> {
            if (acc.getIsMain()) {
                acc.toggleIsMain(false);
            }
        });

        Account targetAccount = accountRepository.findByAccountUidAndMember_MemberUid(accountId, memberUid)
                .orElseThrow(() -> new IllegalArgumentException("해당 계좌가 존재하지 않거나 본인 계좌가 아닙니다."));

        targetAccount.toggleIsMain(true);

    }

    /**
     * 주 계좌 삭제
     */
    @Transactional
    public void deleteAccount(Member loginMember, Long accountId) {
        Long memberUid = loginMember.getMemberUid();

        Account account = accountRepository.findByAccountUidAndMember_MemberUid(accountId, memberUid)
                .orElseThrow(() -> new IllegalArgumentException("해당 계좌가 존재하지 않거나 본인 계좌가 아닙니다."));

        accountRepository.delete(account);
    }

    /**
     * 계좌 이름 변경
     */
    @Transactional
    public void setAccountName(Member loginMember, Long accountId, String newName) {
        Long memberUid = loginMember.getMemberUid();

        Account targetAccount = accountRepository.findByAccountUidAndMember_MemberUid(accountId, memberUid)
                .orElseThrow(() -> new IllegalArgumentException("해당 계좌가 존재하지 않거나 본인 계좌가 아닙니다."));

        targetAccount.changeName(newName);

    }
}