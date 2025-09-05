package com.pcarchu.platepay.car.service;

import com.pcarchu.platepay.car.domain.repository.CarRepository;
import com.pcarchu.platepay.car.dto.CarResponseDto;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CarService {

	private final CarRepository carRepository;

	/**
	 * 특정 사용자의 모든 차량 조회
	 */
	public List<CarResponseDto.CarInfo> getAllCarsByMemberId(Long memberId) {
		return carRepository.findByMemberId(memberId)
			.stream()
			.map(car -> CarResponseDto.CarInfo.builder()
					.carUid(car.getCarUid())
					.nickName(car.getNickName())
					.plateNum(car.getPlateNum())
					.carModel(car.getCarModel())
					.build()
			).collect(Collectors.toList());
	}

	/**
	 * 차량 UID로 단일 차량 조회
	 */
	public Optional<CarResponseDto.CarInfo> getCarById(Long carUid) {
		return carRepository.findByUid(carUid)
			.map(car -> CarResponseDto.CarInfo.builder()
				.carUid(car.getCarUid())
				.nickName(car.getNickName())
				.plateNum(car.getPlateNum())
				.carModel(car.getCarModel())
				.build()
			);
	}
}
