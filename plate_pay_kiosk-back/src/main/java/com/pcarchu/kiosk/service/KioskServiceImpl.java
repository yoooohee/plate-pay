package com.pcarchu.kiosk.service;

import com.pcarchu.kiosk.dto.KioskRequestDto;
import com.pcarchu.kiosk.util.PlatePayUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class KioskServiceImpl implements KioskService {

    private final PlatePayUtil platePayUtil;

    public String getParkingData(Long parkingLotId, String plateNum) {
        return platePayUtil.getParkingInfo(parkingLotId, plateNum);
    }

    public boolean orderMenu(String plateNum, KioskRequestDto.orderMenuRequest orderMenuRequest) {
        return platePayUtil.orderMenu(orderMenuRequest.getStoreId(), plateNum, orderMenuRequest.getCost(), orderMenuRequest.getPassword());
    }
}
