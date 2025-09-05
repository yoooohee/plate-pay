package com.pcarchu.platepay.car.controller;

import java.util.List;

import com.pcarchu.platepay.car.dto.CarResponseDto;
import com.pcarchu.platepay.car.service.CarService;
import com.pcarchu.platepay.common.dto.ResponseDto;
import io.swagger.v3.oas.annotations.Operation;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping(value = "/v1/cars")
public class CarController {

	private final CarService carService;
	private final ResponseDto responseDto;

	@Operation(summary = "소유 차량 조회", description = "사용자가 소유한 모든 차량을 조회합니다.")
	@GetMapping
	public ResponseEntity<?> getAllCarsByUser(
		@AuthenticationPrincipal(expression = "id") Long memberId
	) {
		try {
			if (memberId == null) {
				return responseDto.fail("권한이 없습니다.", HttpStatus.UNAUTHORIZED);
			}
			List<CarResponseDto.CarInfo> cars = carService.getAllCarsByMemberId(memberId);

			return responseDto.success(cars);
		} catch (Exception e) {
			log.error("getAllCarsByUser error occurred!", e);
			return responseDto.fail("server error", HttpStatus.INTERNAL_SERVER_ERROR);
		}
	}


}
