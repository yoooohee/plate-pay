package com.pcarchu.platepay.car.controller;

import com.pcarchu.platepay.common.dto.ResponseDto;
import com.pcarchu.platepay.member.service.MemberService;
import io.swagger.v3.oas.annotations.Operation;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping(value = "/v1/cars")
public class CarController {

	private final MemberService memberService;
	private final ResponseDto responseDto;

	@Operation(summary = "이메일로 사용자 조회", description = "이메일을 이용해 사용자를 조회합니다.")
	@GetMapping()
	public ResponseEntity<?> getAllCarsByUser() {
		try {
			// 예시로 만든 컨트롤러입니다
			memberService.getByEmail("ssafy@ssafy.com");

			return null;
		} catch (Exception e) {
			log.debug("getMemberByEmail error occurred!");
			return responseDto.fail("server error", HttpStatus.INTERNAL_SERVER_ERROR);
		}
	}

}
