package com.pcarchu.platepay.account.service;

import com.pcarchu.platepay.account.domain.Account;
import com.pcarchu.platepay.account.dto.AccountResponseDto;
import com.pcarchu.platepay.member.domain.entity.Member;

import java.util.List;

public interface AccountService {

    List<AccountResponseDto.AccountInfo> getAccounts(Member loginMember);
    void setMainAccount(Member loginMember, Long accountId);
    void deleteAccount(Member loginMember, Long accountId);
    void setAccountName(Member loginMember, Long accountId, String newName);
}
