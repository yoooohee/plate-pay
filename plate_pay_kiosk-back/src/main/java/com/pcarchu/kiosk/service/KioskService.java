package com.pcarchu.kiosk.service;

import com.pcarchu.kiosk.dto.KioskRequestDto;

public interface KioskService {
    String getParkingData(Long parkingLotId, String plateNum);

    boolean orderMenu(String plateNum, KioskRequestDto.orderMenuRequest orderMenuRequest);
}
