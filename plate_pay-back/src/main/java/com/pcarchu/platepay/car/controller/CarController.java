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
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping(value = "/api/v1/cars")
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
			List<CarResponseDto.CarInfo> cars = carService.getAllCarsByMemberId(1L);

			return responseDto.success(cars);
		} catch (Exception e) {
			log.error("소유 차량을 조회할 수 없습니다.", e);
			return responseDto.fail("server error", HttpStatus.INTERNAL_SERVER_ERROR);
		}
	}

	@Operation(summary = "특정 차량 조회", description = "사용자가 소유한 차량 중 특정 차량을 조회합니다.")
	@GetMapping("/{carId}")
	public ResponseEntity<?> getCarById(
		@AuthenticationPrincipal(expression = "id") Long memberId,
		@PathVariable Long carUid
	) {
		try {
			if (memberId == null) {
				return responseDto.fail("권한이 없습니다.", HttpStatus.UNAUTHORIZED);
			}

			CarResponseDto.CarInfo car = carService.getCarById(carUid)
				.orElseThrow(() -> new IllegalArgumentException("차량을 찾을 수 없습니다."));

			return responseDto.success(car);
		} catch (Exception e) {
			log.error("특정 차량을 조회할 수 없습니다.", e);
			return responseDto.fail("server error", HttpStatus.INTERNAL_SERVER_ERROR);
		}
	}

	@Operation(summary = "차량 별명 바꾸기", description = "사용자가 소유한 차량의 별명을 바꿉니다.")
	@PatchMapping("/{carId}")
	public ResponseEntity<?> changeCarNickName(
		@AuthenticationPrincipal(expression = "id") Long memberId,
		@PathVariable Long carUid,
		@RequestBody String nickname
	) {
		try {
			if (memberId == null) {
				return responseDto.fail("권한이 없습니다.", HttpStatus.UNAUTHORIZED);
			}

			CarResponseDto.CarInfo car = carService.changeNickName(carUid,nickname);
			return responseDto.success(car);
		} catch (Exception e) {
			log.error("차량 별명을 변경할 수 없습니다.", e);
			return responseDto.fail("server error", HttpStatus.INTERNAL_SERVER_ERROR);
		}
	}

	@Operation(summary = "차량 삭제", description = "사용자가 소유한 차량을 삭제합니다.")
	@DeleteMapping("/{carId}")
	public ResponseEntity<?> deleteCar(
		@AuthenticationPrincipal(expression = "id") Long memberId,
		@PathVariable("carId") Long carUid
	) {
		try {
			if (memberId == null) {
				return responseDto.fail("권한이 없습니다.", HttpStatus.UNAUTHORIZED);
			}

			carService.deleteCar(memberId, carUid);

			return responseDto.success("삭제되었습니다.");
		} catch (IllegalArgumentException e) { // 존재하지 않는 차량 등
			return responseDto.fail(e.getMessage(), HttpStatus.NOT_FOUND);
		} catch (SecurityException e) { // 소유자 아님 등
			return responseDto.fail("권한이 없습니다.", HttpStatus.FORBIDDEN);
		} catch (Exception e) {
			log.error("차량을 삭제할 수 없습니다.", e);
			return responseDto.fail("server error", HttpStatus.INTERNAL_SERVER_ERROR);
		}
	}


}
