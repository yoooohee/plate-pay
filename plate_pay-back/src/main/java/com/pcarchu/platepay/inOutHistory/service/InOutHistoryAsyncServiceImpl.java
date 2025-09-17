package com.pcarchu.platepay.inOutHistory.service;

import com.google.gson.JsonObject;
import com.pcarchu.platepay.account.domain.entity.Account;
import com.pcarchu.platepay.car.domain.entity.Car;
import com.pcarchu.platepay.car.service.CarService;
import com.pcarchu.platepay.inOutHistory.domain.entity.InOutHistory;
import com.pcarchu.platepay.inOutHistory.domain.repository.InOutHistoryRepository;
import com.pcarchu.platepay.parkingLot.domain.entity.ParkingLot;
import com.pcarchu.platepay.parkingLot.service.ParkingLotServiceImpl;
import com.pcarchu.platepay.util.SsafyUtil;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.concurrent.CompletableFuture;

@Slf4j
@Service
@RequiredArgsConstructor
public class InOutHistoryAsyncServiceImpl implements InOutHistoryAsyncService {
    private final CarService carService;
    private final ParkingLotServiceImpl parkingLotService;

    private final InOutHistoryRepository inOutHistoryRepository;

    private final SsafyUtil ssafyUtil;


    @Override
    @Async("ioExecutor")
    @Transactional
    public CompletableFuture<Void> finalizeEnter(Long parkingLotId, Map<String, Object> res) {
        // 로직 처리
        ParkingLot parkingLot = parkingLotService.getParkingLotById(parkingLotId).orElseThrow(
                () -> new RuntimeException("해당 주차장이 존재하지 없습니다.")
        );

        if (res == null || (res != null && !res.containsKey("plate_number"))) {
            throw new RuntimeException("자동차 번호판 사진 인식에 실패했습니다.");
        }

        String plateNo = (String) res.get("plate_number");
        Car car = carService.getCarByPlateNum(plateNo).orElseThrow(
                () -> new RuntimeException("자동차가 존재하지 않습니다.")
        );

        Account account = car.getMember().getAccounts().stream()
                .filter(Account::getIsMain)
                .findFirst()
                .orElseThrow(() -> new IllegalStateException("메인 계좌 없음"));

        // 입차 등록
        inOutHistoryRepository.save(InOutHistory.builder()
                .parkingLot(parkingLot)
                .car(car)
                .account(account)
                .inTime(LocalDateTime.now())
                .build());

        return null;
    }

    @Override
    @Async("ioExecutor")
    @Transactional
    public CompletableFuture<Void> finalizeExit(Long parkingLotId, Map<String, Object> res) {
        // 로직 처리
        ParkingLot parkingLot = parkingLotService.getParkingLotById(parkingLotId).orElseThrow(
                () -> new RuntimeException("해당 주차장이 존재하지 없습니다.")
        );

        if (res == null || (res != null && !res.containsKey("plate_number"))) {
            throw new RuntimeException("자동차 번호판 사진 인식에 실패했습니다.");
        }

        String plateNo = (String) res.get("plate_number");
        Car car = carService.getCarByPlateNum(plateNo).orElseThrow(
                () -> new RuntimeException("자동차가 존재하지 않습니다.")
        );

        // 현재 입출차 내역 fetch
        InOutHistory inOutHistory = inOutHistoryRepository.findFirstByCarAndParkingLotAndOutTimeIsNull(car, parkingLot).orElseThrow(
                () -> new RuntimeException("입출차 내역이 존재하지 않습니다.")
        );

        // 최종 결제
        // todo querydsl로 최적화하기
        inOutHistory.getOrderHistories().stream().forEach(orderHistory -> {
            JsonObject rec = ssafyUtil.updateDemandDepositAccountWithdrawal(car.getMember().getUserKey(), inOutHistory.getAccount().getAccountNo(), orderHistory.getCost());


        });

        // 출차 표시
        inOutHistory.changeOutTime(LocalDateTime.now());

        return null;
    }
}
