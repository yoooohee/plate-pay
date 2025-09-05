package com.pcarchu.platepay.car.infrastructure;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Repository;

import com.pcarchu.platepay.car.domain.entity.Car;
import com.pcarchu.platepay.car.domain.repository.CarRepository;

import lombok.RequiredArgsConstructor;

@Repository
@RequiredArgsConstructor
public class CarRepositoryImpl implements CarRepository {

	private final CarRepositoryJpa carRepositoryJpa;

	@Override
	public List<Car> findByMemberId(Long memberId) {
		return carRepositoryJpa.findByMember_MemberUid(memberId);
	}

	@Override
	public Optional<Car> findByUid(Long uid) {
		return carRepositoryJpa.findById(uid);
	}
}
