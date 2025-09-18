package com.pcarchu.kiosk.controller;

import com.pcarchu.kiosk.common.dto.ResponseDto;
import com.pcarchu.kiosk.dto.KioskRequestDto;
import com.pcarchu.kiosk.service.KioskService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping(value = "/api/v1/plate-pays")
public class KioskController {
    private final KioskService kioskService;
    private final ResponseDto responseDto;

    @GetMapping("/{parkingLotId}/{plateNum}")
    public ResponseEntity<?> getCarsByParkingLot(@PathVariable Long parkingLotId, @PathVariable String plateNum) {
        try {
            log.debug("getCarsByParkingLot occurred!");
            String response = kioskService.getParkingData(parkingLotId, plateNum);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.debug("getCarsByParkingLot error occurred!");
            return responseDto.fail("server error", HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @PostMapping("/{plateNum}")
    public ResponseEntity<?> orderMenu(@PathVariable String plateNum, @RequestBody KioskRequestDto.orderMenuRequest orderMenuRequest) {
        try {
            boolean response = kioskService.orderMenu(plateNum, orderMenuRequest);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.debug("orderMenu error occurred!");
            return responseDto.fail("server error", HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
}
