package com.pcarchu.platepay.member.service;

<<<<<<< HEAD
import com.pcarchu.platepay.member.domain.Member;
=======
import com.pcarchu.platepay.member.domain.entity.Member;
import com.pcarchu.platepay.member.dto.MemberRequestDto;
>>>>>>> 4961db1fc82348ef74b72dccb7fe83640d410895

import java.util.Optional;

public interface MemberService {
<<<<<<< HEAD
    Optional<Member> getByEmail(String email);
=======
    Optional<Member> getMemberById(Long memberId);
    Optional<Member> getByEmail(String email);
    Optional<Member> updateById(Long memberId, MemberRequestDto.UpdateMember updateMember);
    void withdraw(Long memberId);
>>>>>>> 4961db1fc82348ef74b72dccb7fe83640d410895
}
