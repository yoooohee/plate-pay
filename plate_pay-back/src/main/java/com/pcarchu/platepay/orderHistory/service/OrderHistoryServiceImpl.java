package com.pcarchu.platepay.orderHistory.service;

import com.google.gson.JsonObject;
import com.pcarchu.platepay.account.domain.entity.Account;
import com.pcarchu.platepay.account.domain.repository.AccountRepository;
import com.pcarchu.platepay.car.domain.entity.Car;
import com.pcarchu.platepay.car.domain.repository.CarRepository;
import com.pcarchu.platepay.inOutHistory.domain.entity.InOutHistory;
import com.pcarchu.platepay.inOutHistory.domain.repository.InOutHistoryRepository;
import com.pcarchu.platepay.member.domain.entity.Member;
import com.pcarchu.platepay.orderHistory.domain.entity.OrderHistory;
import com.pcarchu.platepay.orderHistory.domain.repository.OrderHistoryRepository;
import com.pcarchu.platepay.orderHistory.dto.OrderHistoryRequestDto;
import com.pcarchu.platepay.store.domain.entity.Store;
import com.pcarchu.platepay.store.domain.repository.StoreRepository;
import com.pcarchu.platepay.util.SsafyUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class OrderHistoryServiceImpl implements OrderHistoryService{

    private final OrderHistoryRepository orderHistoryRepository;
    private final InOutHistoryRepository inOutHistoryRepository;
    private final StoreRepository storeRepository;
    private final CarRepository carRepository;
    private final SsafyUtil ssafyUtil;
    private final AccountRepository accountRepository;

    @Override
    @Transactional
    public void addOrderHistory(Member loginMember, OrderHistoryRequestDto.addOrderHistoryRequestDto requestDto) {

        Car car = carRepository.findByPlateNum(requestDto.getPlateNum())
                .orElseThrow(() -> new IllegalArgumentException("등록되지 않은 차량입니다."));

        InOutHistory inOutHistory = inOutHistoryRepository
                .findByCarAndOutTimeIsNull(car)
                .orElseThrow(() -> new IllegalArgumentException("해당 차량은 현재 주차 중이 아닙니다."));

        Store store = storeRepository.findById(requestDto.getStoreId())
                .orElseThrow(() -> new IllegalArgumentException("해당 매장이 존재하지 않습니다."));

        Account mainAccount = accountRepository.findByMember_MemberUidAndIsMainTrue(loginMember.getMemberUid())
                .orElseThrow(() -> new IllegalArgumentException("주 계좌가 설정되어 있지 않습니다."));

        String accountNo = mainAccount.getAccountNo();

        JsonObject holderRec = ssafyUtil.inquireAccountHolder(loginMember.getUserKey(), accountNo);
        if (holderRec == null) {
            throw new IllegalArgumentException("계좌 정보를 불러오지 못했습니다.");
        }
        String holderName = holderRec.get("userName").getAsString();

        String emailPrefix = loginMember.getEmail().split("@")[0];

        if (!holderName.equals(emailPrefix)) {
            throw new IllegalArgumentException("계좌 소유주와 회원 정보가 일치하지 않습니다.");
        }

        JsonObject balanceRec = ssafyUtil.inquireAccountBalance(loginMember.getUserKey(), accountNo);
        if (balanceRec == null) {
            throw new IllegalArgumentException("계좌 잔액 정보를 불러오지 못했습니다.");
        }
        long accountBalance = balanceRec.get("accountBalance").getAsLong();

        Long unpaidCostSum = orderHistoryRepository.sumCostByInOutHistoryAndIsPaidFalse(inOutHistory.getInOutHistoryUid())
                .orElse(0L);

        long totalCost = unpaidCostSum + requestDto.getCost();

        if (totalCost > accountBalance) {
            throw new IllegalArgumentException("계좌 잔액이 부족합니다.");
        }

        OrderHistory orderHistory = OrderHistory.builder()
                .store(store)
                .inOutHistory(inOutHistory)
                .cost(requestDto.getCost())
                .isPaied(false)
                .build();

        orderHistoryRepository.save(orderHistory);

        log.info("주문 내역 저장 완료: storeId={}, car={}, cost={}",
                requestDto.getStoreId(), requestDto.getPlateNum(), requestDto.getCost());
    }
}
