package com.pcarchu.platepay.plate.service;

import com.pcarchu.platepay.account.domain.entity.Account;
import com.pcarchu.platepay.car.domain.entity.Car;
import com.pcarchu.platepay.car.service.CarService;
import com.pcarchu.platepay.inOutHistory.domain.entity.InOutHistory;
import com.pcarchu.platepay.inOutHistory.service.InOutHistoryAsyncService;
import com.pcarchu.platepay.inOutHistory.service.InOutHistoryService;
import com.pcarchu.platepay.parkingLot.domain.entity.ParkingLot;
import com.pcarchu.platepay.parkingLot.service.ParkingLotServiceImpl;
import com.pcarchu.platepay.util.OCRUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.Optional;

@Slf4j
@Service
@RequiredArgsConstructor
public class PlateServiceImpl implements PlateService {
    private final InOutHistoryAsyncService inOutHistoryAsyncService;
    private final OCRUtil ocrUtil;

    /**
     * 자동차 입차
     */
    public void enter(Long parkingLotId, MultipartFile image) {
        Map<String, Object> res = ocrUtil.enterOCR(image);

        inOutHistoryAsyncService.finalizeEnter(parkingLotId, res);
    }

    /**
     * 자동차 출차
     */
    public void leave(Long parkingLotId, MultipartFile image) {
        ocrUtil.leaveOCR(image);


    }
}
