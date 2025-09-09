package com.pcarchu.platepay.member.controller;

import com.pcarchu.platepay.common.dto.ResponseDto;
<<<<<<< HEAD
=======
import com.pcarchu.platepay.member.domain.entity.Member;
import com.pcarchu.platepay.member.dto.MemberRequestDto;
import com.pcarchu.platepay.member.dto.MemberResponseDto;
>>>>>>> 4961db1fc82348ef74b72dccb7fe83640d410895
import com.pcarchu.platepay.member.service.MemberService;
import io.swagger.v3.oas.annotations.Operation;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
<<<<<<< HEAD
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
=======
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
>>>>>>> 4961db1fc82348ef74b72dccb7fe83640d410895

@Slf4j
@RestController
@RequiredArgsConstructor
<<<<<<< HEAD
@RequestMapping(value = "/v1/members")
=======
@RequestMapping(value = "/api/v1/members")
>>>>>>> 4961db1fc82348ef74b72dccb7fe83640d410895
public class MemberController {
    private final MemberService memberService;
    private final ResponseDto responseDto;

<<<<<<< HEAD
    @Operation(summary = "이메일로 사용자 조회", description = "이메일을 이용해 사용자를 조회합니다.")
    @GetMapping("/email")
    public ResponseEntity<?> getMemberByEmail() {
        try {
            // 예시로 만든 컨트롤러입니다
            memberService.getByEmail("ssafy@ssafy.com");

            return null;
        } catch (Exception e) {
            log.debug("getMemberByEmail error occurred!");
            return responseDto.fail("server error", HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

=======
    @Operation(summary = "회원 단일 조회", description = "회원 단일 조회를 진행합니다.")
    @GetMapping("/{member-id}")
    public ResponseEntity<?> getMember(@PathVariable("member-id") Long memberId) {
        try {
            Member member = memberService.getMemberById(memberId).orElseThrow(
                    () -> new RuntimeException("해당 유저가 없습니다.")
            );

            return responseDto.success(MemberResponseDto.MemberInfo.builder()
                            .memberUid(member.getMemberUid())
                            .name(member.getName())
                            .nickname(member.getNickname())
                            .email(member.getEmail())
                            .phoneNum(member.getPhoneNum())
                            .loginType(member.getLoginType())
                            .loginType(member.getLoginType())
                            .build());

        } catch (Exception e) {
            log.error("회원 단일 조회 중 예외 발생", e);
            return responseDto.fail("회원 단일 조회 실패", HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @Operation(summary = "회원 정보 수정", description = "회원 정보 수정을 진행합니다.")
    @PutMapping("/{member-id}")
    public ResponseEntity<?> updateMember(@PathVariable("member-id") Long memberId,
                                          @RequestBody MemberRequestDto.UpdateMember newMember) {
        try {
            memberService.updateById(memberId, newMember);

            return responseDto.success();
        } catch (Exception e) {
            log.error("회원 정보 수정 중 예외 발생", e);
            return responseDto.fail("회원 정보 수정 실패", HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @Operation(summary = "회원 탈퇴", description = "회원 탈퇴를 진행합니다.")
    @DeleteMapping
    public ResponseEntity<?> withdraw(@AuthenticationPrincipal Member member) {
        try {
            memberService.withdraw(member.getMemberUid());

            return responseDto.success();
        } catch (Exception e) {
            log.error("회원 탈퇴 중 예외 발생", e);
            return responseDto.fail("회원 탈퇴 실패", HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
>>>>>>> 4961db1fc82348ef74b72dccb7fe83640d410895
}
