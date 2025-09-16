package com.pcarchu.platepay.parkingLot.infrastructure;

import org.springframework.data.jpa.repository.JpaRepository;

import com.pcarchu.platepay.parkingLot.domain.entity.ParkingLot;

public interface ParkingLotRepositoryJpa extends JpaRepository<ParkingLot, Long> {
	boolean existsByParkingLotNameAndAddress(String parkingLotName, String address);
}
