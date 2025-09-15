package com.pcarchu.platepay.parkingLot.domain.repository;

import java.util.List;
import com.pcarchu.platepay.car.domain.entity.Car;


public interface ParkingLotRepository {

	List<Car> findActiveCarsByParkingLotAndPlateNum(Long parkingLotUid, String plateNum);
}
