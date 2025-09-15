package com.pcarchu.platepay.car.infrastructure;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import com.pcarchu.platepay.car.domain.entity.Car;


public interface CarRepositoryJpa extends JpaRepository<Car, Long> {
	List<Car> findByMember_MemberUid(Long memberId);

	@EntityGraph(attributePaths = "member")
	Optional<Car> findByPlateNum(String plateNum);

	boolean existsByMember_MemberUidAndNickName(Long memberUid, String nickName);

	void deleteCarByCarUid(Long carUid);

	Optional<Car> findByPlateNum(String plateNum);
}
