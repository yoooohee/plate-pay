package com.pcarchu.platepay.car.service;

import com.pcarchu.platepay.car.domain.entity.Car;
import com.pcarchu.platepay.car.domain.repository.CarRepository;
import com.pcarchu.platepay.car.dto.CarRequestDto;
import com.pcarchu.platepay.car.dto.CarResponseDto;

import com.pcarchu.platepay.codefToken.domain.entity.CodefToken;
import com.pcarchu.platepay.codefToken.service.CodefTokenService;
import com.pcarchu.platepay.member.domain.entity.Member;
import com.pcarchu.platepay.util.CodefUtil;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CarServiceImpl implements CarService {

	private final CodefTokenService codefTokenService;
	private final CodefUtil codefUtil;

	private final CarRepository carRepository;

	/**
	 * 특정 사용자의 모든 차량 조회
	 */
	@Override
	@Transactional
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
	@Override
	@Transactional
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

	/**
	 * 차량 별명 변경 (회원 내 중복 닉네임 금지)
	 */
	@Override
	@Transactional
	public CarResponseDto.CarInfo changeNickName(Long carUid, String nickname) {
		Car car = carRepository.findByUid(carUid)
				.orElseThrow(() -> new RuntimeException("차를 찾을 수 없습니다."));

		Long memberId = car.getMember().getMemberUid();

		boolean exists = carRepository.existsByMember_MemberUidAndNickName(memberId, nickname);
		if (exists && !nickname.equals(car.getNickName())) {
			throw new IllegalArgumentException("이미 사용 중인 닉네임입니다.");
		}

		car.changeNickName(memberId, nickname);
		Car saved = carRepository.save(car);

		return CarResponseDto.CarInfo.builder()
				.carUid(saved.getCarUid())
				.nickName(saved.getNickName())
				.plateNum(saved.getPlateNum())
				.carModel(saved.getCarModel())
				.build();
	}

	@Override
	@Transactional
	public void deleteCar(Long memberId, Long carUid) {
		// 1. 차량 조회
		Car car = carRepository.findByUid(carUid)
				.orElseThrow(() -> new IllegalArgumentException("차량을 찾을 수 없습니다."));

		// 2. 소유자 검증
		if (!car.getMember().getMemberUid().equals(memberId)) {
			throw new SecurityException("해당 차량의 소유자가 아닙니다.");
		}

		// 3. 삭제
		carRepository.delete(car);
	}

	/**
	 * 차량 등록 1단계
	 */
	@Override
	@Transactional
	public CarResponseDto.FirstPhaseInfo registerCarFirstPhase(CarRequestDto.RegisterCar registerCar, Member member) {
		Optional<CodefToken> optionalCodefToken = codefTokenService.getToken();

		if (optionalCodefToken.isEmpty()) {
			// codefToken이 비어있으면 새로 생성
			optionalCodefToken = codefTokenService.create();
		}

		Map<String, String> map = codefUtil.registerCarIssuance(registerCar, member, optionalCodefToken.get());

		return CarResponseDto.FirstPhaseInfo.builder()
				.jobIndex(map.get("jobIndex"))
				.threadIndex(map.get("threadIndex"))
				.twoWayTimestamp(map.get("twoWayTimestamp"))
				.jti(map.get("jti"))
				.transactionId("transactionId")
				.build();
	}
}
